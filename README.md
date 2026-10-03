# Pursue

**Pursue** is a full-stack platform for students to build and showcase their CV/portfolio, and for professors to discover and reach out to promising candidates — and vice versa. It also surfaces relevant scholarship opportunities.

---

## ✨ Features

- 🎓 **Student profiles** — structured CV builder (education, experience, projects, skills, publications)
- 📂 **Portfolio** — upload and display work samples, links, and media
- 🔍 **Professor outreach** — professors can search and message students; students can initiate outreach
- 💌 **Messaging** — real-time chat between students and professors
- 🏆 **Scholarships** — curated scholarship listings relevant to the student's profile
- 🔐 **Auth** — JWT-based authentication with refresh tokens and email verification

---

## 🛠 Tech Stack

| Layer      | Technology |
|------------|------------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Zustand |
| **Backend**  | NestJS, TypeScript, Prisma ORM, PostgreSQL |
| **Auth**     | JWT (access + refresh tokens), bcrypt |
| **Uploads**  | Cloudinary |
| **Email**    | Nodemailer (SMTP) |
| **Real-time**| Socket.IO |
| **Package manager** | pnpm |

---

## 🚀 Running Locally

### Prerequisites

- Node.js ≥ 18
- pnpm (`npm install -g pnpm`)
- PostgreSQL database (local or hosted — e.g. [Neon](https://neon.tech), [Supabase](https://supabase.com))
- Cloudinary account (for file/image uploads)

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/pursue.git
cd pursue
```

### 2. Set up environment variables

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env and fill in your values
```

**Frontend:**
```bash
cd frontend
cp .env.example .env.local
# Edit .env.local and fill in your values
```

See the tables below for what each variable means.

### 3. Install dependencies

```bash
# From repo root — or run inside each folder
cd backend && pnpm install
cd ../frontend && pnpm install
```

### 4. Set up the database

```bash
cd backend
pnpm prisma migrate dev   # run migrations
pnpm prisma db seed       # (optional) seed initial data
```

### 5. Start the dev servers

```bash
# Terminal 1 — backend (http://localhost:3001)
cd backend && pnpm start:dev

# Terminal 2 — frontend (http://localhost:3000)
cd frontend && pnpm dev
```

---

## 🔑 Environment Variables

> ⚠️ **Never commit real secrets.** Copy the `.env.example` files and fill in your own values locally.

### Backend (`backend/.env.example`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing access tokens (use a long random string) |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens (different from JWT_SECRET) |
| `MAIL_USER` | SMTP email address for sending verification/notification emails |
| `MAIL_PASS` | SMTP password / app password |
| `APP_URL` | Backend base URL (e.g. `http://localhost:3001`) |
| `FRONTEND_URL` | Frontend base URL (e.g. `http://localhost:3000`) |
| `PORT` | Port the backend listens on (default: `3001`) |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Frontend (`frontend/.env.example`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Full URL to the backend API (e.g. `http://localhost:3001`) |
| `NEXT_PUBLIC_BACKEND_URL` | Backend base URL (same as above or a different host) |
| `NEXT_PUBLIC_SOCKET_URL` | WebSocket server URL for real-time features |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (public — safe to expose) |

---

## 📁 Project Structure

```
pursue/
├── backend/          # NestJS API
│   ├── src/
│   ├── prisma/       # Prisma schema & migrations
│   └── .env.example
├── frontend/         # Next.js App Router
│   ├── app/
│   ├── components/
│   └── .env.example
└── README.md
```

---

## 📄 License

MIT