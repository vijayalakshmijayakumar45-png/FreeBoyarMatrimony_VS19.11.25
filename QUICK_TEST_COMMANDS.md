# ⚡ Quick Test Commands

## 🚀 START EVERYTHING

**Terminal 1: PostgreSQL** (if using Docker)
```powershell
docker start freeboyar-postgres
```

**Terminal 2: Backend**
```powershell
cd backend
npm run dev
```
→ Wait for: `✓ PostgreSQL connected` + `✓ Models synced`

**Terminal 3: Frontend**
```powershell
cd frontend
npm run dev
```
→ Wait for: `Ready in X.XXXs`

---

## 🧪 QUICK TESTS (Terminal 4)

### Health Check
```powershell
curl -s http://localhost:4000/health | ConvertFrom-Json
```
**Expected:** `{ "status": "ok", "db": "postgresql" }`

### Signup
```powershell
$response = curl -s -X POST http://localhost:4000/api/auth/signup `
  -ContentType "application/json" `
  -Body @'
{"email":"test@test.com","password":"Test@123","full_name":"Test"}
'@
$response | ConvertFrom-Json
$token = ($response | ConvertFrom-Json).token
echo "Token: $token"
```

### Login
```powershell
curl -s -X POST http://localhost:4000/api/auth/login `
  -ContentType "application/json" `
  -Body '{"email":"test@test.com","password":"Test@123"}' | ConvertFrom-Json
```

### Get Profile
```powershell
curl -s -X GET http://localhost:4000/api/profile `
  -Headers @{ Authorization = "Bearer $token" } | ConvertFrom-Json
```

### Update Profile
```powershell
curl -s -X PUT http://localhost:4000/api/profile `
  -ContentType "application/json" `
  -Headers @{ Authorization = "Bearer $token" } `
  -Body @'
{"gender":"MALE","height_cm":180,"city":"Bangalore","caste":"Boyar"}
'@ | ConvertFrom-Json
```

### Get Gallery
```powershell
curl -s -X GET http://localhost:4000/api/gallery `
  -Headers @{ Authorization = "Bearer $token" } | ConvertFrom-Json
```

### Run Full Test Script
```powershell
cd d:\VS_CODE\FreeBoyarMatrimony_VS19.11.25
.\test-api.ps1
```

---

## 📊 CHECK DATABASE

```powershell
# Connect
psql -U postgres -h localhost -d freeboyar

# Inside psql:
\dt                        # Tables
SELECT COUNT(*) FROM clients;        # User count
SELECT * FROM clients LIMIT 1;       # First user
SELECT * FROM profiles LIMIT 1;      # First profile
\q                         # Exit
```

---

## 🌐 TEST FRONTEND

1. Open: http://localhost:3000
2. Click "Sign Up"
3. Fill form + submit
4. Should see success or redirected
5. Try "Login" with same credentials
6. Check browser console (F12) for errors

---

## ✅ SUCCESS CHECKLIST

- [ ] Backend: `✓ PostgreSQL connected` in logs
- [ ] Frontend: Loads at http://localhost:3000
- [ ] Health check: Returns `{ "status": "ok" }`
- [ ] Signup: Returns token
- [ ] Get profile: Returns user data
- [ ] Update profile: Saves changes
- [ ] Database: Has entries in clients + profiles

**All ✓?** → Phase 2 is working! 🎉

---

## 🛑 COMMON ISSUES

| Error | Fix |
|-------|-----|
| `ECONNREFUSED 5432` | `docker start freeboyar-postgres` |
| `Cannot find module` | `cd backend && npm install` |
| `Cannot GET /api/profile` | Backend not running |
| `Unauthorized` | Missing/invalid token |
| `ERR_INVALID_URL` | Check URL spelling |

---

## 💡 TIPS

- Save token to variable: `$token = "..."`
- Use token in all protected requests: `-Headers @{ Authorization = "Bearer $token" }`
- View raw response: Pipe to `| ConvertFrom-Json | ConvertTo-Json -Depth 5`
- Check backend logs for errors (Terminal 2)
- Check frontend console for errors (F12 in browser)
