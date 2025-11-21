# FreeBoyarMatrimony Phase 2 — PostgreSQL Migration Guide

## Overview
Phase 2 migrates the FreeBoyarMatrimony backend from MongoDB + Mongoose to **PostgreSQL + Sequelize**, enabling robust relational queries for matrimonial matching, interests, and profile management.

## What's Changed

### Backend Architecture
- **Database:** MongoDB → PostgreSQL
- **ORM:** Mongoose → Sequelize
- **ID Strategy:** MongoDB ObjectId → UUID (RFC 4122)
- **Auth Token:** JWT stored in localStorage (same as Phase 1)
- **Image Storage:** Buffers → Base64 data URLs (production: S3/GCS)

### New Route Handlers
- ✅ `POST /api/auth/signup` — Create client + profile
- ✅ `POST /api/auth/login` — Authenticate and issue JWT
- ✅ `GET /api/profile` — Fetch own profile
- ✅ `POST /api/profile` — Create/update profile with photo upload
- ✅ `PUT /api/profile` — Update profile fields
- ✅ `DELETE /api/profile` — Deactivate profile
- ✅ `POST /api/gallery/upload` — Upload up to 9 images (watermark optional)
- ✅ `GET /api/gallery` — List gallery metadata
- ✅ `GET /api/gallery/:id` — Fetch single image
- ✅ `DELETE /api/gallery/:id` — Remove image
- ✅ `POST /api/interests/express` — Express interest in another user
- ✅ `GET /api/interests/received` — View incoming interests
- ✅ `GET /api/interests/sent` — View outgoing interests
- ✅ `PATCH /api/interests/:id` — Accept/decline interest
- ✅ `DELETE /api/interests/:id` — Withdraw interest
- ✅ `POST /api/admin/verify/:id` — Verify user profile (admin-only)

### Database Schema (PostgreSQL)

**clients** table
```sql
user_id (UUID, PK)
email (VARCHAR, UNIQUE, NOT NULL)
phone_number (VARCHAR, UNIQUE)
password_hash (VARCHAR, NOT NULL)
is_verified (BOOLEAN, default FALSE)
membership_plan (ENUM: FREE/GOLD/PLATINUM, default FREE)
plan_expires_at (TIMESTAMP)
created_by (ENUM: Admin/User, default User)
created_at (TIMESTAMP, default NOW)
updated_at (TIMESTAMP, default NOW)
```

**profiles** table
```sql
profile_id (UUID, PK)
user_id (UUID, FK → clients.user_id, UNIQUE)
full_name (VARCHAR)
gender (ENUM: MALE/FEMALE/OTHER)
date_of_birth (DATE)
height_cm (INTEGER)
marital_status (ENUM: NEVER_MARRIED/DIVORCED/WIDOWED/SEPARATED)
mother_tongue (VARCHAR)
caste (VARCHAR, default 'Boyar')
sub_caste (VARCHAR)
star (VARCHAR)
rasi (VARCHAR)
education_level (VARCHAR)
occupation (VARCHAR)
annual_income_lacs (DECIMAL(10,2))
city (VARCHAR)
state (VARCHAR)
country (VARCHAR, default 'India')
about_me (TEXT)
partner_prefs (JSONB, default {})
profile_photo_url (VARCHAR)
gallery_photos (JSONB, default [])
is_active (BOOLEAN, default TRUE)
created_at (TIMESTAMP, default NOW)
updated_at (TIMESTAMP, default NOW)
```

**interests** table
```sql
interest_id (UUID, PK)
sender_id (UUID, FK → clients.user_id)
receiver_id (UUID, FK → clients.user_id)
status (ENUM: PENDING/ACCEPTED/DECLINED, default PENDING)
sent_at (TIMESTAMP, default NOW)
responded_at (TIMESTAMP)
```

## Local Setup (Windows PowerShell)

### 1. Install PostgreSQL
Download and install from https://www.postgresql.org/download/

Or use **Docker** (recommended):
```powershell
docker run -d --name freeboyar-postgres `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=freeboyar `
  -p 5432:5432 `
  postgres:15
```

### 2. Update Environment Variables
Edit `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=freeboyar

JWT_SECRET=dev-secret-key-change-in-production
PORT=4000

ADMIN_EMAIL=admin@freeboyar.com
ADMIN_ID=00000000-0000-0000-0000-000000000000
```

### 3. Install Dependencies
```powershell
cd backend
npm install
# This installs: pg, sequelize, uuid, and all other deps
```

### 4. Start the Server
```powershell
# Development (with auto-reload via nodemon)
npm run dev

# Production
npm start
```

**Expected output:**
```
✓ PostgreSQL connected
✓ Models synced
Server listening on 4000
```

## API Examples

### Sign Up
```bash
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: multipart/form-data" \
  -F "email=ram@freeboyar.com" \
  -F "password=SecurePass123" \
  -F "full_name=Ram Kumar" \
  -F "phone_number=+919876543210" \
  -F "photo=@/path/to/photo.jpg"

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Signup successful"
}
```

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "ram@freeboyar.com", "password": "SecurePass123"}'

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Login successful"
}
```

### Get Profile
```bash
curl -X GET http://localhost:4000/api/profile \
  -H "Authorization: Bearer <token>"

# Response
{
  "profile_id": "550e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "full_name": "Ram Kumar",
  "gender": null,
  "date_of_birth": null,
  "height_cm": null,
  "city": null,
  "state": null,
  "caste": "Boyar",
  "partner_prefs": {},
  "profile_photo_url": "data:image/jpeg;base64,...",
  "gallery_photos": [],
  "is_active": true
}
```

### Update Profile
```bash
curl -X PUT http://localhost:4000/api/profile \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: multipart/form-data" \
  -F "full_name=Ram Kumar Singh" \
  -F "gender=MALE" \
  -F "height_cm=180" \
  -F "caste=Boyar" \
  -F "education_level=BTech" \
  -F "occupation=Software Engineer" \
  -F "annual_income_lacs=25" \
  -F "city=Bangalore" \
  -F "state=Karnataka" \
  -F "about_me=Looking for a compatible life partner" \
  -F "partner_prefs={\"age_min\":22,\"age_max\":30}"
```

### Upload Gallery Images
```bash
curl -X POST http://localhost:4000/api/gallery/upload \
  -H "Authorization: Bearer <token>" \
  -F "images=@photo1.jpg" \
  -F "images=@photo2.jpg" \
  -F "watermark=true"

# Response
{
  "message": "Images uploaded",
  "count": 2,
  "total": 2
}
```

### Express Interest
```bash
curl -X POST http://localhost:4000/api/interests/express \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"receiver_id": "550e8400-e29b-41d4-a716-446655440002"}'

# Response
{
  "message": "Interest expressed",
  "interest": {
    "interest_id": "550e8400-e29b-41d4-a716-446655440003",
    "sender_id": "550e8400-e29b-41d4-a716-446655440000",
    "receiver_id": "550e8400-e29b-41d4-a716-446655440002",
    "status": "PENDING",
    "sent_at": "2024-01-15T10:30:00Z"
  }
}
```

### Accept Interest
```bash
curl -X PATCH http://localhost:4000/api/interests/550e8400-e29b-41d4-a716-446655440003 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "ACCEPTED"}'

# Response
{
  "message": "Interest accepted",
  "interest": {
    "interest_id": "550e8400-e29b-41d4-a716-446655440003",
    "sender_id": "550e8400-e29b-41d4-a716-446655440000",
    "receiver_id": "550e8400-e29b-41d4-a716-446655440002",
    "status": "ACCEPTED",
    "responded_at": "2024-01-15T11:00:00Z"
  }
}
```

## Troubleshooting

### "connect ECONNREFUSED 127.0.0.1:5432"
PostgreSQL is not running.
- **Solution:** Start PostgreSQL service or Docker container.

```powershell
# Docker
docker start freeboyar-postgres

# Or check status
docker ps | grep postgres
```

### "role 'postgres' does not exist"
PostgreSQL user not found.
- **Solution:** Create the user:
```powershell
# In psql
createuser -U postgres postgres
```

### "database 'freeboyar' does not exist"
Database needs to be created.
- **Solution:** Server.js auto-creates tables on startup if `sequelize.sync()` runs; but you may need to create DB first:
```powershell
createdb -U postgres freeboyar
```

### "Invalid token"
JWT token expired or malformed.
- **Solution:** Re-login to get a fresh token. Tokens expire in 7 days.

### Images not loading
Base64 data URLs are very large; consider uploading to S3/GCS in production.
- **For now:** Base64 works in development but slows API responses. Production should use signed S3 URLs.

## Migration from Phase 1 (MongoDB)

All Phase 1 code is backed up in `BACKUP_MONGODB_PHASE1/`:
- `README.md` — Phase 1 features and rollback guide
- All original Mongoose models and routes

To rollback:
```powershell
# Keep Phase 2 working copy
cp -Recurse backend backend-phase2

# Restore Phase 1
git checkout Phase1 -- backend
```

## Next Steps (Phase 2 Continued)

- [ ] **Frontend Dashboard** — Create `frontend/pages/dashboard.js` with profile view, edit form, interest management
- [ ] **Search & Filter** — Add `GET /api/profiles?gender=MALE&city=Bangalore&age_min=25&age_max=35` endpoint
- [ ] **Admin Dashboard** — Create admin panel for user verification, moderation
- [ ] **Notifications** — Add WebSocket or polling for real-time interest updates
- [ ] **Payment Integration** — Implement Razorpay/Stripe for membership plans
- [ ] **OTP Verification** — Phone number verification via SMS (Twilio)
- [ ] **Cloud Storage** — Upload images to AWS S3/GCP Cloud Storage with signed URLs
- [ ] **Deployment** — Deploy to Heroku, AWS, or DigitalOcean

## Development Tips

### Inspect Database (psql)
```powershell
# Connect to PostgreSQL
psql -U postgres -d freeboyar -h localhost

# List tables
\dt

# Describe table
\d clients

# Query
SELECT * FROM clients LIMIT 5;

# Exit
\q
```

### View Live Logs (nodemon)
All requests and errors are logged to console when running `npm run dev`.

### Test Endpoints (Postman)
1. Import collection from examples above
2. Set `Authorization: Bearer <token>` in Postman headers
3. Set `{{baseUrl}}` to `http://localhost:4000`

## Security Checklist

- [ ] **Change JWT_SECRET** in `.env` before production
- [ ] **Strong DB password** (not "password")
- [ ] **HTTPS only** (use nginx reverse proxy or cloud load balancer)
- [ ] **SQL Injection prevention** (Sequelize parameterized queries are safe)
- [ ] **Rate limiting** (consider express-rate-limit middleware)
- [ ] **CORS whitelist** (restrict to frontend domain)
- [ ] **Secrets in CI/CD** (GitHub Secrets for ADMIN_EMAIL, JWT_SECRET, DB_PASSWORD)

---

**Phase 2 Status:** ✅ Backend migration complete. Next: Dashboard frontend + search endpoints.

**Support:** Refer to `.github/copilot-instructions.md` for AI agent guidance.
