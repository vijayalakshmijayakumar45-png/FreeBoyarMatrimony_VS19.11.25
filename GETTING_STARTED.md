# 🚀 FreeBoyarMatrimony Phase 2 — Getting Started NOW

## ✅ All Changes Complete!

Your backend has been **fully migrated from MongoDB to PostgreSQL + Sequelize**. Here's your step-by-step guide to get it running.

## Step 1: Set Up PostgreSQL (Choose One)

### Option A: Docker (Easiest, Recommended)
```powershell
# Install Docker Desktop from https://www.docker.com/

# Then run this command (once)
docker run -d --name freeboyar-postgres `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=freeboyar `
  -p 5432:5432 `
  postgres:15

# Check if running
docker ps
# Should show: freeboyar-postgres ... Up ...
```

### Option B: PostgreSQL Local Install
1. Download from https://www.postgresql.org/download/
2. Install (use default: port 5432, user postgres, password: [set your own])
3. Create database:
```powershell
createdb -U postgres freeboyar
```

## Step 2: Update Backend Configuration

Edit `backend/.env`:
```env
# PostgreSQL Connection
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=freeboyar

# JWT & Security
JWT_SECRET=dev-secret-key-change-in-production

# Server
PORT=4000

# Admin (optional)
ADMIN_EMAIL=admin@freeboyar.com
```

## Step 3: Install & Run Backend

```powershell
# Navigate to backend
cd backend

# Install dependencies (includes new pg, sequelize, uuid)
npm install

# Start development server
npm run dev
```

**Expected output:**
```
✓ PostgreSQL connected
✓ Models synced
Server listening on 4000
```

If you see this → ✅ **Backend is ready!**

## Step 4: Run Frontend (New Terminal)

```powershell
# In a new PowerShell terminal
cd frontend
npm install
npm run dev
```

**Expected output:**
```
Ready in X.XXXs
- Local:        http://localhost:3000
- Environments: .env.local
```

Open **http://localhost:3000** in your browser.

## Step 5: Test Sign Up

1. Click **"Sign Up"** button
2. Fill in:
   - Email: `ram@test.com`
   - Password: `Test@123`
   - Full Name: `Ram Kumar`
   - Phone: `+919876543210` (optional)
   - Photo: Choose a JPG/PNG file
3. Click **"Create Account"**

**Expected:** Redirects to dashboard (or shows success message)

If you see a 400 error, check backend logs for details.

## Step 6: Test Login

1. Click **"Login"** (or navigate to `/login`)
2. Use same email/password from signup
3. Click **"Sign In"**

**Expected:** Token saved, you're logged in!

## Available API Endpoints

All endpoints require `Authorization: Bearer <token>` header (except auth endpoints).

### Authentication
```
POST /api/auth/signup        — Register
POST /api/auth/login         — Login
```

### Profile
```
GET  /api/profile            — Get your profile
POST /api/profile            — Create profile
PUT  /api/profile            — Update profile
DELETE /api/profile          — Deactivate
```

### Gallery (Images)
```
POST /api/gallery/upload     — Upload up to 9 images
GET  /api/gallery            — List images
GET  /api/gallery/:id        — Get image
DELETE /api/gallery/:id      — Delete image
```

### Interests
```
POST /api/interests/express  — Express interest
GET  /api/interests/received — See who's interested in you
GET  /api/interests/sent     — See your interests
PATCH /api/interests/:id     — Accept/decline
DELETE /api/interests/:id    — Withdraw interest
```

## Quick API Test (Using Postman or curl)

### 1. Sign Up
```powershell
$form = @{
    email = "test@example.com"
    password = "Test@123"
    full_name = "Test User"
}

curl -X POST "http://localhost:4000/api/auth/signup" `
  -Form $form
```

### 2. Login (Get Token)
```powershell
$json = @{
    email = "test@example.com"
    password = "Test@123"
} | ConvertTo-Json

curl -X POST "http://localhost:4000/api/auth/login" `
  -ContentType "application/json" `
  -Body $json
```

Copy the `token` from response.

### 3. Get Profile (Use Token)
```powershell
$token = "your_token_here"

curl -X GET "http://localhost:4000/api/profile" `
  -Headers @{ Authorization = "Bearer $token" }
```

## File Changes Summary

### New/Updated Files
- ✅ `backend/server.js` — Now uses PostgreSQL + Sequelize
- ✅ `backend/routes/auth.js` — Updated for Sequelize Client model
- ✅ `backend/routes/profile.js` — NEW: Profile CRUD
- ✅ `backend/routes/interests.js` — NEW: Interest management
- ✅ `backend/routes/gallery.js` — Updated for Profile.gallery_photos
- ✅ `backend/routes/admin.js` — Updated for Sequelize
- ✅ `backend/middleware/auth.js` — Updated for Client model
- ✅ `backend/models/Client.js` — Sequelize Client model
- ✅ `backend/models/Profile.js` — Sequelize Profile model
- ✅ `backend/models/Interest.js` — Sequelize Interest model
- ✅ `backend/models/index.js` — DB initialization & associations
- ✅ `backend/.env` — PostgreSQL config
- ✅ `backend/package.json` — Updated deps (pg, sequelize, uuid)
- ✅ `PHASE2_POSTGRES_SETUP.md` — Detailed setup guide
- ✅ `PHASE2_MIGRATION_SUMMARY.md` — What changed
- ✅ `README.md` — Updated overview
- ✅ `BACKUP_MONGODB_PHASE1/` — Phase 1 backup (use to rollback if needed)

### Old/Removed Files (Phase 1)
- ❌ `backend/models/User.js` — (Old Mongoose model, kept for reference)
- ❌ Mongoose dependency — (Replaced with Sequelize)

## Troubleshooting

### Error: "ECONNREFUSED 127.0.0.1:5432"
PostgreSQL is not running.
```powershell
# Docker
docker start freeboyar-postgres

# Windows Service
Get-Service PostgreSQL* | Start-Service

# Or restart Docker Desktop
```

### Error: "password authentication failed"
Check `.env` credentials match PostgreSQL.
```powershell
# Test connection directly
psql -U postgres -h localhost -d freeboyar
```

### Error: "database 'freeboyar' does not exist"
Create the database:
```powershell
createdb -U postgres freeboyar
# OR in psql:
CREATE DATABASE freeboyar;
```

### Error: "ENOENT" in gallery upload
Make sure `backend/uploads/` folder exists (should auto-create).
```powershell
# Create manually if needed
mkdir backend\uploads
```

### Frontend shows "Cannot POST /api/auth/signup"
Backend is not running. Check Step 3 output.

## Docker Helpful Commands

```powershell
# See all containers
docker ps -a

# Stop PostgreSQL
docker stop freeboyar-postgres

# Start PostgreSQL
docker start freeboyar-postgres

# Remove container (careful!)
docker rm freeboyar-postgres

# View logs
docker logs freeboyar-postgres

# Connect to database in Docker
docker exec -it freeboyar-postgres psql -U postgres -d freeboyar
```

## Database Inspection

Connect to database and run queries:
```powershell
# Connect
psql -U postgres -h localhost -d freeboyar

# Inside psql:
\dt                          # List tables
\d clients                   # Describe clients table
SELECT * FROM clients;       # View users
SELECT * FROM profiles;      # View profiles
SELECT * FROM interests;     # View interests
\q                           # Exit
```

## What's Next?

### Short Term (This Week)
- ✅ Get backend running with PostgreSQL
- ✅ Test sign up / login
- ✅ Verify gallery upload works
- 🔄 Create dashboard page (frontend/pages/dashboard.js)

### Medium Term (Next 2 Weeks)
- Add search/filter profiles
- Build profile edit form
- Create interests management UI
- Add admin verification panel

### Long Term (Production)
- Upload images to AWS S3 / GCP Cloud Storage
- Add phone verification (OTP)
- Payment integration (Razorpay)
- Real-time notifications (WebSocket)
- Deploy to Heroku / AWS / DigitalOcean

## Need Help?

1. **Backend issues?** Check `backend/PHASE2_POSTGRES_SETUP.md` (API examples, troubleshooting)
2. **Frontend errors?** Open browser console (F12) → Console tab
3. **Database issues?** Use psql to inspect: `psql -U postgres -h localhost -d freeboyar`
4. **AI/Copilot questions?** See `.github/copilot-instructions.md`

---

## ✨ You're All Set!

Your Phase 2 backend is ready. **Start the backend, frontend, and test sign up at http://localhost:3000!**

Questions? Check the detailed guides:
- `PHASE2_POSTGRES_SETUP.md` — Full setup, API docs, troubleshooting
- `PHASE2_MIGRATION_SUMMARY.md` — What changed from Phase 1
- `README.md` — Project overview

**Happy coding! 🎉**
