# Backend Reconciliation Document — Student Portal

**Application:** Market Blueprints — Student Portal (React 19 + Vite + TypeScript SPA)
**Document type:** Reconciliation-ready summary of the **implemented** Student Portal and the student API it consumes
**Updated:** 2026-08-17
**Status:** Documentation only. Describes current frontend behavior and the `/api/student/*` contract it is wired to.

```text
Source:
- Existing Student Portal implementation (fully API-wired; no mocks)
- BACKEND_STUDENT_SPEC.md

This document reflects Student Portal requirements and current behavior only.
It does not define Admin Panel behavior.
It does not redefine the shared backend — it records what this client depends on.
```

Every important requirement was checked against the current Student Portal
(services, types, contexts, pages, components, utilities, and `src/services/api/*`).
Statements that are product/API decisions rather than UI code are marked.

**Markers used throughout:**

| Marker | Meaning |
| --- | --- |
| `[CURRENT]` | Verified behavior of the Student Portal frontend as implemented today |
| `[DECIDED]` | Confirmed product/API decision the app already follows |
| `[RECONCILE]` | Remaining item that still needs Admin / shared-backend confirmation |

---

## 1. Purpose

Portable summary of everything from the Student Portal that matters when
comparing this client to the Admin Panel or another student client (e.g. mobile).
It does **not** duplicate `BACKEND_STUDENT_SPEC.md`. It condenses entities,
workflows, auth, API needs, data classification, and assumptions that must
**not** be copied blindly into a new surface.

---

## 2. Student Portal Feature Inventory `[CURRENT]`

Features that exist in the implementation today. Nothing else exists.

| Feature | Route | Notes |
| --- | --- | --- |
| Student login | `/student/login` | `identifier` (email or phone) + 4-digit mPIN; no demo-credentials hint |
| First-time mPIN setup | `/student/setup-mpin?token=` | One-time token; success grants **no** session; then sign in |
| Student dashboard | `/student/dashboard` | Welcome, course or draft empty state, server progress, upcoming/current class, ≤3 recent recordings, quick nav |
| My Course | `/student/course` | Course overview, server progress, class list with per-status actions |
| Live classes | `/student/live-classes` | Same class IDs as My Course; schedule, admin status, filters, join URL while live |
| Join live class | — | Button only when `status === 'live'` **and** `liveUrl` present; opens YouTube Live in a new tab |
| Recordings | `/student/recordings` | Metadata list (no URLs), latest-available card, client search + availability filter |
| Recording playback | in-app modal | `POST` playback-session → YouTube `videoId`; watermarked, screen-capture-guarded iframe |
| Student profile | `/student/profile` | Read-only personal, enrollment (`active` + `enrolledAt`), course or draft empty; logout |
| Logout | sidebar, mobile nav, profile | `POST /auth/logout` (idempotent) + clear in-memory token |
| Session restore | app boot | Refresh cookie → access token → `GET /me`; guards wait on `isRestoringSession` |
| Responsive layout | authenticated pages | Desktop sidebar, header hamburger, mobile drawer; static 404 inside the layout |

HTTP client: `fetch` via `apiClient`. Audience lock: only `/api/student/*`. Every
page implements `loading → error | empty | ready` (dashboard/profile treat draft
as ready-with-nulls).

---

## 3. Authentication

### 3.1 Current frontend behavior `[CURRENT]`

Verified against `studentAuthService`, `AuthContext`, `apiClient`,
`StudentLoginPage`, `StudentSetupMpinPage`, `utils/validation.ts`,
`GuestRoute`, and `ProtectedRoute`:

- **Login fields:** `identifier` + `mPin`. Show/hide mPIN is client-only.
- **Client validation:** identifier required (blank-check only; value sent as typed);
  mPIN required and exactly 4 digits (`/^\d{4}$/`). Messages: "Email or phone is
  required." / "mPIN is required." / "mPIN must be exactly 4 digits."
- **Login body:** `{ identifier, mPin }` only. Server normalizes the identifier.
- **Session:** access JWT in **memory only**. Refresh is the HttpOnly cookie
  `student_refresh_token` (path `/api/student/auth`). Legacy
  `student_portal_session` is purged on load and never rewritten.
- **AuthContext:** `isRestoringSession` starts `true`; `restoreSession()` =
  refresh then `GET /me`. Exposes `student`, `isAuthenticated`, `login()`,
  `logout()`.
- **401 handling:** content routes refresh **once** (single-flight) and retry.
  Auth-namespace 401s are final. Failed refresh → clear memory; hard-redirect
  to `/student/login` unless already on a guest route.
- **Logout:** `POST /api/student/auth/logout` with credentials; token cleared
  even if the request fails; navigate to login.
- **Guards:** wait for restore; `ProtectedRoute` redirects to login with
  `state.from`; `GuestRoute` sends authenticated users to the dashboard.
- **Login errors:** `422` details map onto `identifier` / `mPin`; everything
  else (including `401 INVALID_CREDENTIALS`) is a banner. Fallback:
  "Something went wrong. Please try again."
- **mPIN setup:** `POST { token, mPin }`. Success `200 {}` — no token, no
  cookie. Missing `?token=` uses the same copy as `INVALID_SETUP_TOKEN`.

### 3.2 Backend requirements the client already depends on

- Server-side verification and issuance of access JWT + refresh cookie.
- `GET /me` returns only `{ id, name, email }`.
- Every login failure (unknown user, wrong pin, pin not set, inactive,
  no enrollment) is `401 INVALID_CREDENTIALS` (`"Invalid credentials."`).
- Malformed mPIN is `422`, not `401`.
- Setup failures are all `401 INVALID_SETUP_TOKEN`.
- Access TTL 15 minutes; refresh 30 days from login (not sliding).
- Logout is idempotent; a deactivated student can still log out.

### 3.3 Authentication decision `[DECIDED]` + `[CURRENT]`

```text
Student login identifier:  email OR phone
Credential:                4-digit numeric mPIN
Stored credential:         mPinHash only
First-time setup:          one-time link/token → POST /setup-mpin
Session:                   in-memory access JWT + HttpOnly refresh cookie
```

The Student frontend **implements this**. Admin must never see or set the mPIN.
Generic failures must not reveal whether the email/phone exists.

---

## 4. Student Authorization Requirements

```text
Authenticated Student
        ↓
Identity from JWT (never from request params)
        ↓
Account eligible (enforced at login / refresh)
        ↓
Active enrollment
        ↓
Course.status === active  (draft is hidden / nulled)
        ↓
Classes / liveUrl / recordings of that course
```

Rules:

- **Me-scoped APIs.** `[CURRENT]` Services send no `studentId` / `courseId`.
- **No `GET /students/{id}`** in the student audience.
- **Only client-supplied resource ID:** `recordingId` (URL-encoded, untrusted).
- **Playback chain:** recording → class → course → active enrollment + active course.
- **Draft course:** dashboard/profile `200` + `course: null`; course / live-classes /
  recordings `404 NO_ENROLLED_COURSE`. Never leak the draft title.
- **Probing:** unknown / other-course / draft playback → same `404 RECORDING_NOT_FOUND`.
- **Audience split:** student tokens must not authorize Admin endpoints. The
  client also refuses any path outside `/api/student/*`.

`[CURRENT]` Route guards are UX. Real enforcement is server-side; the client
assumes the contract above.

---

## 5. Student Entity / Profile Data

Fields the portal consumes `[CURRENT]`:

| Field | Example | Where consumed | Classification |
| --- | --- | --- | --- |
| Internal `id` | UUID | Session, watermark | Persisted |
| `displayId` | `STU-0001` | Profile account card only | Persisted (Admin-generated) |
| `name` | `Alex Rivera` | Session, header, sidebar, welcome, profile | Persisted |
| `email` | `student@example.com` | Session, login, sidebar, profile, watermark | Persisted |
| `phone` | `+919876543210` | Profile (formatted); also a login identifier | Persisted (E.164) |
| `avatarUrl` | `null` | Profile avatar → initials | Persisted, nullable |
| `status` | `active \| inactive` | Profile badges (twice); login blocks inactive | Persisted |
| `createdAt` | ISO instant | Profile "Member since" | Persisted |
| Credential | `mPinHash` | Login / setup only | Persisted hash only |
| `enrollment` | `{ id, status: "active", enrolledAt }` | Profile account card | Enrollment entity |
| `course` | summary or `null` | Profile course card | Course entity |

### UI-only (must not become columns)

- Initials, watermark (`email · id`), dashboard first name, formatted phone,
  formatted dates, badge labels (`Active`).

---

## 6. Student Profile Behavior `[CURRENT]`

Verified against `StudentProfilePage`, `PersonalInformation`,
`CourseInformation`, `AccountInformation`:

- **Displayed:** name, email, phone, avatar/initials, account status (twice),
  `displayId`, enrollment status (`active`), enrolled-on, member-since,
  course title/description/delivery/duration/startDate/status — or a draft
  empty state when `course` is `null`.
- **Not displayed:** progress counts, class lists, live URLs.
- **Read-only:** every field. No forms, no save, no avatar upload, no mPIN edit.
- **Logout:** profile "Log out" uses the same `logout()` as the sidebar.

**`PATCH /api/student/profile` is not a current requirement.**

---

## 7. Course Behavior

### 7.1 Fields consumed `[CURRENT]`

`DashboardCourse` / profile course (same shape):

| Field | Notes |
| --- | --- |
| `id` | UUID, opaque |
| `title` | Replaces the old mock `name` |
| `description` | |
| `deliveryType` | `live \| recorded` — shown as a label |
| `duration` | Label string (e.g. `"12 weeks"`) |
| `startDate` | `YYYY-MM-DD` — formatted locally without TZ shift |
| `status` | `draft \| active`. A `200` on My Course is never draft |

Progress is a **sibling** object, not flattened onto the course
(`completedClasses` / `totalClasses` / `remainingClasses` / `percentage`).
There is no `enrollmentStatus` on the course payload.

### 7.2 Single "My Course" experience `[CURRENT]`

Singular navigation, singular endpoints, no course switcher. Draft or missing
visible course → `404 NO_ENROLLED_COURSE` on My Course (empty state).
`classes: []` is a sectional empty.

### 7.3 Shared architecture `[DECIDED]`

The database may store multiple enrollment **rows**, but only **one active**
enrollment per student. Singular student endpoints resolve that active row.
Do not infer a one-row-only table from the UI.

---

## 8. Course Start Date `[DECIDED]`

```text
Course.startDate  = official course start = date of the first live class
Enrollment.enrolledAt  = when this student was enrolled (instant; shown on profile)
```

Do not confuse the two. `[CURRENT]` The UI formats `startDate` as a calendar
date and `enrolledAt` as an instant-derived date.

---

## 9. Enrollment Behavior

### 9.1 What the portal expects `[CURRENT]`

- Access root: authenticated student → active enrollment → **active** course.
- Login requires an eligible account **and** an active enrollment (failures
  collapse to `INVALID_CREDENTIALS`).
- Profile always receives `enrollment.status: "active"` plus `enrolledAt`.
- Draft course: enrollment is still returned on profile; course content is not.

### 9.2 Enrollment vocabulary `[DECIDED]`

```text
Enrollment status:  active | inactive
```

No v1 `pending` / `expired`. The old frontend enum `enrolled|pending|expired`
is **gone** from types and UI. `StatusBadge` still has unused `pending`/`expired`
tones as leftover presentation tokens — do not treat those as API values.

---

## 10. Classes / Live Classes

### 10.1 One entity, one ID space `[CURRENT]`

My Course, Live Classes, dashboard upcoming card, and recordings `classId`
share one Class ID space. `classNumber` is `Class.dayNumber`. Do **not**
create separate CourseClass and LiveClass entities.

### 10.2 Fields consumed `[CURRENT]`

| Field | Classification |
| --- | --- |
| `id`, `classNumber`, `title`, `description` | Persisted (`description` nullable) |
| `scheduledStart` | Persisted ISO instant — **rendered** (date + time) |
| `durationMinutes` | Persisted, nullable |
| `scheduledEnd` | Derived (`start + duration`) or `null` |
| `status` | Persisted, admin-controlled `upcoming \| live \| completed` |
| `liveUrl` | Persisted; student response non-null **only while live** |
| `recordingAvailable` | Derived (published recording). **My Course only** — Live Classes has no such flag |

`[CURRENT]` The client never calls `resolveStatus()` from the clock. Summary
counts are computed client-side from the full list.

Live Classes completed cards always link to Recordings (`autoPlay: true`).
Whether a recording is watchable is decided on that page / playback call —
this is intentional and differs from My Course, which disables the button
when `recordingAvailable` is false.

---

## 11. Class Status `[DECIDED]`

Class status is **stored and manually controlled by Admin**:

```text
upcoming | live | completed
```

The Student Portal consumes the authoritative status from the API and must
not auto-flip it. Do not create a second, Student-only status model.

---

## 12. Live Class Access `[CURRENT]` unless noted

- URL is admin-configured and delivered as `liveUrl`; `utils/liveClassJoin.ts`
  forbids hardcoded links.
- Join button renders only when `status === 'live'` **and** `hasLiveJoinUrl`.
- Opens externally: `window.open(liveUrl, '_blank', 'noopener,noreferrer')`.
- Dashboard upcoming card never needs `liveUrl` — it navigates with `{ classId }`.
- `[DECIDED]` Live platform is **YouTube Live**. Do not extend to Zoom/Meet
  on this client.
- `[DECIDED]` Student responses expose `liveUrl` only while the class is live.

---

## 13. Recording Architecture

### 13.1 Phase 1 product decision `[DECIDED]`

Student playback is **YouTube-only**:

```text
playback: { provider: "youtube", videoId }
```

The client builds `https://www.youtube-nocookie.com/embed/{videoId}`. It does
not accept `sourceUrl`, `embedSrc`, or `kind: "file"`. Admin may store a
YouTube `sourceUrl` privately; that value must never appear on student list
or playback payloads.

A future multi-source model (Zoom / Meet / file / CDN) is **not** implemented
in this UI and would be a contract change.

### 13.2 Current frontend facts `[CURRENT]`

- List row: `recordingId` (nullable), `classId`, `classNumber`, `title`,
  `description` (nullable), `date` (instant), `durationMinutes` (nullable),
  `available`.
- Watchable: `available === true && typeof recordingId === 'string'`.
- One row per completed class; unpublished → `available: false`.
- Playback deterrents: watermark (`email · id`, 18×), context-menu block,
  screen-capture shortcut guard, no download/PiP/fullscreen. **No DRM.**
- Keys in lists use `classId` (not `recordingId`) so unpublished rows still
  have a stable React key.

### 13.3 Rules

- One recording per class (0..1).
- Published before student-playable.
- List APIs: metadata only.
- Playback: authorized session after the full chain.
- Do not claim DRM exists.

---

## 14. Recording Playback Authorization

```text
Student
   ↓
POST /api/student/recordings/:recordingId/playback-session   body {}
   ↓
Authenticate (Bearer)
   ↓
Recording → Class → Course → active enrollment + active course
   ↓
Recording published
   ↓
{ recordingId, title, classNumber, date, durationMinutes,
  playback: { provider: "youtube", videoId } }
```

`[CURRENT]` Failures render `error.message`:
`404 RECORDING_NOT_FOUND` / `409 RECORDING_UNPUBLISHED`.

---

## 15. Course Progress `[CURRENT]`

The frontend **does not calculate** progress. It renders the server object:

```text
completedClasses, totalClasses, remainingClasses, percentage
```

Server formula (for implementers / other clients):

```text
total      = class-row count, or plannedTotalClasses if none scheduled
completed  = count(status === 'completed')
remaining  = max(total − completed, 0)
percentage = total > 0 ? round(completed / total × 100) : 0
```

No progress table, no attendance, no per-student completion. Dashboard hides
the block when `progress` is `null` (draft).

---

## 16. Dashboard `[CURRENT]`

One `GET /api/student/dashboard`.

- Identity (first name) from the session, not the payload.
- Draft: `200` with `course` / `progress` / `upcomingLiveClass` null and
  `recentRecordings: []` — valid, expected, not an error.
- `upcomingLiveClass`: live if one exists, else first upcoming, else null.
  Fields include `description`, ISO `scheduledStart` / `scheduledEnd`,
  `durationMinutes`. No `liveUrl`.
- `recentRecordings`: up to 3 published rows, same shape as the recordings
  list (including nullable `recordingId`). Watch uses `recordingId`.
- Aggregates are views, not tables.

---

## 17. Student API Requirements

All paths me-scoped. Envelope: `{ success, data }` /
`{ success: false, error: { code, message, details[] } }`.

### 17.1 Summary

| # | Method | Endpoint | Purpose | Auth | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | POST | `/api/student/auth/login` | `{ identifier, mPin }` → `{ accessToken, student }` + refresh cookie | Public | **Implemented** |
| 2 | POST | `/api/student/auth/setup-mpin` | `{ token, mPin }` → `{}` (no session) | Public | **Implemented** |
| 3 | POST | `/api/student/auth/refresh` | Cookie → `{ accessToken }` | Cookie | **Implemented** |
| 4 | POST | `/api/student/auth/logout` | Revoke; idempotent | Cookie | **Implemented** |
| 5 | GET | `/api/student/me` | `{ id, name, email }` | Bearer | **Implemented** |
| 6 | GET | `/api/student/dashboard` | Course / progress / upcoming / recent (nulls if draft) | Bearer | **Implemented** |
| 7 | GET | `/api/student/course` | Course + progress + classes | Bearer | **Implemented** |
| 8 | GET | `/api/student/live-classes` | Classes + liveUrl + current/next | Bearer | **Implemented** |
| 9 | GET | `/api/student/recordings` | Metadata + latest (**no URLs**) | Bearer | **Implemented** |
| 10 | POST | `/api/student/recordings/:recordingId/playback-session` | YouTube `videoId` after full chain | Bearer | **Implemented** |
| 11 | GET | `/api/student/profile` | Personal + enrollment + course \| null | Bearer | **Implemented** |

Not supported by this UI: pagination/search query params, course selection,
attendance, notifications, materials, profile edit, mPIN change, avatar upload,
file/Zoom/Meet players.

### 17.2 Contract details

| Endpoint | Input | `data` | Authz | Important errors |
| --- | --- | --- | --- | --- |
| POST `…/auth/login` | `{ identifier, mPin }` | `accessToken`, `student {id,name,email}` | Public; generic 401; 422 on shape | `INVALID_CREDENTIALS`, `VALIDATION_ERROR` |
| POST `…/auth/setup-mpin` | `{ token, mPin }` | `{}` | Public | `INVALID_SETUP_TOKEN`, `VALIDATION_ERROR` |
| POST `…/auth/refresh` | — | `{ accessToken }` | Cookie; single-flight on the client | `UNAUTHORIZED` |
| POST `…/auth/logout` | — | `{}` | Cookie; always succeed locally | — |
| GET `…/me` | — | `{ id, name, email }` | Bearer | `UNAUTHORIZED` |
| GET `…/dashboard` | — | `course`, `progress`, `upcomingLiveClass`, `recentRecordings` | Active enrollment; draft → nulls | `UNAUTHORIZED` |
| GET `…/course` | — | `course`, `progress`, `classes` | Visible (active) course | `NO_ENROLLED_COURSE` |
| GET `…/live-classes` | — | `currentClass`, `nextClass`, `classes` | Visible course; `liveUrl` only if live | `NO_ENROLLED_COURSE` |
| GET `…/recordings` | — | `latestRecording`, `recordings` | Visible course; no source URLs | `NO_ENROLLED_COURSE` |
| POST `…/playback-session` | `recordingId` path, body `{}` | session + `playback.videoId` | Full chain + published | `RECORDING_NOT_FOUND`, `RECORDING_UNPUBLISHED` |
| GET `…/profile` | — | flat profile + `enrollment` + `course \| null` | Self | `UNAUTHORIZED` |

**Empty is not an error** except the documented draft `404` on content pages.

---

## 18. Data Classification

| Frontend concept | Classification | Reason |
| --- | --- | --- |
| Student `id`, `displayId`, `name`, `email`, `phone`, `avatarUrl`, `status`, `createdAt` | Persisted | Identity/profile |
| `mPinHash` | Persisted | Never plaintext; never returned |
| Course `id`, `title`, `description`, `status`, `deliveryType`, `duration`, `startDate` | Persisted | Displayed across pages |
| Enrollment + `active \| inactive` + `enrolledAt` | Persisted | Access root; `enrolledAt` is shown |
| Class `id`, `dayNumber`, `title`, `description`, `scheduledStart`, `durationMinutes`, `liveUrl`, `status` | Persisted | Admin-owned schedule/status |
| `scheduledEnd` | Derived | Start + duration |
| Recording `id`, `classId`, private source, duration, `published\|unpublished`, `addedAt` | Persisted | Playback source of truth |
| Progress | Derived (server) | Class statuses; no per-student row |
| `currentClass` / `nextClass` / dashboard upcoming | Derived | Live else first upcoming |
| Latest / recent recordings | Derived | Published only |
| Recording `available` / course `recordingAvailable` | Derived | Published recording present |
| Formatted dates, times, durations, phone, "Class 06" | UI-only | Client formatters |
| Watermark, initials, first name, filter counts | UI-only | Client composition |
| Search / status / availability filters | UI-only | Client-side over the full payload |
| Screen-capture guard, `{ classId, autoPlay }` nav state | UI-only | No backend |
| Legacy `student_portal_session` / mock tokens / `student123` | Removed | Must not return |

---

## 19. Relationship Map

```text
Student
   │
   └──< Enrollment >── Course
                         │
                         └──< Class
                                  │
                                  └── 0..1 Recording
```

- At most one **active** Enrollment per Student.
- Course has many Classes, ordered by `dayNumber`.
- Each Class has zero or one Recording.
- Recordings reference `classId`; navigation uses class IDs; playback uses
  `recordingId`.

The Student Portal does not own these relationships. Admin creates/manages
them; students consume them.

---

## 20. Security Requirements

1. **mPIN hashing** — `mPinHash` only; never returned.
2. **Access token in memory; refresh HttpOnly and path-scoped.**
3. **Single-flight refresh**; replay revokes the session.
4. **Generic login / setup errors** — no enumeration.
5. **Rate limit** login and setup-mpin.
6. **Me-scoped APIs** — no studentId authorization parameter.
7. **Ownership chain** on `recordingId`.
8. **Draft-course non-leak** — no title, classes, URLs, or recordings.
9. **No raw sources in list APIs**; playback returns `videoId` only.
10. **Audience separation** — student JWT `aud` must not pass admin middleware.
11. **CORS** — known SPA origin; cookies only on the four auth paths.
12. **HTTPS** in production; `Secure` cookie.
13. **Error hygiene** — safe `error.message`; UI renders it.
14. **Extra write fields → 422.**

`[CURRENT]` Watermark, screen-guard, and disabled buttons are deterrents.

---

## 21. Student-Side Business Rules

| # | Rule | Source |
| --- | --- | --- |
| 1 | Identity comes from the JWT — never from request parameters. | `[CURRENT]` |
| 2 | A student can only access their own course data. | `[CURRENT]` + backend |
| 3 | Active enrollment **and** `Course.status === active` are required for course / live / recordings content. | `[DECIDED]` |
| 4 | Inactive account / missing enrollment cannot complete login (generic 401). | `[DECIDED]` |
| 5 | One recording per class (0..1). | `[CURRENT]` |
| 6 | A recording must be published before playback. | `[CURRENT]` |
| 7 | Playback is a per-request authorized session (YouTube `videoId`). | `[CURRENT]` |
| 8 | Progress is derived from shared class state — no attendance. | `[CURRENT]` (server-computed) |
| 9 | Student profile is read-only in v1. | `[CURRENT]` |
| 10 | Login is email or phone + 4-digit mPIN; setup via one-time link. | `[DECIDED]` + `[CURRENT]` |
| 11 | Course start date = first live class; distinct from `enrolledAt`. | `[DECIDED]` |
| 12 | Live join is YouTube Live, exposed only while `status === live`. | `[DECIDED]` + `[CURRENT]` |
| 13 | Access JWT lives in memory; refresh is an HttpOnly cookie. | `[DECIDED]` + `[CURRENT]` |

---

## 22. Remaining Reconciliation Items `[RECONCILE]`

Decisions already implemented (mPIN auth, cookie session, enrollment
`active|inactive`, course `draft|active`, start-date semantics, admin-controlled
class status, draft-course hiding, YouTube-only Phase 1 playback, server
progress) are **not** repeated as open items.

**1. Live URL reveal timing**
- **Why it matters:** live-only exposure vs a few minutes before start.
- **Current Student behavior:** URL only while `status === 'live'`; Join hidden otherwise.
- **Must reconcile with Admin?** Yes (Admin sets status and the URL).

**2. Additional recording providers**
- **Why it matters:** a Zoom/Meet/file source would not play in the current iframe.
- **Current Student behavior:** `provider: "youtube"` + `videoId` only.
- **Must reconcile with Admin?** Yes — do not send non-YouTube playback to this client without a contract change.

**3. Display timezone**
- **Why it matters:** API instants are Asia/Kolkata; the UI formats in the **browser** timezone.
- **Current Student behavior:** `Intl.DateTimeFormat(undefined, …)` — no forced "IST" suffix.
- **Must reconcile with Admin?** Yes if product wants IST-only labels.

**4. Student-editable profile / mPIN change (future)**
- **Why it matters:** no `PATCH /profile` and no mPIN-change UI. Email / `displayId` / account status must never become student-editable.
- **Current Student behavior:** read-only; first-time setup only.
- **Must reconcile with Admin?** Yes before building either flow.

**5. Course lifecycle beyond `draft|active`**
- **Why it matters:** if Admin later adds `paused` / `completed`, this UI only badges `draft|active` (unknown values currently render as "Active" via `courseStatusTone`).
- **Must reconcile with Admin?** Yes before introducing new student-visible statuses.

---

## 23. Student-Side Reconciliation Warnings

Do **not** copy the following historical Student-Portal facts into a new
database or client. They are **obsolete**.

1. **Mocks and localStorage sessions are gone.** There is no
   `student_portal_session`, no plaintext `student123`, no `mock-token-*`,
   and no `src/mock/`. Do not reintroduce them.
2. **Login is not email + password.** Body is `{ identifier, mPin }`.
3. **Enrollment is not `enrolled|pending|expired`.** Shared vocabulary is
   `active|inactive`. Profile enrollment is always `active`.
4. **Course is not `active|completed|paused` with a `name` field.** Student
   course is `title` + `draft|active` + `deliveryType`.
5. **Class status is not clock-derived on the client.** Trust Admin status.
6. **Do not put `sourceUrl` / `embedSrc` / `kind: "file"` on student
   recording APIs.** Phase 1 returns `videoId` only.
7. **`recordingAvailable` on live-class rows does not exist.** My Course has
   the boolean; Live Classes always links completed classes to Recordings.
8. **Display strings are not API fields.** Format ISO instants, `YYYY-MM-DD`,
   and `durationMinutes` in the client.
9. **IDs are UUIDs**, not `live-class-006` / `student-001`. `displayId` is
   `STU-0001`-style and never a path parameter.
10. **Dashboard draft nulls are a valid 200**, not an error and not a missing
    empty-state. Content pages use `404 NO_ENROLLED_COURSE` instead.
11. **Error `details` is an array** of `{ field, message }`, not a keyed object.
    Content 401s use `UNAUTHORIZED`, not `UNAUTHENTICATED`.
12. **Client-side protections are still deterrents.** The backend must keep
    enforcing every gate. No DRM exists.
13. **Aggregates are views.** `upcomingLiveClass`, `recentRecordings`,
    `currentClass` / `nextClass`, and `progress` are computed at read time.

---

*End of reconciliation document. Updated from the Student Portal codebase and
`BACKEND_STUDENT_SPEC.md` as of 2026-08-17. Portable: copy alongside the Admin
reconciliation document. It changes no code.*
