Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Portfolio Website - System Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Checking if Node.js is installed..." -ForegroundColor Yellow
$nodeVersion = node --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green

Write-Host ""
Write-Host "2. Checking if npm is installed..." -ForegroundColor Yellow
$npmVersion = npm --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: npm is not installed!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "npm version: $npmVersion" -ForegroundColor Green

Write-Host ""
Write-Host "3. Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to install dependencies!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Dependencies installed successfully!" -ForegroundColor Green

Write-Host ""
Write-Host "4. Building the project..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Build failed! Check for TypeScript errors." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Build completed successfully!" -ForegroundColor Green

Write-Host ""
Write-Host "5. Starting development server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "SYSTEM READY!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Server is starting at http://localhost:3000" -ForegroundColor Yellow
Write-Host ""
Write-Host "Test Credentials:" -ForegroundColor Yellow
Write-Host "- Admin: admin@aniketkumar.dev / admin123" -ForegroundColor White
Write-Host "- User: demo@aniketkumar.dev / demo123" -ForegroundColor White
Write-Host ""
Write-Host "Steps to test:" -ForegroundColor Yellow
Write-Host "1. Open http://localhost:3000 in browser" -ForegroundColor White
Write-Host "2. Click 'Sign In' and login as admin" -ForegroundColor White
Write-Host "3. Click 'Admin Panel' in navbar" -ForegroundColor White
Write-Host "4. Create a new course" -ForegroundColor White
Write-Host "5. Verify it appears on home page (#courses section)" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Press Enter to open browser, or 'Q' to quit"
if ($choice -ne 'Q' -and $choice -ne 'q') {
    Start-Process "http://localhost:3000"
}

Write-Host ""
Write-Host "Press Enter to exit..."
Read-Host