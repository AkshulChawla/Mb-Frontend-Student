# Backend Specification — Student Portal

**Application:** Market Blueprints — Student Portal (React + Vite + TypeScript SPA)
**Scope:** Student-facing API contract as consumed by the current Student Portal.
**Status:** The frontend is fully wired to `GET`/`POST /api/student/*`. No mock data layer remains.

> This document describes what the **Student Portal** calls and renders today.
> Admin-only endpoints are out of scope. Shared-domain facts that still need
> Admin-side confirmation are marked `SHARED` or listed in §23–§24.

---

## Table of Contents

1. [Current Application Inspection](#1-current-application-inspection)
2. [Feature Inventory](#2-feature-inventory)
3. [Student Authentication](#3-student-authentication)
4. [Student Authorization](#4-student-authorization)
5. [Student Profile](#5-student-profile)
6. [Student Dashboard](#6-student-dashboard)
7. [My Course](#7-my-course)
8. [Class Structure](#8-class-structure)
9. [Live Classes](#9-live-classes)
10. [YouTube Live Access](#10-youtube-live-access)
11. [Recordings](#11-recordings)
12. [Recording Access Control](#12-recording-access-control)
13. [Course Enrollment / Access](#13-course-enrollment--access)
14. [Course Progress](#14-course-progress)
15. [Student Services → API Mapping](#15-student-services--api-mapping)
16. [API Request/Response Structures](#16-api-requestresponse-structures)
17. [Pagination, Search & Filtering](#17-pagination-search--filtering)
18. [Loading / Empty / Error Requirements](#18-loading--empty--error-requirements)
19. [Security Requirements](#19-security-requirements)
20. [Client Implementation Mapping](#20-client-implementation-mapping)
21. [Recommended Backend Entities](#21-recommended-backend-entities)
22. [API Endpoint Summary](#22-api-endpoint-summary)
23. [Potential Conflicts / Items to Verify Against Admin Specification](#23-potential-conflicts--items-to-verify-against-admin-specification)
24. [Open Decisions](#24-open-decisions)

---

## 1. Current Application Inspection

### 1.1 Stack and structure

| Aspect | Current state |
| --- | --- |
| Framework | React 19, Vite, TypeScript, `react-router-dom` v7 |
| HTTP client | Native `fetch` in `src/services/api/apiClient.ts`. Base URL: `VITE_API_BASE_URL` (dev: `http://localhost:4000`). Empty string = same origin |
| Audience lock | Client refuses any path that does not start with `/api/student/` |
| Methods | `GET` and `POST` only. No `PATCH`/`PUT`/`DELETE` |
| State | Local component state + `AuthContext` + `RecordingPlayerContext` |
| Access token | In-memory only (`accessTokenStore`). Never written to `localStorage`, `sessionStorage`, or a cookie |
| Refresh session | HttpOnly cookie `student_refresh_token`, path `/api/student/auth`. Sent only on login, setup-mpin, refresh, and logout (`credentials: 'include'`). All other calls use `credentials: 'omit'` |
| Legacy mock session | `localStorage` key `student_portal_session` is deleted on load and is not replaced |
| Mocks | **None.** `src/mock/` is gone. Every page loads from the API |

### 1.2 Routes

| Path | Guard | Page |
| --- | --- | --- |
| `/` | — | Redirects to `/student/login` |
| `/student/login` | `GuestRoute` | `StudentLoginPage` — identifier + 4-digit mPIN |
| `/student/setup-mpin` | `GuestRoute` | `StudentSetupMpinPage` — one-time mPIN from `?token=` |
| `/student/dashboard` | `ProtectedRoute` + `StudentLayout` | `StudentDashboardPage` |
| `/student/course` | `ProtectedRoute` + `StudentLayout` | `StudentCoursePage` |
| `/student/live-classes` | `ProtectedRoute` + `StudentLayout` | `StudentLiveClassesPage` |
| `/student/recordings` | `ProtectedRoute` + `StudentLayout` | `StudentRecordingsPage` |
| `/student/profile` | `ProtectedRoute` + `StudentLayout` | `StudentProfilePage` |
| `*` (authenticated layout) | `ProtectedRoute` + `StudentLayout` | `StudentNotFoundPage` |

`GuestRoute` / `ProtectedRoute` wait for `isRestoringSession` (refresh cookie → access token → `GET /me`) before redirecting. Authenticated guests are sent to the dashboard. Unauthenticated users are sent to login with `state.from`.

### 1.3 Services (frontend data layer)

Each page calls one me-scoped service method. Identity comes from the Bearer token — **no `studentId` or `courseId` is ever sent**.

| Service | Methods called by the UI |
| --- | --- |
| `studentAuthService` | `login()`, `setupMpin()`, `refresh()`, `me()`, `logout()`, `restoreSession()` |
| `studentDashboardService` | `getDashboardData()` |
| `studentCourseService` | `getMyCourse()` |
| `studentLiveClassService` | `getLiveClasses()` |
| `studentRecordingService` | `getRecordingsPageData()`, `createPlaybackSession(recordingId)` |
| `studentProfileService` | `getProfile()` |

Unused mock-era helpers (`getCourseOverview`, `getLiveClassById`, `getRecordingById`, client-side progress calculators, etc.) are gone.

### 1.4 What is server-owned vs client-owned

| Category | Items |
| --- | --- |
| **From the API** | Auth session, identity, dashboard aggregate, course + classes + progress, live-class list + current/next, recording metadata + playback `videoId`, profile |
| **Calculated client-side** | First name from `name`, initials, watermark text (`email · id`), live-class / recording filter counts, recording search, featured live-class display (live vs next from `currentClass`/`nextClass` + status) |
| **Formatted client-side** | ISO instants → weekday/date/time (`utils/datetime.ts`, viewer's locale/timezone); `YYYY-MM-DD` start dates (parsed as local date parts); `durationMinutes` → `"45 min"` / `"1h 18m"`; E.164 phone → display (`+91 98765 43210`) |
| **In-memory only** | Access JWT |
| **HttpOnly cookie** | Refresh token (browser-managed; JS never reads it) |
| **Hardcoded UI-only** | Nav items, page titles, empty/error copy, status badge labels |
| **Client-only behavior** | Recording screen-capture guard, watermark overlay, search/filter, scroll-to-class highlighting, YouTube embed URL assembly from `videoId` |

---

## 2. Feature Inventory

### 2.1 Student Login / Authentication

- **UI needs:** identifier (email or phone) + 4-digit mPIN. After success: `{ id, name, email }` in React state and an in-memory access token.
- **Student actions:** submit credentials; toggle mPIN visibility (client-only).
- **From backend:** credential verification, access JWT, HttpOnly refresh cookie, generic failures.

### 2.2 First-time mPIN setup (`/student/setup-mpin`)

- **UI needs:** `?token=` from the admin-issued setup link; mPIN + confirm fields.
- **Student actions:** set a 4-digit mPIN. Success grants **no** session — the page redirects to login.
- **From backend:** `POST /api/student/auth/setup-mpin`. Missing/expired/used token and already-set mPIN are indistinguishable (`401 INVALID_SETUP_TOKEN`).

### 2.3 Student Dashboard (`/student/dashboard`)

- **UI needs:** first name (from session); course summary or draft empty state; server `progress` or none; one upcoming/current class; up to 3 recent available recordings.
- **Student actions:** navigate; "Join Live Class" / "View Class" goes to Live Classes with `{ classId }` (does **not** open `liveUrl`); "Watch" opens the in-app player via `recordingId`.
- **Draft / unpublished course:** `200` with `course`, `progress`, and `upcomingLiveClass` all `null` and `recentRecordings: []` — not an error, and the draft title is never shown.

### 2.4 My Course (`/student/course`)

- **UI needs:** enrolled **active** course (title, description, `deliveryType`, duration, start date, status), server progress, ordered class list.
- **Student actions:** `live` → Live Classes `{ classId }`; `completed` + `recordingAvailable` → Recordings `{ classId, autoPlay: true }`; `completed` without a recording → disabled "Recording Unavailable"; `upcoming` → no action button.
- **Draft / missing course:** `404 NO_ENROLLED_COURSE` → existing "No course data" empty state.

### 2.5 Classes

- One Class entity, one ID space. My Course, Live Classes, and the dashboard card share the same class IDs. `classNumber` is `Class.dayNumber`. Count is whatever the API returns — the UI no longer assumes 20.

### 2.6 Live Classes (`/student/live-classes`)

- **UI needs:** full class list with admin-controlled status; `currentClass` / `nextClass`; per-class schedule; `liveUrl` only while live; client-side status filter + summary counts.
- **Student actions:** filter by status; join the live class (new tab); completed classes navigate to Recordings (this list has **no** `recordingAvailable` flag).
- **Draft / missing course:** `404 NO_ENROLLED_COURSE`.

### 2.7 YouTube Live joining

- `JoinLiveClassButton` renders only when `status === 'live'` **and** `liveUrl` is non-empty. It opens the URL via `window.open(url, '_blank', 'noopener,noreferrer')`. The URL must come from class data (`utils/liveClassJoin.ts`).

### 2.8 Recordings (`/student/recordings`)

- **UI needs:** one metadata row per **completed** class (`recordingId` may be `null`), latest available featured card, summary counts. **List data contains no URLs.**
- **Student actions:** search (title / description / class number — client-side), filter by availability (client-side), watch in the in-app modal.
- **Watchable rule:** `available === true` **and** `typeof recordingId === 'string'`.
- **Draft / missing course:** `404 NO_ENROLLED_COURSE`.

### 2.9 Recording playback

- Separate `POST …/playback-session`. Phase 1 is YouTube-only: `{ playback: { provider: "youtube", videoId } }`. The client builds a `youtube-nocookie.com/embed/{videoId}` iframe. Watermark: `email · studentId`. Screen-capture guard is client-side UX, not DRM.

### 2.10 Student Profile (`/student/profile`)

- **UI needs:** name, email, E.164 phone, avatar or initials, account status, `displayId`, enrollment (`active` + `enrolledAt`), `createdAt`, course summary or draft empty state.
- **Student actions:** **log out only.** No edit form, no avatar upload, no mPIN change.
- **Draft course:** `200` with `course: null`; personal + enrollment still render.

### 2.11 Logout

- `POST /api/student/auth/logout` with credentials (idempotent), then drop the in-memory token and navigate to login. Available from the sidebar, mobile nav, and profile. Local logout always proceeds even if the request fails.

---

## 3. Student Authentication

### 3.1 Login

**Identifier:** `identifier` (email if it contains `@`, otherwise phone) + `mPin` (exactly 4 digits).

Client validation (`utils/validation.ts`) — backend must re-validate:

- `identifier`: required (trim used only to detect blank; the submitted value is sent **exactly as typed**).
- `mPin`: required, `/^\d{4}$/`. Malformed mPIN is a **422**, not a 401. The client does not trim mPIN.

Every authentication failure the student can hit at login (unknown user, wrong pin, pin not set, inactive account, no active enrollment) is the **same** `401 INVALID_CREDENTIALS` with `"Invalid credentials."` — do not reveal which gate failed.

```text
POST /api/student/auth/login        (public; credentials: include)
```

Request:

```json
{
  "identifier": "student@example.com",
  "mPin": "1234"
}
```

Success — `200 OK` (`data` is unwrapped by the client):

```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt>",
    "student": {
      "id": "11111111-1111-4111-8111-111111111111",
      "name": "Alex Rivera",
      "email": "student@example.com"
    }
  }
}
```

The response also sets the HttpOnly `student_refresh_token` cookie (path `/api/student/auth`). The client stores `accessToken` in memory and `student` in React state.

Failures:

| Case | Status | `error.code` | Notes |
| --- | --- | --- | --- |
| Missing/malformed fields (including mPIN not 4 digits) | `422` | `VALIDATION_ERROR` | `error.details[]` with `{ field, message }` — login maps `identifier` / `mPin` onto the inputs |
| Any credential / eligibility failure | `401` | `INVALID_CREDENTIALS` | Generic message only |

There is no "remember me". Extra body fields are rejected with `422`.

### 3.2 mPIN setup

```text
POST /api/student/auth/setup-mpin   (public; credentials: include)
```

Request:

```json
{
  "token": "<raw token from ?token=>",
  "mPin": "1234"
}
```

Success — `200` with `data: {}`. **No** access token, **no** session, **no** refresh cookie. The UI shows "mPIN set. Sign in." and redirects to `/student/login`.

Missing `?token=` is treated client-side as the same copy as `INVALID_SETUP_TOKEN` (`"Invalid or expired setup token."`). Every setup failure from the API is `401 INVALID_SETUP_TOKEN` (unknown / expired / used token, inactive student, mPIN already set). `422` field errors for `mPin` land on the input.

Admin composes the link as `/student/setup-mpin?token=…`. The student never receives an admin-created mPIN.

### 3.3 Current student / session restore

On app load the client:

1. `POST /api/student/auth/refresh` (cookie) → `{ accessToken }`
2. `GET /api/student/me` (Bearer) → `{ id, name, email }`

```text
GET /api/student/me                 (Bearer; credentials omitted)
```

Success — `200`; `data` **is** the student object (not wrapped in `{ student: … }`):

```json
{
  "success": true,
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "name": "Alex Rivera",
    "email": "student@example.com"
  }
}
```

`401 UNAUTHORIZED` / failed refresh: clear the in-memory token; if the user is not on a guest route (`/student/login`, `/student/setup-mpin`), hard-redirect to `/student/login`.

Only `id`, `name`, `email` are needed here (header, sidebar, welcome first name, watermark). Full profile is §5.

### 3.4 Refresh

```text
POST /api/student/auth/refresh      (cookie-credentialed)
```

Success — `200` with `{ accessToken }`. Access JWT TTL is **15 minutes**. Refresh session is **30 days** from login (not sliding).

Client rules already implemented:

- On `401` from any **non-`/auth/`** endpoint: refresh **once**, then retry the original request.
- Refresh is **single-flight**. Concurrent 401s share one refresh. A second concurrent refresh is treated as replay and **revokes** the session.
- Eligibility failure on refresh is a generic `401` and does **not** revoke the cookie; the client still clears memory and redirects to login.
- A 401 from an `/auth/` path (login, setup-mpin, refresh, logout) is final — no retry.

### 3.5 Logout

```text
POST /api/student/auth/logout       (cookie-credentialed; Bearer if present)
```

Success — `200` with `data: {}`. Idempotent. A deactivated student can still log out. The client always clears the in-memory token in a `finally` block.

---

## 4. Student Authorization

The student may only access their own identity, their single **active** enrollment, that enrollment's **active** (non-draft) course, and that course's classes / live URL / recordings.

Rules the backend must keep enforcing (the client already assumes them):

1. **Identity comes from the credential.** No student endpoint accepts `studentId` or `courseId` for authorization.
2. **No student IDs in student resource URLs.** There is no `GET /students/{id}`.
3. **The only client-supplied resource ID is `recordingId`.** Verify `recording → class → course → active enrollment of the authenticated student`. Unknown / other-course / draft all return the same `404 RECORDING_NOT_FOUND`.
4. **Enrollment + course status gate content.** An active enrollment of a **draft** course:
   - Dashboard / profile: `200` with `course: null` (never leak the draft title).
   - Course / live-classes / recordings: `404 NO_ENROLLED_COURSE`.
5. **Cross-student probing is indistinguishable from not found.** Prefer `404` over `403` for "not yours". `403 FORBIDDEN` is the wrong-audience case (student token on an admin route, or vice versa).
6. **Student tokens never authorize `/api/admin/*`.** The client also refuses to call those paths.

---

## 5. Student Profile

### 5.1 Fields currently displayed

| Field | API field | Displayed as |
| --- | --- | --- |
| Name | `name` | "Your details" + sidebar/header |
| Email | `email` | "Your details" + sidebar |
| Phone | `phone` (E.164, e.g. `+919876543210`) | Formatted in the UI |
| Avatar | `avatarUrl` (nullable → initials) | Avatar |
| Account status | `status` (`active` \| `inactive`) | Badge (shown twice) |
| Student ID | `displayId` (`STU-0001` style) | Account card — read-only, never sent back |
| Enrollment status | `enrollment.status` (always `"active"` on this payload) | Badge |
| Enrolled on | `enrollment.enrolledAt` (ISO instant) | Account card |
| Member since | `createdAt` (ISO instant) | Account card |
| Course summary | `course` or `null` | Title, description, delivery, duration, start date, status badge |

Internal `id` (UUID, watermark) and `displayId` are both required. Profile **does not** show progress counts.

### 5.2 Editable vs read-only

**No editing UI.** Every field is read-only. `PATCH /api/student/profile` is not called and is not required.

### 5.3 Get profile

```text
GET /api/student/profile            (Bearer)
```

Success — `200` (mirrors `StudentProfile`):

```json
{
  "success": true,
  "data": {
    "id": "11111111-1111-4111-8111-111111111111",
    "displayId": "STU-0001",
    "name": "Alex Rivera",
    "email": "student@example.com",
    "phone": "+919876543210",
    "status": "active",
    "avatarUrl": null,
    "createdAt": "2026-02-01T10:00:00+05:30",
    "enrollment": {
      "id": "22222222-2222-4222-8222-222222222222",
      "status": "active",
      "enrolledAt": "2026-02-10T10:00:00+05:30"
    },
    "course": {
      "id": "33333333-3333-4333-8333-333333333333",
      "title": "Trading Blueprint",
      "description": "A live program…",
      "deliveryType": "live",
      "duration": "12 weeks",
      "startDate": "2026-02-12",
      "status": "active"
    }
  }
}
```

- `course` is `null` when the enrolled course is still a draft — personal + enrollment still render.
- Errors: `401 UNAUTHORIZED`. The page has no dedicated `PROFILE_NOT_FOUND` empty state; any failure is the error + retry screen.

---

## 6. Student Dashboard

### 6.1 Data currently shown

| Element | Data | Notes |
| --- | --- | --- |
| Welcome | First name from session `name` | No extra API field |
| Course card | `title`, `description`, `deliveryType`, `duration`, `startDate`, `status` | `null` → "Your course isn't available yet." |
| Progress | Server `progress` | `null` (draft) → section hidden |
| Upcoming class | `id`, `classNumber`, `title`, `description`, `scheduledStart`, `scheduledEnd`, `durationMinutes`, `status` | `null` → empty state. Button navigates; no `liveUrl` |
| Recent recordings | Up to 3 **published** recordings, same row shape as §11 | Watch only when `available && recordingId` |
| Quick navigation | Static | No backend |

`upcomingLiveClass` semantics (server): current **live** class if one exists, otherwise the first **upcoming**, otherwise `null`.

### 6.2 Endpoint

```text
GET /api/student/dashboard          (Bearer)
```

Success — `200` (mirrors `StudentDashboardData`):

```json
{
  "success": true,
  "data": {
    "course": {
      "id": "33333333-3333-4333-8333-333333333333",
      "title": "Trading Blueprint",
      "description": "A live program…",
      "deliveryType": "live",
      "duration": "12 weeks",
      "startDate": "2026-02-12",
      "status": "active"
    },
    "progress": {
      "completedClasses": 5,
      "totalClasses": 20,
      "remainingClasses": 15,
      "percentage": 25
    },
    "upcomingLiveClass": {
      "id": "44444444-4444-4444-8444-444444444444",
      "classNumber": 6,
      "title": "Risk Management",
      "description": "Protecting capital…",
      "scheduledStart": "2026-03-19T19:00:00+05:30",
      "durationMinutes": 90,
      "scheduledEnd": "2026-03-19T20:30:00+05:30",
      "status": "live"
    },
    "recentRecordings": []
  }
}
```

Draft / not-yet-visible course: same `200` with `course: null`, `progress: null`, `upcomingLiveClass: null`, `recentRecordings: []`. Never an error and never the draft title.

---

## 7. My Course

### 7.1 Data needed

- Course: `title`, `description`, `deliveryType` (`live` \| `recorded`), `duration` (label), `startDate` (`YYYY-MM-DD`), `status` (`draft` \| `active` — a 200 never returns draft).
- Progress: `completedClasses`, `totalClasses`, `remainingClasses`, `percentage` (server-computed).
- Classes: ordered by `classNumber` / `dayNumber` ascending. Each row includes `recordingAvailable` (boolean, not a URL). **No `liveUrl` or `sourceUrl` on this payload.**

### 7.2 Endpoint

```text
GET /api/student/course             (Bearer)
```

Success — `200` (mirrors `MyCoursePageData`):

```json
{
  "success": true,
  "data": {
    "course": { "…": "same shape as dashboard course" },
    "progress": { "completedClasses": 5, "totalClasses": 20, "remainingClasses": 15, "percentage": 25 },
    "classes": [
      {
        "id": "44444444-4444-4444-8444-444444444444",
        "classNumber": 1,
        "title": "Introduction to Trading",
        "description": "How financial markets work…",
        "scheduledStart": "2026-02-12T19:00:00+05:30",
        "durationMinutes": 90,
        "scheduledEnd": "2026-02-12T20:30:00+05:30",
        "status": "completed",
        "recordingAvailable": true
      }
    ]
  }
}
```

- Draft or no visible course → `404 NO_ENROLLED_COURSE` (page `not-found` empty state).
- `classes: []` is a valid `200` — "No classes are available for this course yet."

There is no `GET /api/student/course/classes`. The portal is singular ("My Course"); multiple *active* enrollments are a backend constraint, not a student UI concern.

---

## 8. Class Structure

### 8.1 Fields the UI consumes

| Field | Example | Used by |
| --- | --- | --- |
| `id` | UUID | Keys, navigation state, recording `classId` |
| `classNumber` | `6` (`Class.dayNumber`) | "Class 06" labels, ordering |
| `title` | `Risk Management` | Cards |
| `description` | string or `null` | Cards (omitted when null) |
| `scheduledStart` | `2026-03-19T19:00:00+05:30` | Date + start time (formatted in the UI) |
| `scheduledEnd` | ISO or `null` | End time when present |
| `durationMinutes` | `90` or `null` | Duration label when present |
| `status` | `upcoming` \| `live` \| `completed` | Badges, actions, filters. **Admin-controlled — the client never derives or flips it from the clock** |
| `liveUrl` | YouTube Live URL or `null` | Live Classes only; non-null **only** while `status === 'live'` |
| `recordingAvailable` | boolean | My Course only |

One entity, one ID space across My Course, Live Classes, dashboard, and recordings.

### 8.2 Stored vs derived

| Field | Classification |
| --- | --- |
| `id`, `classNumber` (`dayNumber`), `title`, `description`, `scheduledStart`, `durationMinutes`, `liveUrl`, `status` | **Stored** (admin-owned). Status is **not** clock-derived on the student client |
| `scheduledEnd` | **Derived** from `scheduledStart + durationMinutes` when duration is set |
| `recordingAvailable` | **Derived** from a published Recording on that class — not a stored class column |
| Display date/time/duration strings | **UI-only** |

---

## 9. Live Classes

### 9.1 Requirements from the UI

| Need | Detail |
| --- | --- |
| List | All classes of the visible course, `dayNumber` ascending |
| `currentClass` | Live class if one exists, else first upcoming, else `null` |
| `nextClass` | Next upcoming after that selection, else `null` |
| Status | `upcoming` \| `live` \| `completed` — server-authoritative |
| Schedule | `scheduledStart`, optional `scheduledEnd` / `durationMinutes` |
| Join URL | `liveUrl` non-null **only** while live |
| Completed action | Always "View Recording" → Recordings page (availability is decided there) |
| Summary counts | Client-side from the full list |

The featured block branches on `currentClass.status === 'live'` vs upcoming — it does not consult the clock.

### 9.2 Endpoint

```text
GET /api/student/live-classes       (Bearer)
```

Success — `200` (mirrors `LiveClassesPageData`):

```json
{
  "success": true,
  "data": {
    "currentClass": { "…": "StudentLiveClass or null" },
    "nextClass": { "…": "StudentLiveClass or null" },
    "classes": [
      {
        "id": "44444444-4444-4444-8444-444444444444",
        "classNumber": 6,
        "title": "Risk Management",
        "description": "Protecting capital…",
        "scheduledStart": "2026-03-19T19:00:00+05:30",
        "durationMinutes": 90,
        "scheduledEnd": "2026-03-19T20:30:00+05:30",
        "status": "live",
        "liveUrl": "https://youtube.com/live/…"
      }
    ]
  }
}
```

- Empty schedule → `200` with `classes: []` (page empty state).
- Draft / no visible course → `404 NO_ENROLLED_COURSE`.
- Status filtering stays client-side. No query params.

---

## 10. YouTube Live Access

Joining opens `liveUrl` in a new tab. Live classes are **YouTube Live** only.

| Question | Requirement |
| --- | --- |
| Where does the URL come from? | Stored on the Class (admin-configured). The frontend never hardcodes it |
| Returned how? | `liveUrl` on `GET /api/student/live-classes` only. No separate join-link endpoint |
| When available? | Non-null **only** while `status === 'live'`. Upcoming/completed return `null` even if a URL is configured |
| If no URL while live? | `liveUrl: null` — the Join button does not render |
| Enrollment gating? | Yes. Draft / no enrollment never receive a URL |

Knowing a class ID must never grant a URL. There is no "fetch URL by class ID" route.

Platform limit (not solved here): an unlisted YouTube URL opened in a new tab is visible in the browser and shareable.

---

## 11. Recordings

### 11.1 Requirements from the UI

| Need | Detail |
| --- | --- |
| List | One row per **completed** class, including unpublished (`available: false`, `recordingId: null`) |
| Latest | Most recent **available** recording, or `null` |
| Availability | `available: boolean`. Watchable only with a string `recordingId` |
| Class relationship | `classId` + `classNumber` (scroll-highlight + My Course `autoPlay`) |
| Title / description | From the recording when one exists, else the class. `description` may be `null` |
| Date | Class `scheduledStart` (ISO instant) |
| Duration | `durationMinutes` (recording duration, else class duration, else `null`) |
| Playback source | **Never in the list.** Only via playback-session as `{ provider, videoId }` |
| Thumbnail | Not used (CSS placeholder with class number) |

Sort: list by `classNumber` descending. `latestRecording` is the most recent available by recording `addedAt`, else class start.

### 11.2 Endpoints

**List (metadata only):**

```text
GET /api/student/recordings         (Bearer)
```

```json
{
  "success": true,
  "data": {
    "latestRecording": { "…": "StudentRecording or null" },
    "recordings": [
      {
        "recordingId": null,
        "classId": "55555555-5555-4555-8555-555555555555",
        "classNumber": 5,
        "title": "Position Sizing Essentials",
        "description": "How much to risk…",
        "date": "2026-03-12T19:00:00+05:30",
        "durationMinutes": 84,
        "available": false
      },
      {
        "recordingId": "66666666-6666-4666-8666-666666666666",
        "classId": "77777777-7777-4777-8777-777777777777",
        "classNumber": 4,
        "title": "Chart Patterns in Practice",
        "description": "Spotting common patterns…",
        "date": "2026-03-05T19:00:00+05:30",
        "durationMinutes": 78,
        "available": true
      }
    ]
  }
}
```

**Must not contain `sourceUrl`, `sourceType`, or `embedSrc`.** Empty list → `200` with `recordings: []`.

**Playback session:**

```text
POST /api/student/recordings/{recordingId}/playback-session   (Bearer; body `{}`)
```

```json
{
  "success": true,
  "data": {
    "recordingId": "66666666-6666-4666-8666-666666666666",
    "title": "Chart Patterns in Practice",
    "classNumber": 4,
    "date": "2026-03-05T19:00:00+05:30",
    "durationMinutes": 78,
    "playback": {
      "provider": "youtube",
      "videoId": "dQw4w9WgXcQ"
    }
  }
}
```

Phase 1 is YouTube-only. The client builds the privacy-enhanced embed from `videoId` (`utils/recordingPlayback.ts`). Failures: §12. The player renders `error.message` as-is.

There is no `GET /api/student/recordings/{id}` metadata endpoint.

---

## 12. Recording Access Control

The list `available` flag and disabled Watch buttons are UX. The backend decides on every playback request.

For `POST …/playback-session`, in order:

1. Authenticated → else `401 UNAUTHORIZED`.
2. Recording exists **and** belongs to a class of the student's **visible** (active enrollment + active course) → else `404 RECORDING_NOT_FOUND` (same response for fake IDs, other courses, and draft courses).
3. Recording is **published** → else `409 RECORDING_UNPUBLISHED` (`"This recording is not published yet."`).

| Scenario | List (`GET /recordings`) | Playback |
| --- | --- | --- |
| Draft / no visible course | `404 NO_ENROLLED_COURSE` | `404 RECORDING_NOT_FOUND` |
| Recording missing / other course | n/a | `404 RECORDING_NOT_FOUND` |
| Exists but unpublished | Listed `available: false`, `recordingId: null` (or id present but not watchable) | `409 RECORDING_UNPUBLISHED` |

The player shows the server message and a "Back to library" path.

---

## 13. Course Enrollment / Access

| Item | Current state |
| --- | --- |
| How the portal knows the course | It does not select one. Every endpoint is me-scoped: student → **one active enrollment** → course |
| Enrollment status | `active` \| `inactive` in the shared model. The student profile payload always has `enrollment.status: "active"` (inactive / missing enrollment cannot complete login) |
| Course status | `draft` \| `active`. Draft is hidden from course/live/recordings (`404`) and nulled on dashboard/profile |
| Enrollment date | **Displayed** on profile (`enrolledAt`) |
| Course start date | Official course start = date of the first live class (`YYYY-MM-DD`). Distinct from `enrolledAt` |
| Expiry | **Not in v1.** No `expired` / `pending` student statuses |
| Multiple enrollments | UI is singular. Backend allows historical rows but only **one active** enrollment |

---

## 14. Course Progress

Progress is **server-computed** and returned as a `progress` object. The frontend no longer calculates it.

```text
totalClasses      = actual class-row count, or plannedTotalClasses if none are scheduled
completedClasses  = count of classes with status === 'completed'
remainingClasses  = max(total − completed, 0)
percentage        = total > 0 ? round(completed / total × 100) : 0
```

Facts:

- Attendance-independent. No per-student completion table.
- All students in the same course see the same numbers.
- `remainingClasses` includes the currently live class; it is not the same as a count of `upcoming` only.
- Dashboard hides the progress block when `progress` is `null` (draft).

---

## 15. Student Services → API Mapping

```text
Current Service Method                               API Call
───────────────────────────────────────────────     ─────────────────────────────────────────────────
studentAuthService.login({ identifier, mPin }) →     POST /api/student/auth/login
studentAuthService.setupMpin({ token, mPin })  →     POST /api/student/auth/setup-mpin
studentAuthService.refresh()                   →     POST /api/student/auth/refresh
studentAuthService.me()                        →     GET  /api/student/me
studentAuthService.logout()                    →     POST /api/student/auth/logout  + clear memory token
studentAuthService.restoreSession()            →     refresh() then me(); null when signed out

studentDashboardService.getDashboardData()     →     GET  /api/student/dashboard
studentCourseService.getMyCourse()             →     GET  /api/student/course
studentLiveClassService.getLiveClasses()       →     GET  /api/student/live-classes
studentRecordingService.getRecordingsPageData()→     GET  /api/student/recordings
studentRecordingService.createPlaybackSession  →     POST /api/student/recordings/{recordingId}/playback-session
studentProfileService.getProfile()             →     GET  /api/student/profile
```

Not called (do not build for this UI): `PATCH /profile`, `GET /course/classes`, `GET /live-classes/{id}`, `GET /recordings/{id}`, pagination/search query params, mPIN *change*.

---

## 16. API Request/Response Structures

### 16.1 Envelope

Success:

```json
{
  "success": true,
  "data": { }
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "MACHINE_READABLE_CODE",
    "message": "Human-readable message safe to display.",
    "details": [{ "field": "mPin", "message": "mPIN must be exactly 4 digits." }]
  }
}
```

- Never a success `message` field. Never `204`.
- `data` is always an object (or the documented payload). The client unwraps `data` and types it per endpoint (`GET /me` → the student object itself).
- `error.details` is an **array** of `{ field, message }`. Non-empty on `422`; `[]` on every other error. Login / setup-mpin map known fields onto inputs; other pages render `error.message`.
- Client-synthesized codes (not from the server): `NETWORK_ERROR`, `UNEXPECTED_RESPONSE`.

### 16.2 Error catalog (student-facing)

| Status | `error.code` | Where used |
| --- | --- | --- |
| 401 | `INVALID_CREDENTIALS` | Login — every failure cause |
| 401 | `INVALID_SETUP_TOKEN` | mPIN setup — every failure cause |
| 401 | `UNAUTHORIZED` | Missing/invalid/expired access or refresh; lost eligibility on refresh |
| 403 | `FORBIDDEN` | Wrong audience (student token on admin, etc.) |
| 404 | `NO_ENROLLED_COURSE` | Course / live-classes / recordings when the course is draft or not visible |
| 404 | `RECORDING_NOT_FOUND` | Playback — missing, other-course, or draft |
| 409 | `RECORDING_UNPUBLISHED` | Playback — in the visible course but not published |
| 422 | `VALIDATION_ERROR` | Malformed body / extra fields / mPIN shape |
| 500 | (generic) | Unexpected failure; UI shows `error.message` or a fallback |

### 16.3 Data conventions

- **IDs:** opaque UUIDs. The UI never parses them. `displayId` is `STU-0001`-style, display only.
- **Instants:** ISO-8601 with offset, e.g. `2026-03-19T19:00:00+05:30`. Business timezone is **Asia/Kolkata**. The UI formats in the viewer's locale/timezone.
- **Calendar dates:** `Course.startDate` is `YYYY-MM-DD`. Profile `enrolledAt` / `createdAt` are instants, not date-only.
- **Durations:** `durationMinutes` (number or `null`). Course `duration` remains a label string (`"12 weeks"`).
- **Enums the UI switches on:** course `draft|active`; delivery `live|recorded`; enrollment `active` (student payload); class `upcoming|live|completed`; account `active|inactive`; recording `available` boolean; playback `provider: "youtube"`.

---

## 17. Pagination, Search & Filtering

| Page | Capability | Implementation |
| --- | --- | --- |
| Recordings | Search title / description / `class 6` | Client-side |
| Recordings | `all \| available \| unavailable` with counts | Client-side |
| Live Classes | `all \| upcoming \| live \| completed` with counts | Client-side |
| All student content endpoints | Query params | **None.** No pagination |

Canonical sort (server): classes by `dayNumber` asc; recordings by `dayNumber` desc.

---

## 18. Loading / Empty / Error Requirements

| Page | Loading | Empty | Error |
| --- | --- | --- | --- |
| Login | Submit spinner | — | 401 banner; 422 on fields |
| mPIN setup | Submit spinner | Missing `?token=` → same copy as invalid token | 401 / 422 |
| Dashboard | Skeleton | Draft: sectional empties (`course`/`progress`/`upcoming`/`recordings`) | Any failure → "Unable to load dashboard" + retry |
| My Course | Skeleton | `404 NO_ENROLLED_COURSE` → "No course data"; `classes: []` → sectional empty | Other failures + retry |
| Live Classes | Skeleton | `404` → "No course data"; `classes: []` → "No upcoming classes"; per-filter empties | Failures + retry |
| Recordings | Skeleton | `404` → "No course data"; `recordings: []` → "No recordings"; search/filter empties | Failures + retry |
| Player | In-modal spinner | — | Server `error.message` + back to library |
| Profile | Skeleton | `course: null` → sectional empty | Failures + retry |

HTTP convention:

```text
200 → Success (including empty lists and dashboard/profile draft nulls)
401 → Not authenticated → refresh-once on content routes; failed refresh → login
403 → Wrong audience
404 → Missing / not visible parent (NO_ENROLLED_COURSE) or recording
409 → Exists but unpublished
422 → Validation (details[])
500 → Generic message
```

**Empty is not an error** except the documented draft-course `404` on course / live-classes / recordings.

---

## 19. Security Requirements

Already reflected in the client; the backend must keep matching them.

1. **Authentication:** every `/api/student/*` path except login and setup-mpin requires a valid student access JWT (or the refresh cookie on refresh/logout).
2. **Token storage:** access JWT in memory only; refresh in HttpOnly, path-scoped cookie. XSS on the SPA cannot read the refresh token.
3. **Authorization:** me-scoped. Only `recordingId` is client-supplied; full ownership chain on playback.
4. **mPIN:** store `mPinHash` only (adaptive hash). Never return credential material. Admin never sees or sets the mPIN.
5. **Generic auth errors:** no account enumeration on login or setup.
6. **Rate limiting:** login and setup-mpin should be throttled (client shows whatever `error.message` arrives).
7. **CORS:** SPA origin (`localhost:5173` in dev). `Authorization` on content calls; cookies only on the four auth paths. No wildcard origins with credentials.
8. **Audience separation:** student tokens must not authorize admin routes.
9. **Playback:** list never includes sources; session returns `videoId` only; grants are per-request. Watermark / screen-guard are deterrents, not DRM.
10. **Error hygiene:** `500`s return a safe `error.message` only — the UI renders it directly.
11. **Transport:** HTTPS in production (`Secure` cookie). Extra write fields → `422`.

---

## 20. Client Implementation Mapping

```text
Frontend module                              API
──────────────────────────────────────      ─────────────────────────────────────────
studentAuthService + AuthContext            POST login / setup-mpin / refresh / logout,
                                            GET /me
studentDashboardService                     GET /dashboard
studentCourseService                        GET /course
studentLiveClassService                     GET /live-classes
studentRecordingService                     GET /recordings,
                                            POST /recordings/{id}/playback-session
studentProfileService                       GET /profile
accessTokenStore                            In-memory access JWT
apiClient (credentials include/omit)        Refresh cookie vs Bearer split
utils/datetime.ts                           Formats API instants / dates / minutes
utils/recordingPlayback.ts                  Builds YouTube embed from videoId
utils/liveClassJoin.ts                      Opens API-provided liveUrl
utils/phone.ts                              Formats E.164 for display
```

Removed (must not return): mock plaintext passwords, `mock-token-*`, pre-formatted `"7:00 PM IST"` / `"Thursday, March 19, 2026"` strings, list `sourceUrl` / `embedSrc` / `kind: "file"`, course `name` (use `title`), enrollment `enrolled|pending|expired`, course `completed|paused`.

---

## 21. Recommended Backend Entities

Conceptual model the Student Portal depends on. All five core entities are shared with Admin.

### 21.1 Student

- **Fields used:** `id` (UUID), `displayId`, `name`, `email` (login), `phone` (E.164, login), `mPinHash`, `status` (`active|inactive`), `avatarUrl`, `createdAt`.
- **Used by:** login, `/me`, profile, watermark.

### 21.2 Course

- **Fields used:** `id`, `title`, `description`, `status` (`draft|active`), `deliveryType` (`live|recorded`), `duration` (label), `startDate`, `plannedTotalClasses` (progress fallback only — not shown as its own field).
- **Used by:** dashboard, My Course, profile.

### 21.3 Enrollment

- **Fields used:** `id`, `studentId`, `courseId`, `status` (`active|inactive`), `enrolledAt`.
- **Rule:** at most one **active** enrollment per student. Inactive rows do not grant portal access.
- **Used by:** every authenticated feature; profile enrollment card.

### 21.4 Class

- **Fields used:** `id`, `courseId`, `dayNumber` (exposed as `classNumber`), `title`, `description`, `scheduledStart`, `durationMinutes`, `liveUrl`, `status` (`upcoming|live|completed`, admin-controlled).
- **Used by:** My Course, Live Classes, dashboard upcoming card, progress.

### 21.5 Recording

- **Fields used:** `id`, `classId` (0..1 per class), private `sourceUrl` (YouTube), `sourceType` (`youtube` in Phase 1), `title`, `description`, `durationMinutes`, `status` (`published|unpublished`), `addedAt`.
- **Student list:** metadata only; `available` = published. Playback returns `videoId`, never `sourceUrl`.

### 21.6 AuthSession / refresh + MpinSetupToken

- Refresh sessions (hash, expiry, rotation, revoke) and one-time setup tokens. Required — logout and restore depend on them.

Not entities for this portal: Progress (derived), LiveClass (same as Class), Notification, Material, Assignment, attendance.

---

## 22. API Endpoint Summary

| Module | Method | Endpoint | Purpose | Auth | Priority |
| --- | --- | --- | --- | --- | --- |
| Auth | POST | `/api/student/auth/login` | Identifier + mPIN → access JWT + refresh cookie + identity | Public + cookie set | **Required — implemented** |
| Auth | POST | `/api/student/auth/setup-mpin` | One-time mPIN; no session | Public | **Required — implemented** |
| Auth | POST | `/api/student/auth/refresh` | Rotate cookie → `{ accessToken }` | Cookie | **Required — implemented** |
| Auth | POST | `/api/student/auth/logout` | Revoke session; idempotent | Cookie | **Required — implemented** |
| Auth | GET | `/api/student/me` | `{ id, name, email }` | Bearer | **Required — implemented** |
| Dashboard | GET | `/api/student/dashboard` | Course / progress / upcoming / ≤3 recordings (nulls if draft) | Bearer | **Required — implemented** |
| Course | GET | `/api/student/course` | Course + progress + classes | Bearer | **Required — implemented** |
| Live Classes | GET | `/api/student/live-classes` | Classes + `liveUrl` (live only) + current/next | Bearer | **Required — implemented** |
| Recordings | GET | `/api/student/recordings` | Metadata list + latest (**no URLs**) | Bearer | **Required — implemented** |
| Recordings | POST | `/api/student/recordings/{recordingId}/playback-session` | `{ provider, videoId }` after full chain | Bearer | **Required — implemented** |
| Profile | GET | `/api/student/profile` | Personal + enrollment + course \| null | Bearer | **Required — implemented** |

**Implemented: 11 endpoints. Not used by this UI: profile PATCH, extra detail GETs, query filters.**

---

## 23. Potential Conflicts / Items to Verify Against Admin Specification

Most former conflicts are now aligned with the shared backend. Remaining checks:

1. **Student identifiers** — UUID `id` + `STU-0001` `displayId`; email + E.164 phone as login identifiers; who generates `displayId`.
2. **Course vocabulary** — student UI is `draft|active` and `live|recorded`. Confirm Admin never exposes `completed|paused` to this portal.
3. **Class status authority** — Admin stores/manually sets `upcoming|live|completed`. Student never clock-derives. Confirm live-URL reveal stays live-only.
4. **Enrollment** — `active|inactive`, one active per student, `enrolledAt` displayed. Confirm historical inactive rows stay invisible here.
5. **Recording Phase 1** — YouTube + `published|unpublished`. Multi-source (Zoom/Meet/file) is **not** in the student player.
6. **Progress** — shared class-status formula; no attendance. Confirm Admin course-detail stats stay identical.
7. **Auth realms** — separate student/admin cookies, JWT `aud`, 15-minute access / 30-day refresh.
8. **Envelope** — `{ success, data }` / `{ success: false, error: { code, message, details[] } }` must stay identical across audiences.

---

## 24. Open Decisions

Settled and implemented (do not reopen without a product change):

- Login is email **or** phone + 4-digit mPIN; first-time setup via one-time link.
- Session is in-memory access JWT + HttpOnly refresh cookie.
- Enrollment vocabulary is `active|inactive` with no v1 expiry.
- Course start date = first live class date; distinct from `enrolledAt`.
- Class status is admin-controlled.
- Draft courses are hidden from content endpoints and nulled on dashboard/profile.
- Phase 1 playback is YouTube `videoId` only.
- Progress is server-calculated and attendance-independent.
- Profile is read-only; no mPIN change UI.

Still open / future:

1. **Student-editable profile fields** (mobile? avatar?) — determines whether `PATCH /profile` is ever built.
2. **mPIN change / reset** after first setup — no UI today; Admin `MPIN_ALREADY_SET` implies none in v1.
3. **Live URL reveal window** — slightly before `live`, vs strictly while live (current: live-only).
4. **Additional recording providers** — Zoom / Meet / file would need a new player `provider` and a contract change.
5. **Viewer timezone vs Asia/Kolkata labels** — the UI formats instants in the browser timezone; product may want forced IST labels.
6. **Course `paused` / `completed` for students** — not in the current student vocabulary.

---

*End of specification. Reflects the Student Portal codebase as of 2026-08-17 (fully API-wired; no mocks).*
