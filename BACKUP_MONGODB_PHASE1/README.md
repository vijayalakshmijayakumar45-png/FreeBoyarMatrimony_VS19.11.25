# FreeBoyarMatrimony Phase 1 Backup (MongoDB)

This folder contains a snapshot of the working MongoDB-based codebase before migration to PostgreSQL (Phase 2).

## What's included in this backup

### Backend Structure (as of Phase 1)
- **server.js** — Express server connected to MongoDB via Mongoose
- **models/User.js** — Mongoose User schema with photo, gallery, admin fields
- **middleware/auth.js** — JWT verification middleware
- **routes/auth.js** — Signup/login endpoints (stores users in MongoDB)
- **routes/gallery.js** — Image upload/list/delete (stores images as Buffers in MongoDB)
- **routes/admin.js** — Admin verification endpoint
- **scripts/createAdmin.js** — Seed script for admin users
- **package.json** — Dependencies (mongoose, express, bcrypt, sharp, multer, etc.)

### Frontend Structure (as of Phase 1)
- **pages/index.js** — Homepage
- **pages/signup.js** — Signup form with glassmorphism UI
- **pages/login.js** — Login form
- **styles/globals.css** — Glassmorphism & Tailwind styles
- **public/manifest.json** — PWA manifest

## Key MongoDB Configuration
- **Database:** MongoDB Atlas (cluster0.sqj1i.mongodb.net)
- **Connection:** `.env` file with `MONGO_URI`
- **Image Storage:** Stored as Buffers in MongoDB (User.gallery and User.photo)
- **Compression:** Images compressed with Sharp before storage

## Why this backup exists
- Safe rollback point if PostgreSQL migration has issues
- Reference for MongoDB-based features (auth, image upload) that worked
- Documentation of Phase 1 design decisions

## If you need to revert to MongoDB
1. Restore `backend/` folder from this backup
2. Restore `package.json` to reinstall mongoose/mongodb dependencies
3. Update `.env` with your MongoDB Atlas connection string
4. Run `npm install` and restart the server

## Phase 1 Working Features (from MongoDB version)
- ✅ User signup with photo upload
- ✅ User login with JWT
- ✅ Image compression (Sharp)
- ✅ Image gallery CRUD (9 image limit)
- ✅ Admin user creation
- ✅ Password hashing (bcrypt)
- ✅ JWT-protected routes
- ✅ Glassmorphism UI (frontend)
- ✅ PWA manifest

## Phase 2 Improvements (PostgreSQL version)
- Relational database for complex queries
- Proper schema for matrimonial matching
- Interest management (express/accept/decline)
- Detailed profile fields (caste, star/rasi, income, etc.)
- Admin dashboard
- Better performance for large datasets

---

**Created:** November 19, 2025
**Status:** Backup complete. Ready for PostgreSQL migration.
