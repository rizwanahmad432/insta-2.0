# Instagram 2.0 — Backend Engine & Architecture Manual

> Comprehensive documentation for the 12-phase production-grade REST & Real-time WebSocket Backend for Instagram 2.0.

---

## 📋 Table of Contents
1. [System Architecture & Tech Stack](#-system-architecture--tech-stack)
2. [Database Schema & Models](#-database-schema--models)
3. [All 12 Phases Detailed Breakdown](#-all-12-phases-detailed-breakdown)
   - [Phase 1: Foundation & Authentication](#phase-1--foundation--authentication)
   - [Phase 2: User & Profile Management](#phase-2--user--profile-management)
   - [Phase 3: Follow & Relationship Engine](#phase-3--follow--relationship-engine)
   - [Phase 4: Posts & Multi-Image Carousels](#phase-4--posts--multi-image-carousels)
   - [Phase 5: 24h Ephemeral Stories](#phase-5--24h-ephemeral-stories)
   - [Phase 6: Vertical Reels 2.0](#phase-6--vertical-reels-20)
   - [Phase 7: Likes & Nested Comments](#phase-7--likes--nested-comments)
   - [Phase 8: Algorithmic Feeds & Explore](#phase-8--algorithmic-feeds--explore)
   - [Phase 9: Real-time In-App Notifications](#phase-9--real-time-in-app-notifications)
   - [Phase 10: Global Unified Search Engine](#phase-10--global-unified-search-engine)
   - [Phase 11: Real-Time Direct Messaging (WebSockets)](#phase-11--real-time-direct-messaging-websockets)
   - [Phase 12: Admin Dashboard & Content Moderation](#phase-12--admin-dashboard--content-moderation)
4. [Security, Guards & Middleware](#-security-guards--middleware)
5. [Environment Variables Reference](#-environment-variables-reference)
6. [Getting Started & Development Guide](#-getting-started--development-guide)

---

## 🛠 Tech Stack & Architecture

- **Core Framework**: [NestJS 12](https://nestjs.com/) (Modular Architecture)
- **Database & ORM**: PostgreSQL with [Prisma ORM 7](https://www.prisma.io/)
- **Validation**: [Zod](https://zod.dev/) with Custom Global Exception Filter (`ZodFilter`)
- **Authentication**: Passport-JWT, Bcrypt password hashing, Cryptographic SHA-256 + Bcrypt double hashed Refresh Tokens
- **Real-Time Communication**: [Socket.IO](https://socket.io/) via NestJS WebSockets (`IoAdapter`)
- **Media Cloud Storage**: [Cloudinary SDK](https://cloudinary.com/) (Stream-based multi-file upload)
- **Email Delivery**: Nodemailer SMTP

---

## 🗄 Database Schema & Models

```mermaid
erDiagram
    User ||--o{ Post : creates
    User ||--o{ Story : publishes
    User ||--o{ Reel : uploads
    User ||--o{ Comment : writes
    User ||--o{ Like : gives
    User ||--o{ Follow : "follows/followed by"
    User ||--o{ Notification : receives
    User ||--o{ ConversationParticipant : participates
    User ||--o{ Report : "reports/reviews"
    Post ||--o{ PostImage : contains
    Post ||--o{ PostHashtag : tagged
    Post ||--o{ Like : receives
    Post ||--o{ Comment : receives
    Reel ||--o{ Like : receives
    Reel ||--o{ Comment : receives
    Reel ||--o{ ReelView : tracks
    Story ||--o{ StoryView : tracks
    Conversation ||--o{ Message : contains
```

### Models Summary:
- **`User`**: Account credentials, profile details, privacy toggle (`isPrivate`), ban status (`isBanned`), verified badge, and counters.
- **`Follow`**: Relationship pairing with composite key `[followerId, followingId]` and status `ACCEPTED | PENDING`.
- **`Post` & `PostImage`**: Multi-image posts, location geotags, captions, and archived flags.
- **`Hashtag` & `PostHashtag`**: Tag lookup table and many-to-many join relations.
- **`Story` & `StoryView`**: 24h ephemeral media entries with viewer tracking.
- **`Reel` & `ReelView`**: Vertical short-form videos with watch duration telemetry and view counts.
- **`Like`**: Polymorphic likes table supporting both `postId` and `reelId`.
- **`Comment`**: Hierarchical threaded discussions with self-referencing `parentId` for infinite nested replies.
- **`Notification`**: Activity feeds (`LIKE`, `COMMENT`, `FOLLOW`, `FOLLOW_REQUEST`, `MENTION`).
- **`Conversation`, `ConversationParticipant`, `Message`**: Group/1-on-1 socket direct messaging channels.
- **`Report`**: Content moderation reports against users, posts, or reels.

---

## 🚀 All 12 Phases Detailed Breakdown

---

### PHASE 1 — Foundation & Authentication

#### How It Works:
1. **Registration & Email Verification**:
   - User submits `email`, `username`, `password`.
   - Passwords are salted and hashed with `bcrypt` (10 rounds).
   - Generates a crypto-secure 32-byte hexadecimal token with 24-hour expiry.
   - Sends an HTML verification email through Nodemailer.
   - User cannot log in until `isVerified` is `true`.
2. **Dual-Token JWT Strategy**:
   - **Access Token**: 15 minutes validity (`{ sub, email, role }`).
   - **Refresh Token**: 7 days validity. Stored in DB using double hashing (SHA-256 hash + bcrypt) preventing database breach leakage.
3. **Password Recovery**:
   - Generates 1-hour expiry reset token and delivers recovery link.
4. **Global Zod Validation**:
   - `ZodFilter` intercepts any `ZodError` across all routes and formats it into clean HTTP 400 responses with exact field error maps.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new account & trigger email | No |
| `POST` | `/api/auth/verify-email` | Verify email using token | No |
| `POST` | `/api/auth/login` | Authenticate and issue Access & Refresh tokens | No |
| `POST` | `/api/auth/refresh` | Exchange valid refresh token for new access token | No |
| `POST` | `/api/auth/forgot-password` | Request password reset email | No |
| `POST` | `/api/auth/reset-password` | Set new password with reset token | No |
| `POST` | `/api/auth/logout` | Invalidate active refresh token in database | Yes |

---

### PHASE 2 — User & Profile Management

#### How It Works:
1. Users can query their own full profile (`/api/users/me`) or public profiles by `username`.
2. **Avatar Upload**: Handled via `CloudinaryService` buffer streaming into the `avatars/` folder.
3. **Privacy Controls**: Toggling `isPrivate` switches the account between public (immediate follows) and private (requires follow approval).
4. Automatic counter aggregation tracks `followersCount`, `followingCount`, and `postsCount`.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/users/me` | Fetch authenticated user's profile | Yes |
| `PATCH` | `/api/users/me` | Update bio, fullName, website, isPrivate | Yes |
| `POST` | `/api/users/me/avatar` | Upload and replace avatar on Cloudinary | Yes (`multipart/form-data`) |
| `GET` | `/api/users/:username` | Fetch public user profile and relationship summary | Optional |

---

### PHASE 3 — Follow & Relationship Engine

#### How It Works:
1. **Public vs. Private Accounts**:
   - If target user is **Public**: Follow record is created with `status: ACCEPTED`, and both users' follower/following counters are atomically incremented.
   - If target user is **Private**: Follow record is created with `status: PENDING`. Generates a `FOLLOW_REQUEST` notification.
2. **Follow Request Actions**:
   - The private user can accept (`PATCH /api/follow/requests/:followerId/accept`) or reject (`DELETE /api/follow/requests/:followerId/reject`).
3. **Follower Removal**:
   - Creators can unilaterally remove followers without blocking them.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/follow/:targetUserId` | Follow or send follow request | Yes |
| `DELETE` | `/api/follow/:targetUserId` | Unfollow user or cancel pending request | Yes |
| `GET` | `/api/follow/requests` | List incoming pending follow requests | Yes |
| `PATCH` | `/api/follow/requests/:followerId/accept` | Accept follow request | Yes |
| `DELETE` | `/api/follow/requests/:followerId/reject` | Reject follow request | Yes |
| `DELETE` | `/api/follow/followers/:followerId` | Remove a user from your followers | Yes |
| `GET` | `/api/follow/status/:targetUserId` | Check follow status (`FOLLOWING`, `PENDING`, `NONE`) | Yes |
| `GET` | `/api/follow/:userId/followers` | List user's followers (pagination) | Yes |
| `GET` | `/api/follow/:userId/following` | List user's following accounts (pagination) | Yes |

---

### PHASE 4 — Posts & Multi-Image Carousels

#### How It Works:
1. **Multi-Image Upload**: Supports uploading up to 10 images concurrently using Multer memory storage and Cloudinary parallel stream uploads.
2. **Automatic Hashtag Parsing**:
   - Captions are regex scanned for hashtags (`/#([a-zA-Z0-9_]+)/g`).
   - New hashtags are upserted into the `Hashtag` table.
   - Relations are created in `PostHashtag`.
3. **Bookmarks / Saved Posts**:
   - Users can bookmark posts for later viewing (`/api/posts/:postId/save`).
4. **Privacy Enforcement**:
   - Posts from private accounts are only readable if the requesting user is an accepted follower or the author.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/posts` | Create post with 1-10 images and caption | Yes (`multipart/form-data`) |
| `GET` | `/api/posts/:postId` | Get post details, author, images, likes | Optional |
| `PATCH` | `/api/posts/:postId` | Edit caption or location | Yes (Author only) |
| `DELETE` | `/api/posts/:postId` | Delete post and remove images from Cloudinary | Yes (Author only) |
| `POST` | `/api/posts/:postId/save` | Toggle save/bookmark post | Yes |
| `GET` | `/api/posts/saved` | Fetch user's bookmarked posts | Yes |
| `GET` | `/api/posts/user/:userId` | Get user's post grid | Optional (Privacy applied) |
| `GET` | `/api/hashtags/:tag/posts` | Explore posts tagged with specific hashtag | Optional |

---

### PHASE 5 — 24h Ephemeral Stories

#### How It Works:
1. Media uploaded to stories is tagged with an automatic expiration time: `expiresAt = now + 24 hours`.
2. **Viewer Tracking**:
   - When a user views a story, an entry is upserted into `StoryView`.
   - The creator can inspect `/api/stories/:storyId/viewers` to see who watched their story.
3. **Feed Aggregation**:
   - `/api/stories/feed` groups all active stories from followed users by author, mimicking the Instagram story tray.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/stories` | Upload story image/video (expires in 24h) | Yes (`multipart/form-data`) |
| `GET` | `/api/stories/feed` | Get grouped story bubbles from followed users | Yes |
| `GET` | `/api/stories/me` | Get your own active stories | Yes |
| `GET` | `/api/stories/:storyId` | View story (records view telemetry) | Yes |
| `GET` | `/api/stories/:storyId/viewers` | List users who viewed this story | Yes (Author only) |
| `DELETE` | `/api/stories/:storyId` | Delete story before 24h expiry | Yes (Author only) |

---

### PHASE 6 — Vertical Reels 2.0

#### How It Works:
1. Uploads vertical video formats (`video/mp4`, `video/quicktime`) to Cloudinary's video engine.
2. Extracts video duration, dimensions, and generates thumbnail preview URLs.
3. **View Counter**:
   - Calling `POST /api/reels/:reelId/view` records unique views and increments `viewsCount`.
4. Dedicated vertical feed with smooth pagination.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/reels` | Upload new vertical reel with caption & audio tag | Yes (`multipart/form-data`) |
| `GET` | `/api/reels/feed` | Infinite vertical reels feed | Optional |
| `GET` | `/api/reels/user/:userId` | Get user's published reels grid | Optional |
| `GET` | `/api/reels/:reelId` | Get single reel metadata and comments | Optional |
| `POST` | `/api/reels/:reelId/view` | Record view count on reel | Optional |
| `DELETE` | `/api/reels/:reelId` | Delete reel | Yes (Author only) |

---

### PHASE 7 — Likes & Nested Comments

#### How It Works:
1. **Polymorphic Likes Engine**:
   - A single unified `/api/likes` endpoint toggles likes for both `POST` and `REEL` entities.
   - Automatically adjusts target `likesCount` within a Prisma atomic transaction.
   - Triggers a `LIKE` notification to the author.
2. **Infinite Nested Threaded Comments**:
   - Comments support an optional `parentId`.
   - Fetching comments on a post/reel returns root comments with top replies and a reply count.
   - Sub-replies can be fetched on-demand: `/api/comments/:commentId/replies`.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/likes` | Toggle like/unlike (`{ targetType: 'POST'|'REEL', targetId }`) | Yes |
| `GET` | `/api/likes/:targetType/:targetId` | Get users who liked a post or reel | Optional |
| `POST` | `/api/comments` | Post a comment or nested reply (`parentId`) | Yes |
| `GET` | `/api/comments` | Get comments for target (`targetType` & `targetId`) | Optional |
| `GET` | `/api/comments/:commentId/replies` | Get paginated replies to a comment | Optional |
| `PATCH` | `/api/comments/:commentId` | Edit comment content | Yes (Author only) |
| `DELETE` | `/api/comments/:commentId` | Delete comment and cascade child replies | Yes (Author or Post owner) |

---

### PHASE 8 — Algorithmic Feeds & Explore

#### How It Works:
1. **Home Feed (`/api/feed`)**:
   - Retrieves posts from accounts the user follows (`status: ACCEPTED`).
   - Chronological ordering with pagination cursor.
2. **Trending Explore Feed (`/api/feed/explore`)**:
   - High-engagement discovery algorithm:
     $$\text{Score} = (\text{likesCount} \times 2) + (\text{commentsCount} \times 3)$$
   - Filters out posts from private accounts that the viewer doesn't follow.
3. **Suggested Users (`/api/feed/suggested`)**:
   - Discovers popular accounts and users followed by mutual connections.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/feed` | Personalized home feed from followed creators | Yes |
| `GET` | `/api/feed/explore` | Algorithmic trending explore grid | Optional |
| `GET` | `/api/feed/reels` | Algorithmic trending reels stream | Optional |
| `GET` | `/api/feed/suggested` | Suggested creators to follow | Yes |

---

### PHASE 9 — Real-Time In-App Notifications

#### How It Works:
1. Whenever a social event occurs (someone likes your post, comments, follows you, or requests to follow), the `NotificationsService` dispatches an in-app notification entry.
2. Notifications store:
   - `senderId` (actor)
   - `recipientId` (receiver)
   - `type` (`LIKE`, `COMMENT`, `FOLLOW`, `FOLLOW_REQUEST`)
   - `entityId` & `entityType` (post ID, reel ID, etc.)
3. Users can fetch unread counts, list paginated notifications, mark single items as read, or bulk mark all as read.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/notifications` | Get user notifications list | Yes |
| `GET` | `/api/notifications/unread-count` | Get total count of unread notifications | Yes |
| `PATCH` | `/api/notifications/:id/read` | Mark specific notification as read | Yes |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read | Yes |

---

### PHASE 10 — Global Unified Search Engine

#### How It Works:
1. Single consolidated search endpoint: `/api/search/all?q=<query>`.
2. Concurrently searches:
   - **Users**: Matches `username` and `fullName` (case-insensitive `ILIKE`).
   - **Hashtags**: Matches hashtag names and returns post counts.
   - **Posts**: Matches captions and returns preview image thumbnail.
   - **Reels**: Matches video captions.
3. Dedicated endpoints allow deep pagination into specific entity results (e.g. `/api/search/users`).

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/search/all` | Unified search across users, hashtags, posts, reels | Optional |
| `GET` | `/api/search/users` | Search users by name/handle | Optional |
| `GET` | `/api/search/hashtags` | Search hashtags with post counts | Optional |
| `GET` | `/api/search/posts` | Search posts by keyword | Optional |
| `GET` | `/api/search/reels` | Search reels by keyword | Optional |

---

### PHASE 11 — Real-Time Direct Messaging (WebSockets)

#### How It Works:
1. **Hybrid Architecture**:
   - REST API handles conversation creation, list retrieval, and historical message pagination.
   - Socket.IO gateway handles instant bi-directional messaging, typing indicators, and read receipts.
2. **WebSocket Events**:
   - `joinRoom`: Client joins conversation room (`conversation_<id>`).
   - `sendMessage`: Broadcasts payload to room and persists to PostgreSQL.
   - `typing`: Emits animated typing indicators to other participants.
   - `messageRead`: Updates message status to read and notifies sender.

#### Endpoints & WebSocket Events:
| Protocol | Target | Description |
|---|---|---|
| `POST` | `/api/messages/conversations` | Start 1-on-1 or group conversation |
| `GET` | `/api/messages/conversations` | List user's active conversations |
| `GET` | `/api/messages/conversations/:id` | Fetch paginated chat history |
| `POST` | `/api/messages` | Fallback REST send message |
| `WS` | `sendMessage` / `newMessage` | Instant real-time message exchange |
| `WS` | `typing` | User typing indicators |
| `WS` | `messageRead` | Real-time read receipt updates |

---

### PHASE 12 — Admin Dashboard & Content Moderation

#### How It Works:
1. **Role-Based Access Control**: Protected with `@Roles(Role.ADMIN)` and `RolesGuard`.
2. **Platform Analytics**:
   - Total users, active posts, total reels, total views, daily signups, and reported content queue.
3. **User Moderation**:
   - Ban/Unban malicious accounts (`isBanned: true`).
   - Grant verified checkmarks (`isVerifiedBadge: true`).
   - Elevate users to Admin or demote.
4. **Report System**:
   - Normal users report content (`POST /api/reports`).
   - Admins review reports, dismiss them, or delete the violating posts/reels.

#### Endpoints:
| Method | Route | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/reports` | Report a user, post, or reel | Yes (Any user) |
| `GET` | `/api/admin/dashboard` | Platform metrics & key performance indicators | Admin Only |
| `GET` | `/api/admin/analytics` | Growth telemetry & signup graphs | Admin Only |
| `GET` | `/api/admin/users` | Paginated user management table | Admin Only |
| `PATCH` | `/api/admin/users/:id/ban` | Ban or unban user | Admin Only |
| `PATCH` | `/api/admin/users/:id/verify` | Toggle verified creator checkmark | Admin Only |
| `PATCH` | `/api/admin/users/:id/role` | Change user role (`USER` <-> `ADMIN`) | Admin Only |
| `DELETE` | `/api/admin/users/:id` | Permanently delete account and cascade | Admin Only |
| `GET` | `/api/admin/reports` | List pending moderation reports | Admin Only |
| `PATCH` | `/api/admin/reports/:id/review` | Mark report reviewed/resolved | Admin Only |
| `DELETE` | `/api/admin/content/:type/:id` | Force delete flagged post or reel | Admin Only |

---

## 🛡 Security, Guards & Middleware

1. **`JwtAuthGuard`**:
   - Enforces valid Bearer JWT tokens on protected routes.
   - Attaches authenticated user payload to `@GetUser()`.
2. **`RolesGuard`**:
   - Verifies user's role against `@Roles(Role.ADMIN)` metadata.
3. **Banned Account Interceptor**:
   - Prevents banned accounts (`isBanned: true`) from creating content or logging in.
4. **Zod Validation Filter**:
   - Guarantees strongly typed request bodies and eliminates SQL injection or unvalidated inputs.
5. **CORS Configuration**:
   - Enabled in `main.ts` with cross-origin credentials allowed for frontend integration.

---

## ⚙️ Environment Variables Reference

Create a `.env` file in `backend/` with the following variables:

```env
# PostgreSQL Database Connection
DATABASE_URL="postgresql://postgres:password@localhost:5432/insta_clone?schema=public"

# JWT Authentication Secrets
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-jwt-key"

# Email SMTP Delivery (Gmail or custom SMTP)
MAIL_USER="your-email@gmail.com"
MAIL_PASS="your-app-specific-password"

# Application URLs
APP_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:3001"
PORT=3000

# Cloudinary Media Storage
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

---

## 🏃 Getting Started & Development Guide

### 1. Install Dependencies
```bash
cd backend
pnpm install
```

### 2. Run Database Migrations
```bash
pnpm prisma db push
```

### 3. Build & Compile TypeScript
```bash
pnpm run build
```

### 4. Start Development Server
```bash
pnpm run start:dev
```
The server will boot on `http://localhost:3000` with global REST prefix `/api` and Socket.IO gateway on port `3000`.

---

## 🧪 Testing

```bash
# Run unit tests
pnpm run test

# Run end-to-end (e2e) tests
pnpm run test:e2e

# Run test coverage
pnpm run test:cov
```
