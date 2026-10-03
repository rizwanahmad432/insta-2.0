<div align="center">

# 📸 Insta 2.0

### A full-stack Instagram clone built with Next.js 16 + NestJS

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-12-red?style=for-the-badge&logo=nestjs)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-teal?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

</div>

---

## 🚀 Features

### 👤 Users & Auth
- JWT-based auth with access & refresh tokens
- Email verification on signup
- Password reset via email (Nodemailer)
- Public & private account support
- Verified badge system
- User search & suggestions

### 📷 Posts
- Upload multiple images per post (Cloudinary)
- Like, comment, save/bookmark posts
- Hashtag support
- Post editing & deletion
- Location tagging

### 🎬 Reels
- Upload & watch short video reels
- Like & comment on reels
- Reels feed (infinite scroll)
- View count tracking

### 📖 Stories
- 24-hour disappearing stories
- Story view tracking
- Story feed from followed users

### 💬 Real-time Messaging
- 1:1 conversations with Socket.IO
- Typing indicators
- Real-time message delivery

### 🔔 Notifications
- Real-time notifications (likes, comments, follows, messages)
- Follow request system for private accounts

### 🔍 Explore
- Explore page with posts & reels grid
- Hashtag pages
- Full-text user & content search

### 🛡️ Admin Panel
- User management (ban/unban)
- Content moderation
- Report review system
- Platform statistics

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| **Next.js 16** (App Router) | React framework & SSR |
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Utility-first styling |
| **shadcn/ui** | Component library |
| **Framer Motion** | Animations |
| **Zustand** | Global state management |
| **TanStack Query** | Server state & caching |
| **React Hook Form + Zod** | Forms & validation |
| **Socket.IO Client** | Real-time communication |
| **Axios** | HTTP client |

### Backend
| Technology | Purpose |
|-----------|---------|
| **NestJS 12** | Node.js framework |
| **TypeScript** | Type safety |
| **Prisma 7** | ORM & database client |
| **PostgreSQL** | Relational database |
| **Socket.IO** | WebSockets / real-time |
| **JWT + Passport** | Authentication |
| **Cloudinary** | Image & video storage |
| **Nodemailer** | Email (verification, reset) |
| **Bcrypt** | Password hashing |
| **Multer** | File upload handling |
| **Swagger** | API documentation |
| **Zod** | Schema validation |

---

## 📁 Project Structure

```
insta-2.0/
├── backend/                    # NestJS API (port 3001)
│   ├── src/
│   │   ├── admin/              # Admin panel APIs
│   │   ├── auth/               # Auth (login, register, JWT)
│   │   ├── cloudinary/         # File upload service
│   │   ├── comments/           # Comment CRUD
│   │   ├── common/             # Guards, decorators, pipes
│   │   ├── feed/               # Home feed logic
│   │   ├── follow/             # Follow/unfollow system
│   │   ├── likes/              # Like system
│   │   ├── messages/           # Chat & conversations
│   │   ├── notifications/      # Notification system
│   │   ├── posts/              # Post CRUD & images
│   │   ├── reels/              # Reel CRUD & streaming
│   │   ├── search/             # Search (users, posts, tags)
│   │   ├── stories/            # Stories system
│   │   ├── users/              # User profiles
│   │   ├── prisma/             # Prisma service
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── prisma/
│   │   ├── schema.prisma       # DB schema
│   │   └── migrations/
│   └── .env.example
│
├── frontend/                   # Next.js App (port 3000)
│   ├── app/
│   │   ├── (auth)/             # Login, register pages
│   │   ├── (main)/             # Protected app pages
│   │   │   ├── page.tsx        # Home feed
│   │   │   ├── explore/        # Explore page
│   │   │   ├── reels/          # Reels feed
│   │   │   ├── messages/       # Chat
│   │   │   ├── notifications/  # Notifications
│   │   │   ├── profile/        # User profiles
│   │   │   ├── search/         # Search
│   │   │   ├── stories/        # Story viewer
│   │   │   └── settings/       # Account settings
│   │   ├── admin/              # Admin dashboard
│   │   └── landing/            # Public landing page
│   ├── components/             # Reusable UI components
│   ├── hooks/                  # Custom React hooks
│   ├── store/                  # Zustand stores
│   ├── lib/                    # Utilities & axios config
│   └── .env.example
│
└── README.md
```

---

## ⚙️ Local Setup

### Prerequisites

- **Node.js** ≥ 18
- **pnpm** → `npm install -g pnpm`
- **PostgreSQL** database ([Neon](https://neon.tech) or [Supabase](https://supabase.com) work great)
- **Cloudinary** account (free tier is fine)
- An SMTP email account (Gmail with App Password recommended)

---

### 1. Clone the repo

```bash
git clone https://github.com/rizwanahmad432/insta-2.0.git
cd insta-2.0
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env    # then fill in your values
pnpm install
pnpm prisma migrate dev --name init
pnpm start:dev          # runs on http://localhost:3001
```

### 3. Setup Frontend

```bash
cd frontend
cp .env.example .env.local    # then fill in your values
pnpm install
pnpm dev                       # runs on http://localhost:3000
```

---

## 🔑 Environment Variables

> ⚠️ **Never commit real secrets.** Use the `.env.example` files as templates.

### Backend — `backend/.env`

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host/db` |
| `JWT_SECRET` | Secret for access tokens (long random string) | — |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (different from above) | — |
| `MAIL_USER` | SMTP sender email address | `yourmail@gmail.com` |
| `MAIL_PASS` | SMTP password / Gmail App Password | — |
| `APP_URL` | Backend base URL | `http://localhost:3001` |
| `FRONTEND_URL` | Frontend base URL (for email links) | `http://localhost:3000` |
| `PORT` | Backend server port | `3001` |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name | — |
| `CLOUDINARY_API_KEY` | Cloudinary API key | — |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | — |

### Frontend — `frontend/.env.local`

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3001` |
| `NEXT_PUBLIC_BACKEND_URL` | Backend base URL | `http://localhost:3001` |
| `NEXT_PUBLIC_SOCKET_URL` | WebSocket server URL | `http://localhost:3001` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (safe to expose) | — |

---

## 📌 API Documentation

Once the backend is running, Swagger docs are available at:

```
http://localhost:3001/api
```

---

## 🗄️ Database Schema (Key Models)

```
User ──< Post ──< PostImage
     ──< Reel
     ──< Story
     ──< Comment
     ──< Like
     ──< Follow
     ──< SavedPost
     ──< Notification
     ──< ConversationParticipant ──< Message
     ──< Report
```

---

## 📜 Scripts

### Backend

| Command | Description |
|---------|-------------|
| `pnpm start:dev` | Start in watch/dev mode |
| `pnpm build` | Build for production |
| `pnpm start:prod` | Start production build |
| `pnpm prisma migrate dev` | Run DB migrations |
| `pnpm prisma studio` | Open Prisma Studio (DB GUI) |
| `pnpm test` | Run unit tests |

### Frontend

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch → `git checkout -b feature/your-feature`
3. Commit your changes → `git commit -m "feat: add your feature"`
4. Push → `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is for educational/portfolio purposes.

---

<div align="center">
Made with ❤️ by <a href="https://github.com/rizwanahmad432">Rizwan Ahmad</a>
</div>