# Locked In Circle

Locked In Circle is a study-accountability portal. Members can record daily study activity and review their progress; administrators have additional analytics and content-management tools.

## Features

- Account registration, email OTP verification, sign-in, session refresh, and password reset.
- Member and admin dashboards, including study analytics and a points leaderboard with study streaks.
- Daily Performance Form (DPF) submissions and daily status tracking.
- Shared study-material uploads and management.
- Tutorial listing and admin tutorial management.

## Tech stack

From the frontend and backend `package.json` files:

- **Frontend:** React 19, React Router 8, TanStack Query, Axios, Framer Motion, Lucide React, Vite 8, Tailwind CSS 4.
- **Backend:** Express 5, TypeScript 7, PostgreSQL, Drizzle ORM/Drizzle Kit, Zod, bcrypt, JSON Web Token, Nodemailer, Cloudinary, dotenv.

## Project structure

```text
backend/
  config/          Environment, email, and Cloudinary configuration
  controllers/     Authentication, DPF, dashboard, document, and tutorial handlers
  drizzle/         PostgreSQL migrations
  middleware/      Authentication, authorization, upload, and request middleware
  routes/          API route definitions
  services/        Cloudinary integration
  src/db/          Drizzle database schema
  templates/       Email templates
  utils/           Validation, tokens, OTP, cookies, and email helpers
  server.ts        Express application entry point
frontend/
  public/          Static public assets
  src/components/  Sign-in, registration, recovery, and application pages
  src/components/dashboards/  Member and admin dashboard views
  src/services/    API service functions
  src/lib/          Axios client
  src/utils/        Frontend form and points helpers
```

## Prerequisites

- Node.js and npm. **TODO:** The repository does not pin a Node.js version in either package manifest.
- A PostgreSQL database.
- A Brevo SMTP account for sending OTP email.
- A Cloudinary account for document uploads.
- An administrator account to use admin-only functionality. **TODO:** No admin seed/provisioning script is present.

## Local setup

1. Install dependencies in each app:

   ```sh
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. Create `backend/.env` and set the backend variables listed below. Use a PostgreSQL connection string for `DATABASE_URL`; configure SMTP and Cloudinary credentials if using email verification or document uploads.

3. Apply the checked-in Drizzle migrations:

   ```sh
   cd backend
   npm run migrate
   ```

4. Start the backend and frontend in separate terminals:

   ```sh
   cd backend
   npm run dev
   ```

   ```sh
   cd frontend
   npm run dev
   ```

   The frontend development API client targets `http://localhost:4444/api`; set `PORT=4444` for the backend in local development.

## Environment variables

Use placeholders in local environment files and deployment settings; never commit secrets. The backend reads these through `backend/config/env.ts`, `backend/src/index.ts`, `backend/drizzle.config.ts`, and `backend/utils/cookies.ts`; the frontend reads `VITE_BACKEND_URL`.

| Variable | Description |
| --- | --- |
| `PORT` | Port for the Express server. Use `4444` locally to match the frontend's development API URL. |
| `DATABASE_URL` | PostgreSQL connection URL used by Drizzle. |
| `SMTP_LOGIN` | SMTP login for the configured Brevo relay. |
| `SMTP_PASSWORD` | SMTP password for the configured Brevo relay. |
| `USER_EMAIL` | Sender email address used for OTP messages. |
| `NODE_ENV` | Controls production cookie settings; use `development` locally and `production` when deployed. |
| `ACCESS_TOKEN_SECRET` | Secret used to sign and verify access tokens. |
| `REFRESH_TOKEN_SECRET` | Secret used to sign and verify refresh tokens. |
| `CLIENT_URL` | Loaded into backend configuration, but not otherwise referenced in the current backend source. **TODO:** Confirm whether it is still needed. |
| `CLOUDINARY_URL` | Loaded into backend configuration for the Cloudinary integration. **TODO:** Confirm credential wiring; `cloudinary.config()` currently only sets `secure: true`. |
| `VITE_BACKEND_URL` | Production API base URL used by the frontend. Include the `/api` prefix, for example `https://<backend-host>/api`. |

Example placeholders (replace every `<...>` value):

```dotenv
# backend/.env
PORT=4444
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<database>
SMTP_LOGIN=<smtp-login>
SMTP_PASSWORD=<smtp-password>
USER_EMAIL=<sender-email>
NODE_ENV=development
ACCESS_TOKEN_SECRET=<access-token-secret>
REFRESH_TOKEN_SECRET=<refresh-token-secret>
CLIENT_URL=http://localhost:5173
CLOUDINARY_URL=<cloudinary-connection-url>
```

```dotenv
# frontend/.env.local (needed for production builds; dev uses localhost:4444/api)
VITE_BACKEND_URL=https://<backend-host>/api
```

## Available scripts

Run scripts from their respective folder.

**Frontend** (`frontend/package.json`):

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Build the frontend for production. |
| `npm run lint` | Run ESLint. |
| `npm run preview` | Preview the production build locally. |

**Backend** (`backend/package.json`):

| Script | Purpose |
| --- | --- |
| `npm run dev` | Run the server with `tsx --watch`. |
| `npm run build` | Compile TypeScript to `dist/`. |
| `npm start` | Start the compiled server. |
| `npm run typecheck` | Type-check without emitting files. |
| `npm run generate` | Generate Drizzle migrations from the schema. |
| `npm run migrate` | Apply Drizzle migrations. |

## API overview

All endpoints are mounted under `/api`. Protected routes require authentication; admin-only endpoints additionally require an admin role.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signUp` | Register an account and send a verification OTP. |
| `POST` | `/api/auth/otpVerification` | Verify a registration OTP. |
| `POST` | `/api/auth/signIn` | Sign in. |
| `POST` | `/api/auth/resendOtp` | Resend an OTP. |
| `POST` | `/api/auth/forgetPassword1` | Start password recovery. |
| `POST` | `/api/auth/forgetPassword2` | Verify the password-recovery OTP. |
| `POST` | `/api/auth/resetPassword` | Set a replacement password. |
| `POST` | `/api/auth/refreshToken` | Refresh the session. |
| `POST` | `/api/auth/signOut` | Sign out (authenticated). |
| `GET` | `/api/dpf/analytics` | Fetch the authenticated member's DPF analytics. |
| `GET` | `/api/dpf/fetchLeaderboard` | Fetch the leaderboard. |
| `GET` | `/api/dpf/admin/analytics` | Fetch admin analytics (admin-only). |
| `GET` | `/api/dpf/today` | Check whether today's DPF is submitted. |
| `POST` | `/api/dpf/reg` | Submit a DPF. |
| `GET` | `/api/dashboard/member/fetchUserData` | Fetch member dashboard data. |
| `GET` | `/api/document/materials` | List study materials. |
| `DELETE` | `/api/document/materials/:id` | Delete a study material. |
| `POST` | `/api/document/uploadFile` | Upload a study material (`file` multipart field). |
| `GET` | `/api/tutorials/fetchTutorial` | List tutorials. |
| `POST` | `/api/tutorials/createTutorial` | Create a tutorial (admin-only). |
| `PATCH` | `/api/tutorials/updateTutorial/:id` | Update a tutorial (admin-only). |
| `DELETE` | `/api/tutorials/deleteTutorial/:id` | Delete a tutorial (admin-only). |

## Deployment

- **Frontend — Vercel:** Set the project root to `frontend`, build with `npm run build`, and use `dist` as the output directory. `frontend/vercel.json` rewrites paths to `index.html` for client-side routing. Set `VITE_BACKEND_URL` to the backend API base URL, including `/api`.
- **Backend — Render:** Set the service root to `backend`, build with `npm run build`, and start with `npm start`. Configure the backend environment variables in Render. The server CORS allowlist currently includes `http://localhost:5173` and `https://locked-in-circle.vercel.app`; update the backend source if the deployed frontend uses another origin.
