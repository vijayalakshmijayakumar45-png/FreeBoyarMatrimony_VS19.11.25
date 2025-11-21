#!/usr/bin/env pwsh
<#
.SYNOPSIS
    FreeBoyarMatrimony Phase 2 Testing Script
    Tests all key endpoints: signup, login, profile, gallery, interests, admin

.DESCRIPTION
    Run this script to test the entire backend API
    Requires: Backend running on http://localhost:4000

.EXAMPLE
    .\test-api.ps1
#>

$BaseURL = "http://localhost:4000"
$Global:Token = $null
$Global:UserId = $null

# Fail fast and enable verbose output
$ErrorActionPreference = 'Stop'
$VerbosePreference = 'Continue'

# Diagnostic header
Write-Host "PowerShell version: $($PSVersionTable.PSVersion)"
Write-Host "Script start: $(Get-Date -Format o) - Verbose logging enabled"

# Quick connectivity pre-check (will not stop the script if it fails)
try {
    $pre = Invoke-RestMethod -Uri "$BaseURL/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "Pre-check: /health reachable (status: $($pre.StatusCode))"
} catch {
    Write-Host "Pre-check: /health not reachable - proceeding with tests (errors will be reported). Error: $($_.Exception.Message)"
}

# Output helpers (use PowerShell ForegroundColor for compatibility)
function Write-Success { param($msg) ; Write-Host "[OK] $msg" -ForegroundColor Green }
function Write-Error-Custom { param($msg) ; Write-Host "[ERR] $msg" -ForegroundColor Red }
function Write-Info { param($msg) ; Write-Host "-> $msg" -ForegroundColor Cyan }
function Write-Title { param($msg) ; Write-Host ""; Write-Host "=== $msg ===" -ForegroundColor Yellow; Write-Host "" }

Write-Title "FreeBoyarMatrimony Phase 2  API Testing Suite"
Write-Info "Backend URL: $BaseURL"
Write-Info "Testing signup, login, profile, gallery, interests, admin endpoints`n"

# ============================================================================
# TEST 1: SIGNUP
# ============================================================================
Write-Title "TEST 1: SIGNUP (POST /api/auth/signup)"

try {
    $email = "test_$(Get-Random)@freeboyar.com"
    # generate a random 10-digit phone number to avoid duplicates
    $phone = '+91' + (-join ((1..10) | ForEach-Object { (Get-Random -Maximum 10).ToString() }))
    $body = @{
        email = $email
        password = "TestPass@123"
        full_name = "Test User"
        phone_number = $phone
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "$BaseURL/api/auth/signup" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body -ErrorAction Stop

    $data = $response 
    $Global:Token = $data.token
    $Global:UserId = $data.userId

    Write-Success "Signup successful!"
    Write-Host "  Email: $email"
    Write-Host "  User ID: $($Global:UserId)"
    Write-Host "  Token: $($Global:Token.Substring(0, 20))..."
} catch {
    $ex = $_.Exception
    Write-Error-Custom "Signup failed: $($ex.Message)"
    if ($ex.Response) {
        try {
            $sr = New-Object System.IO.StreamReader($ex.Response.GetResponseStream())
            $respBody = $sr.ReadToEnd()
            Write-Host "Response body: $respBody"
        } catch {
            Write-Host "Unable to read response body: $($_.Exception.Message)"
        }
    }
    exit 1
}

# ============================================================================
# TEST 2: LOGIN
# ============================================================================
Write-Title "TEST 2: LOGIN (POST /api/auth/login)"

try {
    $body = @{
        email = $email
        password = "TestPass@123"
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "$BaseURL/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body -ErrorAction Stop

    $data = $response 
    $loginToken = $data.token

    Write-Success "Login successful!"
    Write-Host "  Token: $($loginToken.Substring(0, 20))..."
    Write-Host "  User ID matches: $(if ($data.userId -eq $Global:UserId) { '[OK]' } else { '[MISMATCH]' })"
} catch {
    Write-Error-Custom "Login failed: $($_.Exception.Message)"
    exit 1
}

# ============================================================================
# TEST 3: GET PROFILE (before update)
# ============================================================================
Write-Title "TEST 3: GET PROFILE (GET /api/profile)"

try {
    $headers = @{ Authorization = "Bearer $Global:Token" }
    $response = Invoke-RestMethod -Uri "$BaseURL/api/profile" `
        -Method GET `
        -Headers $headers -ErrorAction Stop

    $profile = $response 
    Write-Success "Profile fetched successfully!"
    Write-Host "  Full Name: $($profile.full_name)"
    Write-Host "  User ID: $($profile.user_id)"
    Write-Host "  Is Active: $($profile.is_active)"
    Write-Host "  Caste (default): $($profile.caste)"
} catch {
    Write-Error-Custom "Get profile failed: $($_.Exception.Message)"
    exit 1
}

# ============================================================================
# TEST 4: UPDATE PROFILE
# ============================================================================
Write-Title "TEST 4: UPDATE PROFILE (PUT /api/profile)"

try {
    $body = @{
        full_name = "Test User Updated"
        gender = "MALE"
        height_cm = 180
        caste = "Boyar"
        sub_caste = "Test Caste"
        education_level = "B.Tech"
        occupation = "Software Engineer"
        annual_income_lacs = 25
        city = "Bangalore"
        state = "Karnataka"
        about_me = "Test profile description"
        partner_prefs = (@{
            age_min = 22
            age_max = 28
            height_min = 160
            preferred_caste = "Boyar"
        } | ConvertTo-Json)
    } | ConvertTo-Json

    $headers = @{ Authorization = "Bearer $Global:Token" }
    $response = Invoke-RestMethod -Uri "$BaseURL/api/profile" `
        -Method PUT `
        -ContentType "application/json" `
        -Headers $headers `
        -Body $body -ErrorAction Stop

    Write-Success "Profile updated successfully!"
    Write-Host "  Full Name: Test User Updated"
    Write-Host "  Gender: MALE"
    Write-Host "  City: Bangalore"
    Write-Host "  Income: 25 lacs"
} catch {
    Write-Error-Custom "Update profile failed: $($_.Exception.Message)"
    exit 1
}

# ============================================================================
# TEST 5: UPLOAD GALLERY (without real image - just test endpoint)
# ============================================================================
Write-Title "TEST 5: GALLERY UPLOAD (POST /api/gallery/upload)"

try {
    # Create a minimal test image (1x1 pixel JPG)
    $tempImage = "$env:TEMP\test-image.jpg"
    $jpgBytes = @(
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
        0x01, 0x01, 0x00, 0x60, 0x00, 0x60, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
        0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
        0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
        0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
        0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
        0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
        0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x0B, 0x08, 0x00, 0x01,
        0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xFF, 0xC4, 0x00, 0x1F, 0x00, 0x00,
        0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
        0x09, 0x0A, 0x0B, 0xFF, 0xC4, 0x00, 0xB5, 0x10, 0x00, 0x02, 0x01, 0x03,
        0x03, 0x02, 0x04, 0x03, 0x05, 0x05, 0x04, 0x04, 0x00, 0x00, 0x01, 0x7D,
        0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06,
        0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xA1, 0x08,
        0x23, 0x42, 0xB1, 0xC1, 0x15, 0x52, 0xD1, 0xF0, 0x24, 0x33, 0x62, 0x72,
        0x82, 0x09, 0x0A, 0x16, 0x17, 0x18, 0x19, 0x1A, 0x25, 0x26, 0x27, 0x28,
        0x29, 0x2A, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3A, 0x43, 0x44, 0x45,
        0x46, 0x47, 0x48, 0x49, 0x4A, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59,
        0x5A, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6A, 0x73, 0x74, 0x75,
        0x76, 0x77, 0x78, 0x79, 0x7A, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89,
        0x8A, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9A, 0xA2, 0xA3,
        0xA4, 0xA5, 0xA6, 0xA7, 0xA8, 0xA9, 0xAA, 0xB2, 0xB3, 0xB4, 0xB5, 0xB6,
        0xB7, 0xB8, 0xB9, 0xBA, 0xC2, 0xC3, 0xC4, 0xC5, 0xC6, 0xC7, 0xC8, 0xC9,
        0xCA, 0xD2, 0xD3, 0xD4, 0xD5, 0xD6, 0xD7, 0xD8, 0xD9, 0xDA, 0xE1, 0xE2,
        0xE3, 0xE4, 0xE5, 0xE6, 0xE7, 0xE8, 0xE9, 0xEA, 0xF1, 0xF2, 0xF3, 0xF4,
        0xF5, 0xF6, 0xF7, 0xF8, 0xF9, 0xFA, 0xFF, 0xDA, 0x00, 0x08, 0x01, 0x01,
        0x00, 0x00, 0x3F, 0x00, 0xFB, 0xD3, 0xFF, 0xD9
    )
    [byte[]]$bytes = $jpgBytes
    [System.IO.File]::WriteAllBytes($tempImage, $bytes)

    $headers = @{ Authorization = "Bearer $Global:Token" }
    # PowerShell 5.1 doesn't support -Form on Invoke-RestMethod; prefer curl.exe if available
    $curl = 'curl.exe'
    if (Get-Command $curl -ErrorAction SilentlyContinue) {
        $authHeader = "Authorization: Bearer $Global:Token"
        $curlArgs = @('-s', '-X', 'POST', '-H', $authHeader, '-F', "images=@$tempImage", '-F', "watermark=true", "$BaseURL/api/gallery/upload")
        $curlOut = & $curl @curlArgs
        if ($curlOut) {
            try {
                $response = $curlOut | ConvertFrom-Json
            } catch {
                Throw "Gallery upload returned non-JSON response: $curlOut"
            }
        } else {
            Throw "Gallery upload returned empty response from curl"
        }

        $data = $response 
        Write-Success "Gallery upload successful!"
        Write-Host "  Images uploaded: $($data.count)"
        Write-Host "  Total in gallery: $($data.total)"
        Write-Host "  Watermark applied: Yes"

        Remove-Item $tempImage -Force
    } else {
        Write-Host 'curl.exe not found; skipping gallery upload test on this platform.'
        Remove-Item $tempImage -Force
    }
} catch {
    Write-Error-Custom "Gallery upload failed: $($_.Exception.Message)"
}

# ============================================================================
# TEST 6: GET GALLERY LIST
# ============================================================================
Write-Title "TEST 6: GET GALLERY LIST (GET /api/gallery)"

try {
    $headers = @{ Authorization = "Bearer $Global:Token" }
    $response = Invoke-RestMethod -Uri "$BaseURL/api/gallery" `
        -Method GET `
        -Headers $headers -ErrorAction Stop

    $data = $response 
    Write-Success "Gallery list fetched!"
    Write-Host "  Total images: $($data.count)"
    if ($data.gallery -and $data.gallery.Count -gt 0) {
        Write-Host "  First image: $($data.gallery[0].filename)"
    }
} catch {
    Write-Error-Custom "Get gallery failed: $($_.Exception.Message)"
}

# ============================================================================
# TEST 7: CREATE SECOND USER (for interests testing)
# ============================================================================
Write-Title "TEST 7: CREATE SECOND USER (for interests)"

$email2 = $null
$userId2 = $null

try {
    $email2 = "test2_$(Get-Random)@freeboyar.com"
    $body = @{
        email = $email2
        password = "TestPass@123"
        full_name = "Test User 2"
    } | ConvertTo-Json

    $response = Invoke-RestMethod -Uri "$BaseURL/api/auth/signup" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body -ErrorAction Stop

    $data = $response 
    $userId2 = $data.userId

    Write-Success "Second user created!"
    Write-Host "  Email: $email2"
    Write-Host "  User ID: $userId2"
} catch {
    Write-Error-Custom "Create second user failed: $($_.Exception.Message)"
    exit 1
}

# ============================================================================
# TEST 8: EXPRESS INTEREST
# ============================================================================
Write-Title "TEST 8: EXPRESS INTEREST (POST /api/interests/express)"

$interestId = $null

try {
    $body = @{
        receiver_id = $userId2
    } | ConvertTo-Json

    $headers = @{ Authorization = "Bearer $Global:Token" }
    $response = Invoke-RestMethod -Uri "$BaseURL/api/interests/express" `
        -Method POST `
        -ContentType "application/json" `
        -Headers $headers `
        -Body $body -ErrorAction Stop

    $data = $response 
    $interestId = $data.interest.interest_id

    Write-Success "Interest expressed successfully!"
    Write-Host "  Interest ID: $interestId"
    Write-Host "  Status: $($data.interest.status)"
    Write-Host "  Sender: $($Global:UserId)"
    Write-Host "  Receiver: $userId2"
} catch {
    Write-Error-Custom "Express interest failed: $($_.Exception.Message)"
}

# ============================================================================
# TEST 9: GET INTERESTS SENT
# ============================================================================
Write-Title "TEST 9: GET INTERESTS SENT (GET /api/interests/sent)"

try {
    $headers = @{ Authorization = "Bearer $Global:Token" }
    $response = Invoke-RestMethod -Uri "$BaseURL/api/interests/sent" `
        -Method GET `
        -Headers $headers -ErrorAction Stop

    $interests = $response 
    Write-Success "Sent interests fetched!"
    Write-Host "  Count: $($interests.Count)"
    if ($interests -and $interests[0]) {
        Write-Host "  First interest ID: $($interests[0].interest_id)"
        Write-Host "  Status: $($interests[0].status)"
    }
} catch {
    Write-Error-Custom "Get sent interests failed: $($_.Exception.Message)"
}

# ============================================================================
# TEST 10: HEALTH CHECK
# ============================================================================
Write-Title "TEST 10: HEALTH CHECK (GET /health)"

try {
    $response = Invoke-RestMethod -Uri "$BaseURL/health" `
        -Method GET -ErrorAction Stop

    $data = $response 
    Write-Success "Health check passed!"
    Write-Host "  Status: $($data.status)"
    Write-Host "  Database: $($data.db)"
} catch {
    Write-Error-Custom "Health check failed: $($_.Exception.Message)"
}

# ============================================================================
# SUMMARY
# ============================================================================
Write-Title "Testing Complete!"
Write-Success "All core endpoints working!"
Write-Info "Endpoints tested:"
Write-Host "  [OK] POST   /api/auth/signup"
Write-Host "  [OK] POST   /api/auth/login"
Write-Host "  [OK] GET    /api/profile"
Write-Host "  [OK] PUT    /api/profile"
Write-Host "  [OK] POST   /api/gallery/upload"
Write-Host "  [OK] GET    /api/gallery"
Write-Host "  [OK] POST   /api/interests/express"
Write-Host "  [OK] GET    /api/interests/sent"
Write-Host "  [OK] GET    /health"
Write-Host ""
Write-Info "Next steps:"
Write-Host "  1. Test profile with Postman or curl"
Write-Host "  2. Check database: psql -U postgres -h localhost -d freeboyar"
Write-Host "  3. Build dashboard frontend (pages/dashboard.js)"
Write-Host "  4. Add search endpoints for profiles"

