# Deploy ClinicX AI using GitHub (step by step)

GitHub stores your code online. To **run** the app on the internet you connect GitHub to hosting services:

| Part | Host (free tier) | Folder |
|------|------------------|--------|
| Code | **GitHub** | whole project |
| Database | **MongoDB Atlas** | cloud |
| Backend API | **Render** or **Railway** | `backend/` |
| Frontend | **Vercel** | `frontend/` |

---

## STEP 1 — Install Git (if needed)

1. Download: [https://git-scm.com/download/win](https://git-scm.com/download/win)
2. Install with default options
3. Open **PowerShell** and check:

```powershell
git --version
```

---

## STEP 2 — Create GitHub account & repository

1. Go to [https://github.com](https://github.com) → Sign up / Log in
2. Click **+** (top right) → **New repository**
3. Settings:
   - **Repository name:** `clinicx-ai`
   - **Description:** Clinic Management System
   - **Public** or Private (your choice)
   - **Do NOT** check "Add README" (you already have code)
4. Click **Create repository**
5. Copy the repo URL, e.g.:
   ```
   https://github.com/YOUR_USERNAME/clinicx-ai.git
   ```

---

## STEP 3 — Push your project to GitHub

Open PowerShell:

```powershell
cd c:\D\project\clinicx-ai
```

Initialize Git and push:

```powershell
git init
git add .
git status
git commit -m "Initial commit: ClinicX AI full stack app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/clinicx-ai.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

### If Git asks for login

- Use **GitHub Personal Access Token** as password (not your GitHub password)
- Create token: GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token** → check `repo` → Generate → copy token

### If push is rejected (large files)

```powershell
git rm -r --cached node_modules frontend/node_modules backend/node_modules 2>$null
git add .
git commit -m "Remove node_modules from tracking"
git push -u origin main
```

`node_modules` should stay in `.gitignore` and not be uploaded.

---

## STEP 4 — MongoDB Atlas (database online)

1. [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → free account
2. Create **M0 free cluster**
3. **Database Access** → user + password
4. **Network Access** → **Add IP** → `0.0.0.0/0` (allow cloud hosts)
5. **Connect** → copy connection string:
   ```
   mongodb+srv://USER:PASS@cluster.xxxxx.mongodb.net/clinicx?retryWrites=true&w=majority
   ```

Seed database **once** from your PC:

```powershell
cd c:\D\project\clinicx-ai\backend
# Create .env with MONGO_URI=your Atlas URI
npm install
npm run seed
```

---

## STEP 5 — Deploy BACKEND from GitHub (Render)

1. Go to [https://render.com](https://render.com) → Sign up → **Sign in with GitHub**
2. **Dashboard** → **New +** → **Web Service**
3. **Connect** repository `clinicx-ai`
4. Settings:

| Field | Value |
|-------|--------|
| Name | `clinicx-api` |
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Instance | Free |

5. **Environment Variables** → Add:

```
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-long-secret-key
JWT_EXPIRES_IN=7d
NODE_ENV=production
FRONTEND_URL=https://YOUR-APP.vercel.app
PORT=5000

FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

6. Click **Create Web Service** → wait for deploy
7. Copy your API URL, e.g.:
   ```
   https://clinicx-api.onrender.com
   ```

API base for frontend:
```
https://clinicx-api.onrender.com/api
```

> Free Render may sleep after idle — first request can be slow.

---

## STEP 6 — Deploy FRONTEND from GitHub (Vercel)

1. Go to [https://vercel.com](https://vercel.com) → **Sign up with GitHub**
2. **Add New** → **Project**
3. Import repository `clinicx-ai`
4. Settings:

| Field | Value |
|-------|--------|
| Framework Preset | Next.js |
| Root Directory | `frontend` |

5. **Environment Variables**:

```
NEXT_PUBLIC_API_URL=https://clinicx-api.onrender.com/api
```

(Add all `NEXT_PUBLIC_FIREBASE_*` keys from your Firebase web app)

6. Click **Deploy**
7. Copy frontend URL, e.g.:
   ```
   https://clinicx-ai.vercel.app
   ```

8. Go back to **Render** → backend service → update `FRONTEND_URL` to your Vercel URL → **Redeploy**

---

## STEP 7 — Firebase for login (production)

1. [Firebase Console](https://console.firebase.google.com)
2. **Authentication** → **Phone** → enabled
3. **Phone numbers for testing** (free):
   - `+91 9999999999` → `123456`
   - `+91 8919557880` → `123456`
4. **Project settings** → Web app → copy keys into Vercel env vars

---

## STEP 8 — Test live app

1. Open Vercel URL
2. Login with test mobile + OTP `123456`
3. Check dashboards load data

---

## Updating code later (GitHub workflow)

After you change code locally:

```powershell
cd c:\D\project\clinicx-ai
git add .
git commit -m "Describe your change"
git push
```

- **Vercel** auto-redeploys frontend on push to `main`
- **Render** auto-redeploys backend on push to `main`

---

## Project folder structure on GitHub

```
clinicx-ai/
├── backend/          → Render (Root Directory: backend)
├── frontend/         → Vercel (Root Directory: frontend)
├── README.md
├── DEPLOY_GITHUB.md
└── .gitignore
```

---

## Quick checklist

- [ ] Git installed
- [ ] GitHub repo created
- [ ] Code pushed (`git push`)
- [ ] MongoDB Atlas + `npm run seed`
- [ ] Render backend deployed
- [ ] Vercel frontend deployed
- [ ] `NEXT_PUBLIC_API_URL` points to Render `/api`
- [ ] `FRONTEND_URL` on backend points to Vercel
- [ ] Firebase test phones added

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `git push` failed | Use Personal Access Token, not password |
| Build failed on Vercel | Check build logs; run `npm run build` locally in `frontend` |
| API CORS error | Set `FRONTEND_URL` on Render exactly to Vercel URL |
| Login fails | Firebase env vars on Vercel + test phone in Console |
| Empty data | Run seed with Atlas `MONGO_URI` |

---

## Optional — GitHub only (no deploy)

If you only want code on GitHub (not live website), **STEP 1–3** is enough.
