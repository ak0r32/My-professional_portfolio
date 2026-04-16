Write-Host "Starting Portfolio Website Development Server..." -ForegroundColor Green
Write-Host ""

Write-Host "Checking Node.js version..." -ForegroundColor Cyan
node --version
Write-Host ""

Write-Host "Installing dependencies if needed..." -ForegroundColor Cyan
npm install
Write-Host ""

Write-Host "Starting development server with webpack..." -ForegroundColor Cyan
Write-Host ""
Write-Host "The site will be available at: http://localhost:3000" -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

npm run dev