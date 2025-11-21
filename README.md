# FreeBoyarMatrimony — PWA for Indian Matrimony

A Progressive Web App (PWA) for the FreeBoyar matrimonial platform. Built with **Next.js** (frontend), **Express** (backend), and **PostgreSQL** (database).

## ⚡ Quick Start

### Prerequisites
- Node.js 16+ (LTS)
- PostgreSQL 15+ ([download](https://www.postgresql.org/download/) or use Docker)
- npm/pnpm

### Setup (5 mins)

```powershell
# 1. Clone and navigate
cd FreeBoyarMatrimony_VS19.11.25

# 2. Backend setup
cd backend
npm install
# Edit .env with PostgreSQL credentials (see PHASE2_POSTGRES_SETUP.md)
npm run dev  # Starts on http://localhost:4000

# 3. Frontend setup (new terminal)
cd frontend
npm install
npm run dev  # Starts on http://localhost:3000
```

Open **http://localhost:3000** → Sign up and explore!

## 📋 Phase 2 Status (PostgreSQL Migration)

✅ **COMPLETE** — Backend fully migrated to PostgreSQL + Sequelize ORM  
📖 See `backend/PHASE2_POSTGRES_SETUP.md` for detailed setup guide, API docs, and troubleshooting.

### What's New in Phase 2
- **Database:** PostgreSQL 15 (replaces MongoDB)
- **ORM:** Sequelize 6 (replaces Mongoose)
- **Auth:** JWT tokens, UUID user IDs
- **Profiles:** Rich matrimonial biodata (caste, income, partner preferences)
- **Gallery:** Up to 9 images per profile with optional watermark
- **Interests:** Express/accept/decline interest system
- **Admin:** User verification endpoints

### New API Endpoints
```
# Auth
POST   /api/auth/signup       - Register with profile + photo
POST   /api/auth/login        - Get JWT token

# Profile
GET    /api/profile           - Fetch own profile
POST   /api/profile           - Create profile with photo
PUT    /api/profile           - Update profile
DELETE /api/profile           - Deactivate profile

# Gallery
POST   /api/gallery/upload    - Upload up to 9 images (watermark optional)
GET    /api/gallery           - List gallery metadata
GET    /api/gallery/:id       - Fetch image
DELETE /api/gallery/:id       - Remove image

# Interests
POST   /api/interests/express - Express interest
GET    /api/interests/received - View incoming interests
GET    /api/interests/sent    - View outgoing interests
PATCH  /api/interests/:id     - Accept/decline
DELETE /api/interests/:id     - Withdraw

# Admin
POST   /api/admin/verify/:id  - Verify user (admin-only)
```

## 🏗️ Architecture

### Frontend (`frontend/`)
- **Framework:** Next.js 16 (Turbopack)
- **UI:** Tailwind CSS + custom glassmorphism cards
- **Pages:** 
  - `pages/index.js` — Homepage
  - `pages/signup.js` — Registration with photo upload
  - `pages/login.js` — Login with JWT storage
  - `pages/dashboard.js` — (coming soon) Profile & interests

### Backend (`backend/`)
- **Server:** Express 4.18
- **Database:** PostgreSQL 15
- **ORM:** Sequelize 6
- **Auth:** JWT (7-day expiry)
- **Image Processing:** Sharp (compression, watermarking)
- **Tables:**
  - `clients` — User accounts
  - `profiles` — Matrimonial biodata
  - `interests` — Interest expressions

## 🗄️ Database Setup

### Option A: PostgreSQL Local
```powershell
# Install from https://www.postgresql.org/download/
# Or on Windows via Chocolatey:
choco install postgresql

# Then configure .env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=freeboyar
```

### Option B: Docker (Recommended)
```powershell
docker run -d --name freeboyar-postgres `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=freeboyar `
  -p 5432:5432 `
  postgres:15

# Update .env (same config above, password=password)
```

Tables are auto-created on first server start via `sequelize.sync()`.

## 🧪 Testing APIs

### Sign Up with Photo
```powershell
curl -X POST http://localhost:4000/api/auth/signup `
  -H "Content-Type: multipart/form-data" `
  -F "email=ram@test.com" `
  -F "password=Test@123" `
  -F "full_name=Ram Kumar" `
  -F "photo=@C:\path\to\photo.jpg"
```

### Login
```powershell
curl -X POST http://localhost:4000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"ram@test.com","password":"Test@123"}'
```

### Create Profile
```powershell
curl -X POST http://localhost:4000/api/profile `
  -H "Authorization: Bearer <token>" `
  -H "Content-Type: multipart/form-data" `
  -F "gender=MALE" `
  -F "height_cm=180" `
  -F "education_level=BTech" `
  -F "occupation=Engineer" `
  -F "annual_income_lacs=20" `
  -F "city=Bangalore"
```

### Upload Gallery (9 images max, optional watermark)
```powershell
curl -X POST http://localhost:4000/api/gallery/upload `
  -H "Authorization: Bearer <token>" `
  -F "images=@photo1.jpg" `
  -F "images=@photo2.jpg" `
  -F "watermark=true"
```

## 📁 Project Structure

```
FreeBoyarMatrimony_VS19.11.25/
├── backend/
│   ├── server.js              (Express app, PostgreSQL init)
│   ├── .env                   (DB credentials, secrets)
│   ├── PHASE2_POSTGRES_SETUP.md (detailed setup & API guide)
│   ├── models/
│   │   ├── Client.js          (Sequelize: users)
│   │   ├── Profile.js         (Sequelize: matrimonial biodata)
│   │   ├── Interest.js        (Sequelize: interest expressions)
│   │   └── index.js           (DB init, associations)
│   ├── routes/
│   │   ├── auth.js            (signup, login)
│   │   ├── profile.js         (CRUD profile)
│   │   ├── gallery.js         (image upload/list/delete)
│   │   ├── interests.js       (express/accept/decline)
│   │   └── admin.js           (verify user)
│   ├── middleware/
│   │   └── auth.js            (JWT verification)
│   └── package.json
├── frontend/
│   ├── pages/
│   │   ├── index.js           (homepage)
│   │   ├── signup.js          (registration)
│   │   ├── login.js           (login)
│   │   └── dashboard.js       (coming soon)
│   ├── styles/
│   │   └── globals.css        (tailwind, glassmorphism)
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── package.json
├── BACKUP_MONGODB_PHASE1/     (Phase 1 backup, MongoDB code)
└── README.md
```

## 🔒 Security Best Practices

- **Never commit secrets** — Use `.env` (ignored via `.gitignore`)
- **Change JWT_SECRET** before production
- **Use strong DB password** (not "password")
- **HTTPS only** — Use nginx or cloud load balancer
- **Rate limiting** — Add `express-rate-limit` middleware
- **CORS whitelist** — Restrict to frontend domain
- **Rotate credentials** if exposed publicly

## ❓ Troubleshooting

### "ECONNREFUSED 127.0.0.1:5432"
PostgreSQL not running.
```powershell
# Docker
docker start freeboyar-postgres

# Or local service
# On Windows: Services → PostgreSQL → Start
```

### "password authentication failed"
Check DB credentials in `.env` match PostgreSQL.
```powershell
# Test connection
psql -U postgres -h localhost -d freeboyar
```

### "database 'freeboyar' does not exist"
Create the database first:
```powershell
createdb -U postgres freeboyar
```

### Images not displaying
Base64 data URLs work in dev; for production, upload to **AWS S3** or **GCP Cloud Storage** and use signed URLs. See `backend/routes/gallery.js` comments.

## 📚 Documentation

- **Phase 1 (MongoDB):** `BACKUP_MONGODB_PHASE1/README.md`
- **Phase 2 (PostgreSQL):** `backend/PHASE2_POSTGRES_SETUP.md`
- **AI Agent Guide:** `.github/copilot-instructions.md`
- **API Examples:** See "Testing APIs" above or API docs in Phase 2 guide

## 🚀 Next Steps (Phase 2 Continued)

- [ ] Dashboard with profile view + edit form
- [ ] Search & filter profiles by location, caste, income range
- [ ] Real-time interest notifications (WebSocket)
- [ ] Admin moderation dashboard
- [ ] Payment integration (Razorpay/Stripe for membership plans)
- [ ] OTP phone verification (Twilio)
- [ ] Cloud storage (S3/GCS) with signed URLs
- [ ] Deployment (Heroku, AWS, DigitalOcean)

## 📞 Support

Refer to:
1. **API errors?** → `backend/PHASE2_POSTGRES_SETUP.md` (Troubleshooting section)
2. **Frontend issues?** → Check browser console (http://localhost:3000)
3. **Database issues?** → Check PostgreSQL logs or test with psql
4. **AI/Copilot help?** → See `.github/copilot-instructions.md`

## 📄 License

Open source. See LICENSE file (if present).

---

**Status:** Phase 2 complete (PostgreSQL migration) ✅  
**Next:** Dashboard frontend + search endpoints  
**Last Updated:** Jan 2025

