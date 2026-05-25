# Deploy ClinicX AI on Hugging Face Spaces

ClinicX AI has **two parts**: Express backend + Next.js frontend, and needs **MongoDB** (use MongoDB Atlas free tier).

You will create:
1. **MongoDB Atlas** (database online)
2. **Hugging Face Space #1** — Backend API (Docker)
3. **Hugging Face Space #2** — Frontend (Docker)

---

## Part 1 — MongoDB Atlas (free)

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster (M0)
3. **Database Access** → add user + password
4. **Network Access** → Add IP: `0.0.0.0/0` (allow from anywhere — required for Hugging Face)
5. **Connect** → Drivers → copy connection string:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/clinicx?retryWrites=true&w=majority
   ```

6. Run seed **once** from your PC (pointing to Atlas URI):
   ```powershell
   cd backend
   # Edit .env: MONGO_URI=your Atlas URI
   npm run seed
   ```

---

## Part 2 — Prepare Firebase (for login)

Same as local setup — add test phones in Firebase Console.  
Set these secrets in Hugging Face (backend + frontend spaces).

---

## Part 3 — Push project to Hugging Face

### A. Create a Hugging Face account

1. [https://huggingface.co/join](https://huggingface.co/join)
2. Create an **Access Token**: Settings → Access Tokens → New token (Write)

### B. Install Git LFS (if not installed)

```powershell
git lfs install
```

### C. Upload via Git (recommended)

**Option 1 — Two repos (backend + frontend)**

#### Backend Space

1. On Hugging Face: **New Space** → Name: `clinicx-backend` → **Docker** → Create
2. Clone the empty space:
   ```powershell
   git clone https://huggingface.co/spaces/YOUR_USERNAME/clinicx-backend
   cd clinicx-backend
   ```
3. Copy these from your project `clinicx-ai/backend/`:
   - All `src/`
   - `package.json`, `package-lock.json`, `tsconfig.json`
   - Create `Dockerfile` (see below)
4. Commit and push:
   ```powershell
   git add .
   git commit -m "ClinicX backend"
   git push
   ```
5. In Space **Settings → Variables and secrets**, add:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY` (paste with real newlines or `\n`)
   - `FRONTEND_URL` = your frontend Space URL (add after frontend is live)
   - `PORT` = `7860`

#### Frontend Space

1. **New Space** → `clinicx-frontend` → **Docker**
2. Clone and copy `clinicx-ai/frontend/` files
3. Set secret/env in Space:
   - `NEXT_PUBLIC_API_URL` = `https://YOUR_USERNAME-clinicx-backend.hf.space/api`
4. Push → wait for build

**Option 2 — One folder on HF (monorepo)**

1. Create Space `clinicx-ai` as **Docker**
2. Push entire `clinicx-ai` folder from `c:\D\project\clinicx-ai`
3. Use root `Dockerfile` that runs both (advanced — see optional section)

---

## Dockerfile — Backend Space

Create `Dockerfile` in backend Space root:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 7860
ENV PORT=7860
CMD ["npm", "start"]
```

Create `README.md` in the Space (required by HF):

```yaml
---
title: ClinicX Backend
sdk: docker
app_port: 7860
---
```

---

## Dockerfile — Frontend Space

Create `Dockerfile` in frontend Space root:

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 7860
ENV PORT=7860
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
```

Add to `frontend/next.config.ts`:

```ts
const nextConfig = {
  output: "standalone",
  // ...existing config
};
```

Rebuild locally after adding `output: "standalone"`.

---

## Part 4 — Connect frontend to backend

1. Backend Space URL example:
   `https://YOUR_USERNAME-clinicx-backend.hf.space`
2. API base:
   `https://YOUR_USERNAME-clinicx-backend.hf.space/api`
3. Set `NEXT_PUBLIC_API_URL` in frontend Space secrets
4. Set `FRONTEND_URL` in backend secrets to frontend Space URL
5. **Rebuild** both spaces after changing env vars

---

## Part 5 — Login on production

1. Firebase Console → add test phone numbers
2. Open frontend Space URL
3. Login with seeded mobile + Firebase test OTP

---

## Quick checklist

| Step | Done |
|------|------|
| MongoDB Atlas cluster + `MONGO_URI` | ☐ |
| `npm run seed` against Atlas | ☐ |
| Firebase web + admin credentials | ☐ |
| Backend HF Space + secrets | ☐ |
| Frontend HF Space + `NEXT_PUBLIC_API_URL` | ☐ |
| CORS `FRONTEND_URL` on backend | ☐ |

---

## Folder to upload from your PC

```
c:\D\project\clinicx-ai\
├── backend\     → HF Space: clinicx-backend
├── frontend\    → HF Space: clinicx-frontend
└── DEPLOY_HUGGINGFACE.md
```

Do **not** upload `node_modules` or `.next` — HF builds them on the server.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails on HF | Check build logs in Space → Logs |
| API 404 | Confirm `app_port: 7860` in README frontmatter |
| Login fails | Check Firebase secrets and test phone numbers |
| CORS error | Set `FRONTEND_URL` on backend to exact frontend URL |
| Empty charts | Run `npm run seed` on Atlas database |

---

## Alternative (easier frontend)

Deploy **frontend on Vercel** (free) and **backend only on Hugging Face**:

- Vercel: import `frontend` folder from GitHub
- HF: backend Docker Space only
- Set env vars on each platform

This is often faster than Docker Next.js on HF.
