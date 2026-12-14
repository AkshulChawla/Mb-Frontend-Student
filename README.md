# Market Blueprints — Student Portal

React (Vite + TypeScript) Student Portal wired to `/api/student/*`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173/student/login](http://localhost:5173/student/login).

## Demo mode (client walkthrough)

When the backend is unavailable, enable in-app credentials and sample data without removing the real API services.

Set at build / run time:

```bash
VITE_DEMO_MODE=true
```

- Local: already set in `.env.development` (create it if missing — see `.env.example`)
- Demo AWS build: `npm run build:demo` (uses `.env.demo`)
- Or set `VITE_DEMO_MODE=true` in your AWS hosting / CI env before `vite build`

### Demo credentials

| Field | Value |
| --- | --- |
| Email | `demo@marketblueprints.com` |
| Phone | `+919876543210` |
| mPIN | `1234` |

The login page shows this hint automatically when demo mode is on.

Set `VITE_DEMO_MODE=false` (or omit it) to use the real backend again.

## Routes

| Path | Access |
| --- | --- |
| `/student/login` | Guest only |
| `/student/setup-mpin` | Guest only |
| `/student/dashboard` | Authenticated |
| `/student/course` | Authenticated |
| `/student/live-classes` | Authenticated |
| `/student/recordings` | Authenticated |
| `/student/profile` | Authenticated |
