# run-tests.ps1
# Starts backend in background, waits for /health, runs test-api.ps1, captures logs, then stops backend.

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = $scriptDir
$backend = Join-Path $repoRoot 'backend'

Push-Location $backend

# clean old logs
$stdoutLog = Join-Path $backend 'backend-log.txt'
$stderrLog = Join-Path $backend 'backend-err.txt'
if(Test-Path $stdoutLog){ Remove-Item $stdoutLog -Force }
if(Test-Path $stderrLog){ Remove-Item $stderrLog -Force }

Write-Host 'Starting backend (background) with redirected logs...'
$proc = Start-Process -FilePath 'node' `
    -ArgumentList 'server.js' `
    -WorkingDirectory $backend `
    -RedirectStandardOutput $stdoutLog `
    -RedirectStandardError  $stderrLog `
    -PassThru

Write-Host "Started node PID: $($proc.Id)"

# wait for /health (timeout ~20s)
$ready = $false
for($i = 0; $i -lt 20; $i++){
    try{
        $r = Invoke-RestMethod -Uri 'http://localhost:4000/health' -Method GET -TimeoutSec 2 -ErrorAction Stop
        Write-Host 'Health OK'
        $ready = $true
        break
    } catch {
        Start-Sleep -Seconds 1
    }
}
if(-not $ready){ Write-Host 'Server not ready after 20s; continuing anyway.' }

# run tests (adjust path if needed)
$testScript = Join-Path $repoRoot 'test-api.ps1'
$testOutput = Join-Path $repoRoot 'test-api-output.log'
Write-Host 'Running test script and capturing output to test-api-output.log...'
& $testScript 2>&1 | Tee-Object $testOutput

# show backend logs
Write-Host '--- Backend stdout (tail 200) ---'
if(Test-Path $stdoutLog){ Get-Content -Path $stdoutLog -Tail 200 } else { Write-Host '(no backend-log.txt)' }
Write-Host '--- Backend stderr (tail 200) ---'
if(Test-Path $stderrLog){ Get-Content -Path $stderrLog -Tail 200 } else { Write-Host '(no backend-err.txt)' }

# stop node
Write-Host "Stopping backend (PID $($proc.Id))"
Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue

Pop-Location
Write-Host 'Done.'
