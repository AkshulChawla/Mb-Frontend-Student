# Market Blueprints — Student Portal

React (Vite + TypeScript) Student Portal. Currently includes the **Student Authentication / Login** foundation with mock auth.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173/student/login](http://localhost:5173/student/login).

## Demo credentials

- Email: `student@example.com`
- Password: `student123`

## Routes

| Path | Access |
| --- | --- |
| `/student/login` | Guest only (redirects to dashboard if already signed in) |
| `/student/dashboard` | Authenticated only (placeholder page) |

## Architecture

```
src/
  pages/student/          Login + temporary dashboard
  components/auth/        ProtectedRoute, GuestRoute
  context/AuthContext.tsx React auth state wired to the service
  services/studentAuthService.ts  login / logout / session API surface
  mock/mockStudents.ts    Isolated mock credentials
  types/                  Shared student/auth types
  utils/validation.ts     Client-side form validation
```

Swap `studentAuthService` to call a real Student Auth API later without rewriting the Login UI.
