# ClinicX AI

A modern **Clinic / Hospital Management System** built with Next.js 15, Express.js, TypeScript, and MongoDB.

## Features

- **Firebase Phone OTP Authentication** (real SMS via Firebase)
- **JWT + Role-Based Access Control**
- **4 User Roles**: Super Admin, Clinic Admin, Doctor, Receptionist
- **Appointment System** with token generation and queue management
- **Analytics Dashboard** with Recharts
- **File Uploads** (doctor certificates, prescriptions)
- **Dark / Light Mode**
- **Modern Emerald/Teal SaaS UI**

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | Next.js 15, TypeScript, TailwindCSS, ShadCN-style UI, Zustand, Axios, Recharts, Framer Motion |
| Backend  | Node.js, Express.js, TypeScript, Mongoose       |
| Database | MongoDB (local)                                 |

---

## Prerequisites

1. **Node.js** 18+ ([https://nodejs.org](https://nodejs.org))
2. **MongoDB** running locally ([https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community))

---

## MongoDB Setup

1. Install MongoDB Community Edition
2. Start MongoDB service:

```bash
# Windows (if installed as service)
net start MongoDB

# Or run manually
mongod
```

3. Default connection: `mongodb://127.0.0.1:27017/clinicx`

---

## Installation

### 1. Clone / Open project

```bash
cd clinicx-ai
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env   # if .env doesn't exist
npm run seed           # Seed demo data
npm run dev            # Starts on http://localhost:5000
```

### 3. Frontend setup (new terminal)

```bash
cd frontend
npm install
cp .env.local.example .env.local   # if needed
npm run dev            # Starts on http://localhost:3000
```

---

## Firebase Setup (Required for Login)

1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Enable **Authentication** → **Sign-in method** → **Phone**
3. Add **Web app** → copy config to `frontend/.env.local`
4. **Project Settings** → **Service accounts** → Generate key → add to `backend/.env`
5. **Free local dev (no billing):** **Authentication** → **Phone** → **Phone numbers for testing**
   - Add `+91 8919557880` with verification code `123456`
   - Add `+91 9999999999` with code `123456` (Super Admin after seed)
   - Test numbers work on the **Spark (free)** plan — no SMS charges
6. **Real SMS** to any phone requires upgrading to the **Blaze** plan (`auth/billing-not-enabled` otherwise)

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/clinicx
JWT_SECRET=clinicx-ai-dev-secret-key-2024
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

---

## Login Flow (Firebase OTP)

1. Run `npm run seed` in backend
2. Add test phone `+91 9999999999` in Firebase Console (or use real SMS)
3. Open http://localhost:3000/login
4. Enter mobile → **Firebase sends OTP**
5. Enter OTP → backend verifies Firebase token → JWT session

| Role           | Test Mobile  |
|----------------|--------------|
| Super Admin    | 9999999999   |

---

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/firebase` | Exchange Firebase idToken for JWT |
| GET | `/api/auth/profile` | Get profile |
| GET | `/api/clinics` | List clinics (Super Admin) |
| PATCH | `/api/clinics/:id/status` | Approve/Hold/Reject clinic |
| GET | `/api/doctors` | List doctors |
| POST | `/api/doctors` | Add doctor (multipart) |
| GET | `/api/patients` | List patients |
| POST | `/api/patients` | Register patient |
| GET | `/api/appointments/today` | Today's appointments |
| GET | `/api/appointments/queue` | Token queue |
| POST | `/api/appointments` | Create appointment |
| PATCH | `/api/appointments/:id/status` | Update status |
| POST | `/api/prescriptions` | Create prescription |
| GET | `/api/analytics/super-admin` | Platform analytics |
| GET | `/api/analytics/clinic` | Clinic analytics |

---

## Project Structure

```
clinicx-ai/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, upload, validation
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helpers, seed
│   │   └── validators/     # Zod schemas
│   ├── uploads/            # Local file storage
│   └── tests/              # API tests
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js App Router pages
│   │   ├── components/     # UI & layout components
│   │   ├── services/       # API client
│   │   ├── store/          # Zustand state
│   │   └── lib/            # Utilities
│   └── public/
└── README.md
```

---

## Running Tests

```bash
cd backend
npm test
```

Tests require MongoDB running. Uses `clinicx_test` database.

---

## Appointment Statuses

- `in_queue` - Waiting
- `in_progress` - With doctor
- `completed` - Done
- `cancelled` - Cancelled

---

## File Uploads

Files are stored in `backend/uploads/`:
- `certificates/` - Doctor certificates
- `prescriptions/` - Prescription attachments

Access via: `http://localhost:5000/uploads/...`

---

## Production Build

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm start
```

---

## Low RAM / Out of Memory (Windows)

If you see `Array buffer allocation failed` or `Fatal JavaScript out of memory`:

1. **Close** Chrome, Cursor extra windows, and other heavy apps (you need ~3GB free RAM).
2. **Do not** use `--max-old-space-size=4096` on 8GB PCs — it makes crashes worse.
3. **Best option** — production mode (uses much less RAM than `npm run dev`):

```bash
cd frontend
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run start:prod
```

4. **Dev mode (lighter)** — Turbopack + 1.5GB limit:

```bash
cd frontend
npm run dev
```

5. If dev still fails, use `npm run start:prod` only (build once, then `npm start` for daily use).

---

## License

MIT
