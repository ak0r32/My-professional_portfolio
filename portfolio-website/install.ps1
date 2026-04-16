Write-Host "Installing portfolio website dependencies..." -ForegroundColor Green
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Cyan
} catch {
    Write-Host "Error: Node.js is not installed." -ForegroundColor Red
    Write-Host "Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Step 1: Checking execution policy..." -ForegroundColor Cyan
$currentPolicy = Get-ExecutionPolicy -Scope CurrentUser
Write-Host "Current execution policy: $currentPolicy" -ForegroundColor Cyan

if ($currentPolicy -eq "Restricted") {
    Write-Host "Execution policy is Restricted. Trying to set to RemoteSigned..." -ForegroundColor Yellow
    try {
        Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
        Write-Host "Execution policy updated successfully." -ForegroundColor Green
    } catch {
        Write-Host "Could not update execution policy. You may need to run PowerShell as Administrator." -ForegroundColor Red
        Write-Host "Or run this command manually: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Step 2: Installing dependencies..." -ForegroundColor Cyan

# Try npm first
try {
    Write-Host "Trying npm install..." -ForegroundColor Cyan
    npm install --no-audit --no-fund
    if ($LASTEXITCODE -eq 0) {
        Write-Host "npm install successful!" -ForegroundColor Green
    } else {
        throw "npm install failed"
    }
} catch {
    Write-Host "npm install failed. Trying alternative package managers..." -ForegroundColor Yellow
    
    # Try yarn
    try {
        Write-Host "Trying yarn install..." -ForegroundColor Cyan
        yarn --version | Out-Null
        yarn install
        if ($LASTEXITCODE -eq 0) {
            Write-Host "yarn install successful!" -ForegroundColor Green
        } else {
            throw "yarn install failed"
        }
    } catch {
        Write-Host "yarn not available or failed. Trying pnpm..." -ForegroundColor Yellow
        
        # Try pnpm
        try {
            Write-Host "Trying pnpm install..." -ForegroundColor Cyan
            pnpm --version | Out-Null
            pnpm install
            if ($LASTEXITCODE -eq 0) {
                Write-Host "pnpm install successful!" -ForegroundColor Green
            } else {
                throw "pnpm install failed"
            }
        } catch {
            Write-Host "All package managers failed. Please install dependencies manually." -ForegroundColor Red
            Write-Host "You can try:" -ForegroundColor Yellow
            Write-Host "1. Run PowerShell as Administrator and execute: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser" -ForegroundColor Yellow
            Write-Host "2. Then run: npm install" -ForegroundColor Yellow
            Write-Host "3. Or install yarn/pnpm and use them instead" -ForegroundColor Yellow
        }
    }
}

Write-Host ""
Write-Host "Installation complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start the development server:" -ForegroundColor Cyan
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Then open http://localhost:3000 in your browser" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to exit"