# 📚 FreeBoyarMatrimony Documentation Index

## 🚀 Start Here

**New to Phase 2?** → **[`ACTION_ITEMS.md`](ACTION_ITEMS.md)** (2 min read)
- Summary of what was done
- 3-step quick start
- Common issues & fixes

**Ready to set up?** → **[`GETTING_STARTED.md`](GETTING_STARTED.md)** (5 min read)
- Step-by-step setup (PostgreSQL, backend, frontend)
- Test instructions
- Docker options
- Troubleshooting

## 📖 Main Documentation

### For Setup & Deployment
- **[`PHASE2_POSTGRES_SETUP.md`](backend/PHASE2_POSTGRES_SETUP.md)** (20 min read)
  - Detailed PostgreSQL setup (local + Docker)
  - Complete API documentation with examples
  - Database schema reference
  - Comprehensive troubleshooting
  - Security checklist
  - Deployment tips

### For Understanding Changes
- **[`PHASE2_MIGRATION_SUMMARY.md`](PHASE2_MIGRATION_SUMMARY.md)** (10 min read)
  - What changed from Phase 1 (MongoDB → PostgreSQL)
  - New API endpoints
  - Dependencies added/removed
  - Code flow examples
  - Next steps & roadmap

### For Code Reference
- **[`README.md`](README.md)** (5 min read)
  - Project overview
  - Architecture diagram
  - Quick start commands
  - API endpoints list

### For Verification
- **[`VERIFICATION_CHECKLIST.md`](VERIFICATION_CHECKLIST.md)** (10 min read)
  - Verify all files are updated
  - Code quality checks
  - Database schema verification
  - Testing procedures
  - Deployment readiness

## 🔄 Phase 1 Reference (MongoDB Backup)

- **[`BACKUP_MONGODB_PHASE1/README.md`](BACKUP_MONGODB_PHASE1/README.md)**
  - Phase 1 working features
  - MongoDB schema
  - How to rollback if needed
  - Original Mongoose models reference

## 💡 For Developers

### Quick References
- **Backend Routes:**
  - `backend/routes/auth.js` — Signup/login
  - `backend/routes/profile.js` — Profile CRUD
  - `backend/routes/gallery.js` — Image management
  - `backend/routes/interests.js` — Interest system
  - `backend/routes/admin.js` — Admin operations

- **Database Models:**
  - `backend/models/Client.js` — User accounts
  - `backend/models/Profile.js` — Matrimonial biodata
  - `backend/models/Interest.js` — Interest expressions
  - `backend/models/index.js` — DB initialization

- **Middleware:**
  - `backend/middleware/auth.js` — JWT verification

- **Frontend Pages:**
  - `frontend/pages/index.js` — Homepage
  - `frontend/pages/signup.js` — Registration
  - `frontend/pages/login.js` — Authentication
  - `frontend/pages/dashboard.js` — (Coming next)

### Configuration
- `backend/.env` — PostgreSQL & JWT config (example: use DB_HOST=localhost)
- `backend/package.json` — Dependencies & scripts
- `frontend/next.config.js` — Next.js config
- `frontend/tailwind.config.js` — Tailwind setup

### Styles
- `frontend/styles/globals.css` — Tailwind directives + glassmorphism

## 🗺️ API Quick Reference

All endpoints documented in `PHASE2_POSTGRES_SETUP.md` with curl examples.

### Authentication
```
POST /api/auth/signup       — Register user
POST /api/auth/login        — Get JWT token
```

### Profile
```
GET  /api/profile           — Get own profile
POST /api/profile           — Create/update profile
PUT  /api/profile           — Update fields
DELETE /api/profile         — Deactivate profile
```

### Gallery
```
POST /api/gallery/upload    — Upload images (9 max)
GET  /api/gallery           — List images
GET  /api/gallery/:id       — Get image
DELETE /api/gallery/:id     — Delete image
```

### Interests
```
POST /api/interests/express — Express interest
GET  /api/interests/received — View incoming
GET  /api/interests/sent     — View outgoing
PATCH /api/interests/:id    — Accept/decline
DELETE /api/interests/:id   — Withdraw
```

### Admin
```
POST /api/admin/verify/:id  — Verify user
```

## 📊 Database Schema

Three tables (auto-created by Sequelize):

### clients
User accounts with UUID primary key
- `user_id` (UUID, PK)
- `email`, `phone_number` (unique)
- `password_hash`, `is_verified`
- `membership_plan` (FREE/GOLD/PLATINUM)

### profiles
Matrimonial biodata (one per user)
- `profile_id` (UUID, PK)
- `user_id` (UUID, FK)
- Matrimonial fields: gender, caste, height, education, income, city, etc.
- `partner_prefs` (JSON), `gallery_photos` (JSON array)

### interests
Interest expressions (sender expresses to receiver)
- `interest_id` (UUID, PK)
- `sender_id`, `receiver_id` (UUID, FK)
- `status` (PENDING/ACCEPTED/DECLINED)
- `sent_at`, `responded_at` (timestamps)

Full schema: see `PHASE2_POSTGRES_SETUP.md`

## 🔧 Common Commands

### Backend
```powershell
cd backend
npm install                 # Install dependencies
npm run dev                 # Start with auto-reload (nodemon)
npm start                   # Start production
```

### Frontend
```powershell
cd frontend
npm install                 # Install dependencies
npm run dev                 # Start with Turbopack
npm run build               # Build for production
```

### Database (psql)
```powershell
psql -U postgres -h localhost -d freeboyar
\dt                         # List tables
\d clients                  # Describe table
SELECT * FROM clients LIMIT 5; # Query
\q                          # Quit
```

### Docker
```powershell
docker run -d --name freeboyar-postgres `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=freeboyar `
  -p 5432:5432 `
  postgres:15

docker ps                   # List containers
docker start freeboyar-postgres    # Start
docker stop freeboyar-postgres     # Stop
docker logs freeboyar-postgres     # Logs
```

## 🎯 Next Steps

1. **Setup (5 min)** → Follow `GETTING_STARTED.md`
2. **Test (5 min)** → Run signup/login/profile endpoints
3. **Verify (5 min)** → Check `VERIFICATION_CHECKLIST.md`
4. **Build (ongoing)** → Create dashboard + search features

## ❓ Troubleshooting

**Issue:** "ECONNREFUSED 127.0.0.1:5432"
→ PostgreSQL not running. Start Docker or local PostgreSQL.

**Issue:** Backend won't start
→ Check `.env` config, ensure PostgreSQL is running.

**Issue:** "Cannot POST /api/auth/signup"
→ Frontend can't reach backend. Check backend is on 4000, frontend on 3000.

**Issue:** Images not displaying
→ Normal in dev (base64 URLs). Production uses S3/GCS.

**Issue:** Token invalid/expired
→ Re-login to get fresh token (7-day expiry).

**For more help:** See `PHASE2_POSTGRES_SETUP.md` (Troubleshooting section)

## 📞 Support

- **Quick setup help:** `GETTING_STARTED.md`
- **Full technical details:** `PHASE2_POSTGRES_SETUP.md`
- **Verify everything works:** `VERIFICATION_CHECKLIST.md`
- **Understand changes:** `PHASE2_MIGRATION_SUMMARY.md`
- **AI agent guidance:** `.github/copilot-instructions.md`

## 📋 File Structure

```
FreeBoyarMatrimony_VS19.11.25/
├── ACTION_ITEMS.md                  ← START HERE
├── GETTING_STARTED.md              ← SETUP GUIDE
├── PHASE2_MIGRATION_SUMMARY.md      ← WHAT CHANGED
├── PHASE2_POSTGRES_SETUP.md         ← FULL DETAILS (in backend/)
├── VERIFICATION_CHECKLIST.md        ← VERIFY IT WORKS
├── README.md                        ← PROJECT OVERVIEW
├── DOCUMENTATION_INDEX.md           ← THIS FILE
│
├── backend/
│   ├── server.js                    ← Express + Sequelize server
│   ├── .env                         ← PostgreSQL config (create from template)
│   ├── package.json                 ← Node dependencies
│   ├── middleware/
│   │   └── auth.js                  ← JWT verification
│   ├── routes/
│   │   ├── auth.js                  ← Signup/login
│   │   ├── profile.js               ← Profile CRUD
│   │   ├── gallery.js               ← Image management
│   │   ├── interests.js             ← Interest system
│   │   └── admin.js                 ← Admin operations
│   ├── models/
│   │   ├── index.js                 ← DB init & associations
│   │   ├── Client.js                ← User model
│   │   ├── Profile.js               ← Profile model
│   │   ├── Interest.js              ← Interest model
│   │   └── User.js                  ← Old MongoDB model (reference)
│   └── scripts/
│       ├── createAdmin.js           ← Create admin user
│       └── testMongo.js             ← Connection test
│
├── frontend/
│   ├── package.json                 ← React dependencies
│   ├── next.config.js               ← Next.js config
│   ├── tailwind.config.js           ← Tailwind config
│   ├── postcss.config.js            ← PostCSS config
│   ├── pages/
│   │   ├── _app.js                  ← Next.js wrapper
│   │   ├── index.js                 ← Homepage
│   │   ├── signup.js                ← Registration page
│   │   ├── login.js                 ← Login page
│   │   └── dashboard.js             ← (Coming next)
│   ├── styles/
│   │   └── globals.css              ← Global styles + glassmorphism
│   └── public/
│       └── manifest.json            ← PWA metadata
│
├── BACKUP_MONGODB_PHASE1/
│   └── README.md                    ← Phase 1 MongoDB backup info
│
└── .github/
    └── copilot-instructions.md      ← AI agent guidance
```

## 🏁 Status

- **Phase 1 (MongoDB):** ✅ Complete (backed up)
- **Phase 2 (PostgreSQL):** ✅ Complete & ready to run
- **Phase 2 Part 2 (Dashboard):** ⏳ Next

---

## 🎉 Quick Start (TL;DR)

```powershell
# 1. Start PostgreSQL
docker run -d --name freeboyar-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=freeboyar -p 5432:5432 postgres:15

# 2. Backend (.env first with DB_HOST=localhost, DB_USER=postgres, DB_PASSWORD=password)
cd backend; npm install; npm run dev

# 3. Frontend (new terminal)
cd frontend; npm install; npm run dev

# 4. Open & test
Start-Process "http://localhost:3000"
```

Full setup: See `GETTING_STARTED.md`

---

**Last Updated:** January 2025  
**Status:** Phase 2 Complete ✅  
**Next:** Dashboard + Search (Phase 2 Part 2)
