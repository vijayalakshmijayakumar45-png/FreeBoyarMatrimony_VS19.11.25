# 🧪 Quick Test Instructions

## Prerequisites

✅ PostgreSQL running (Docker or local)
✅ Node dependencies installed
⏳ Backend and frontend servers started

## Quick Start

### 1️⃣ Start PostgreSQL (if not already running)

**Docker:**
```powershell
docker start freeboyar-postgres
# Or create if first time:
docker run -d --name freeboyar-postgres `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=freeboyar `
  -p 5432:5432 `
  postgres:15
```

**Or Windows service (if installed locally):**
```powershell
# Services → PostgreSQL → Start
# Or use: Get-Service PostgreSQL* | Start-Service
```

### 2️⃣ Start Backend (Terminal 1)

```powershell
cd backend
npm run dev
```

**Expected output:**
```
✓ PostgreSQL connected
✓ Models synced
Server listening on 4000
```

### 3️⃣ Start Frontend (Terminal 2)

```powershell
cd frontend
npm run dev
```

**Expected output:**
```
Ready in X.XXXs
- Local: http://localhost:3000
```

### 4️⃣ Run Tests (Terminal 3)

#### Option A: Run Full API Test Script
```powershell
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25
.\test-api.ps1
```

This will automatically:
- Create 2 test users
- Test signup & login
- Update profile with matrimonial data
- Upload gallery image with watermark
- Express interest between users
- Check all endpoints

**Expected output:** 10 green ✓ checks

#### Option B: Manual Testing (Postman or curl)

**1. Sign Up**
```powershell
curl -X POST "http://localhost:4000/api/auth/signup" `
  -ContentType "application/json" `
  -Body @'
{
  "email": "test@freeboyar.com",
  "password": "Test@123",
  "full_name": "Test User",
  "phone_number": "+919876543210"
}
'@
```

**Response:**
```json
{
  "token": "eyJhbGc...",
  "userId": "550e8400...",
  "message": "Signup successful"
}
```

**2. Save Token**
```powershell
$token = "your_token_from_signup"
```

**3. Get Profile**
```powershell
curl -X GET "http://localhost:4000/api/profile" `
  -Headers @{ Authorization = "Bearer $token" }
```

**4. Update Profile**
```powershell
curl -X PUT "http://localhost:4000/api/profile" `
  -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $token" } `
  -Body @'
{
  "gender": "MALE",
  "height_cm": 180,
  "caste": "Boyar",
  "education_level": "B.Tech",
  "occupation": "Engineer",
  "annual_income_lacs": 25,
  "city": "Bangalore"
}
'@
```

**5. Upload Gallery Image**
```powershell
curl -X POST "http://localhost:4000/api/gallery/upload" `
  -Headers @{ Authorization = "Bearer $token" } `
  -Form @{ 
    images = Get-Item "C:\path\to\image.jpg"
    watermark = "true"
  }
```

**6. List Gallery**
```powershell
curl -X GET "http://localhost:4000/api/gallery" `
  -Headers @{ Authorization = "Bearer $token" }
```

### 5️⃣ Test Frontend

1. Open **http://localhost:3000**
2. Click **"Sign Up"** button
3. Fill in:
   - Email: `frontend@test.com`
   - Password: `Test@123`
   - Full Name: `Frontend Test`
   - Photo: Choose a JPG/PNG (optional)
4. Click **"Create Account"**
5. Should see success message (or redirect to dashboard)
6. Try **"Login"** with same credentials
7. Check browser console (F12) for any errors

## 📊 Expected Results

### Backend Test Script Results
```
✓ Signup successful
✓ Login successful  
✓ Profile fetched
✓ Profile updated
✓ Gallery upload successful
✓ Gallery list fetched
✓ Second user created
✓ Interest expressed
✓ Interests sent fetched
✓ Health check passed
```

### Database Queries

Connect to PostgreSQL and verify data was created:

```powershell
# Connect to database
psql -U postgres -h localhost -d freeboyar

# Inside psql:
\dt                                    # List all tables
SELECT * FROM clients;                 # View users
SELECT * FROM profiles;                # View profiles
SELECT * FROM interests;               # View interests
SELECT * FROM profiles WHERE gallery_photos IS NOT NULL; # Images uploaded

\q                                     # Exit psql
```

## ❓ Troubleshooting

| Issue | Fix |
|-------|-----|
| **"ECONNREFUSED 127.0.0.1:5432"** | PostgreSQL not running. Do: `docker start freeboyar-postgres` |
| **"Cannot GET /api/profile"** | Backend not running. Do: `npm run dev` in backend/ |
| **"Unauthorized"** | Token missing or expired. Re-login and copy token. |
| **"Validation error"** | Check JSON format in POST body. |
| **Database empty** | Check backend logs; run: `sequelize.sync()` on startup |
| **Images too large** | Reduce file size or increase multer limit in routes/gallery.js |

## 📝 Test Checklist

After running tests, verify:

- [ ] Backend logs show "✓ PostgreSQL connected" (no errors)
- [ ] Signup creates user in `clients` table
- [ ] Login returns valid JWT token
- [ ] Profile can be fetched and updated
- [ ] Images uploaded to `profiles.gallery_photos` JSONB
- [ ] Interests can be expressed and viewed
- [ ] Frontend loads without console errors
- [ ] All database tables populated with test data

## 🎉 Success Criteria

✅ All 10 API tests pass (green ✓)
✅ Frontend signup/login work without errors
✅ Database has test data (query with psql)
✅ No 500 errors in backend logs

If all above, **Phase 2 is working!** 🚀

---

**Next:** Build dashboard + search features (Phase 2 Part 2)
