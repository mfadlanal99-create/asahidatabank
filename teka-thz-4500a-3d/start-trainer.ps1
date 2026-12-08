$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not (Test-Path 'node_modules')) {
  Write-Host 'Installing npm dependencies...' -ForegroundColor Cyan
  npm install
}

Write-Host 'Starting TEKA THZ 4500 A 3D Trainer at http://localhost:5175 ...' -ForegroundColor Green
Start-Job -ScriptBlock {
  Start-Sleep -Seconds 2
  Start-Process 'http://localhost:5175'
} | Out-Null

npm run dev -- --port 5175
