# PowerShell script to start the Cybersecurity Resource Platform
Write-Host "Starting Cybersecurity Resource Platform..." -ForegroundColor Green
Write-Host ""

# Create uploads directory if it doesn't exist
if (!(Test-Path "uploads")) {
    Write-Host "Creating uploads directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "uploads" -Force | Out-Null
}

Write-Host "Starting backend server..." -ForegroundColor Yellow
Write-Host "Backend will be available at: http://localhost:5000" -ForegroundColor Cyan
Write-Host ""

# Start the server
node server.js

Write-Host ""
Write-Host "To start the frontend, open a new terminal and run:" -ForegroundColor Yellow
Write-Host "cd client && npm start" -ForegroundColor White
Write-Host "Frontend will be available at: http://localhost:3000" -ForegroundColor Cyan