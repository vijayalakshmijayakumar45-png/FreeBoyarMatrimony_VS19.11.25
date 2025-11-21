# 🎯 START HERE — FreeBoyarMatrimony Phase 2 Testing

## ✅ What's Ready

Your backend has been **fully migrated to PostgreSQL + Sequelize**. All code is ready to test!

## 🚀 Get Running in 60 Seconds

### Step 1: Open 3 PowerShell Terminals

**Terminal 1 - Start PostgreSQL:**
```powershell
docker start freeboyar-postgres
# Or if not created yet:
docker run -d --name freeboyar-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=freeboyar -p 5432:5432 postgres:15
```

**Terminal 2 - Start Backend:**
```powershell
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25\backend
npm run dev
```
Wait for: ✓ PostgreSQL connected

**Terminal 3 - Start Frontend:**
```powershell
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25\frontend
npm run dev
```
Wait for: Ready in X.XXXs

### Step 2: Open Browser & Test Frontend
```powershell
Start-Process "http://localhost:3000"
```
- Click **"Sign Up"**
- Fill form (email, password, full name, optional photo)
- Click **"Create Account"**
- Should see success or be redirected

### Step 3: Run API Test Script (Terminal 4)
```powershell
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25
.\test-api.ps1
```

This will automatically test:
- ✓ Signup
- ✓ Login
- ✓ Get Profile
- ✓ Update Profile
- ✓ Gallery Upload
- ✓ Gallery List
- ✓ Create Second User
- ✓ Express Interest
- ✓ Get Interests
- ✓ Health Check

**Expected:** All 10 tests pass with green ✓ marks

---

## 📚 Documentation Quick Links

| File | Purpose | Read Time |
|------|---------|-----------|
| **[QUICK_TEST_COMMANDS.md](QUICK_TEST_COMMANDS.md)** | One-liners to test each endpoint | 2 min |
| **[TEST_INSTRUCTIONS.md](TEST_INSTRUCTIONS.md)** | Detailed testing guide | 5 min |
| **[GETTING_STARTED.md](GETTING_STARTED.md)** | Full setup & troubleshooting | 10 min |
| **[PHASE2_POSTGRES_SETUP.md](backend/PHASE2_POSTGRES_SETUP.md)** | Complete reference (APIs, schema, DB) | 20 min |
| **[README.md](README.md)** | Project overview | 5 min |

---

## 🧪 Test Options

### Option A: Automated Test (Easiest)
```powershell
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25
.\test-api.ps1
```
✅ Tests all endpoints automatically
✅ Creates test users
✅ Verifies responses

### Option B: Manual Testing (Postman)
1. Import requests from `QUICK_TEST_COMMANDS.md`
2. Set `{{token}}` variable
3. Test each endpoint

### Option C: Frontend Testing (Simplest)
1. Open http://localhost:3000
2. Sign up with email/password
3. Try login
4. Check browser console (F12) for errors

---

## 📊 Quick Verification

After starting everything, verify:

```powershell
# Check PostgreSQL running
docker ps | grep postgres

# Check backend
curl http://localhost:4000/health

# Check frontend
Start-Process "http://localhost:3000"
```

---

## ❓ Common Issues & Quick Fixes

| Problem | Solution |
|---------|----------|
| **Docker not found** | Install Docker Desktop from https://www.docker.com |
| **Port 5432 in use** | Different PostgreSQL already running. Stop it or use different port |
| **"Cannot find module"** | Run `npm install` in backend/ or frontend/ |
| **Backend won't start** | Check `.env` has correct PostgreSQL settings |
| **Frontend won't load** | Check backend is running (should see logs in Terminal 2) |
| **Sign up returns 500 error** | Check backend logs for database connection issues |

For more troubleshooting, see **[GETTING_STARTED.md](GETTING_STARTED.md)** or **[PHASE2_POSTGRES_SETUP.md](backend/PHASE2_POSTGRES_SETUP.md)** (Troubleshooting section)

---

## 📁 Key Files

**Backend:**
- `backend/server.js` — Express + PostgreSQL
- `backend/routes/` — All API endpoints
- `backend/models/` — Sequelize models (Client, Profile, Interest)
- `backend/.env` — PostgreSQL connection config

**Frontend:**
- `frontend/pages/signup.js` — Registration page
- `frontend/pages/login.js` — Login page
- `frontend/pages/index.js` — Homepage
- `frontend/pages/dashboard.js` — (Coming next)

**Testing:**
- `test-api.ps1` — Automated test script
- `QUICK_TEST_COMMANDS.md` — One-liner test commands
- `TEST_INSTRUCTIONS.md` — Manual testing guide

---

## 🎯 Success Checklist

✅ PostgreSQL running (docker ps shows postgres)
✅ Backend running (Terminal 2 shows "✓ PostgreSQL connected")
✅ Frontend running (Terminal 3 shows "Ready in X.XXXs")
✅ Health check returns 200 (curl http://localhost:4000/health)
✅ Sign up creates user (test-api.ps1 shows ✓)
✅ All tests pass (green ✓ marks in test-api.ps1)
✅ Database has data (psql query shows users/profiles)

**All ✅?** → Phase 2 is working! 🎉

---

## 🚀 Next Steps

1. ✅ Run tests to verify everything works
2. 📝 Check database has test data: `psql -U postgres -h localhost -d freeboyar -c "SELECT * FROM clients;"`
3. 🏗️ Build dashboard page: `frontend/pages/dashboard.js`
4. 🔍 Add search endpoints: `/api/profiles?gender=MALE&city=Bangalore`
5. 🌐 Deploy when ready

---

## 💡 Pro Tips

- **Save token to variable:** `$token = "eyJhbGc..."`
- **Use in all requests:** Add header `Authorization: Bearer $token`
- **View database:** `psql -U postgres -h localhost -d freeboyar`
- **Watch backend logs:** Terminal 2 shows all requests + errors
- **Check frontend errors:** Browser F12 → Console tab

---

## 📞 Need Help?

1. **Quick answers:** See [QUICK_TEST_COMMANDS.md](QUICK_TEST_COMMANDS.md)
2. **Setup help:** See [GETTING_STARTED.md](GETTING_STARTED.md)
3. **API documentation:** See [backend/PHASE2_POSTGRES_SETUP.md](backend/PHASE2_POSTGRES_SETUP.md)
4. **What changed:** See [PHASE2_MIGRATION_SUMMARY.md](PHASE2_MIGRATION_SUMMARY.md)
5. **Verify everything:** See [VERIFICATION_CHECKLIST.md](VERIFICATION_CHECKLIST.md)

---

## 🎉 Ready to Test!

**Now run the 3 terminals and test-api.ps1**

Current directory: `d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25`

### Quick Copy-Paste Start:

**Terminal 1:**
```
docker start freeboyar-postgres
```

**Terminal 2:**
```
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25\backend; npm run dev
```

**Terminal 3:**
```
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25\frontend; npm run dev
```

**Terminal 4 (after others ready):**
```
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25; .\test-api.ps1
```

---

**Go ahead and start testing! 🚀**
