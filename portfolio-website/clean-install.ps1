Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Portfolio Website - Clean Installation" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Step 1: Cleaning up old installations..." -ForegroundColor Yellow

# Remove existing installation files
$itemsToRemove = @(
    "node_modules",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml"
)

foreach ($item in $itemsToRemove) {
    if (Test-Path $item) {
        Write-Host "Removing $item..." -ForegroundColor Gray
        try {
            if ($item -eq "node_modules") {
                Remove-Item -Path $item -Recurse -Force -ErrorAction Stop
            } else {
                Remove-Item -Path $item -Force -ErrorAction Stop
            }
            Write-Host "  ✓ Removed $item" -ForegroundColor Green
        } catch {
            Write-Host "  ✗ Could not remove $item: $_" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "Step 2: Clearing npm cache..." -ForegroundColor Yellow
try {
    npm cache clean --force
    Write-Host "  ✓ Cache cleared" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Could not clear cache: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "Step 3: Installing dependencies..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Choose installation method:" -ForegroundColor Cyan
Write-Host "1. npm install (standard)" -ForegroundColor White
Write-Host "2. npm install --legacy-peer-deps (if version conflicts)" -ForegroundColor White
Write-Host "3. yarn install" -ForegroundColor White
Write-Host "4. pnpm install" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter choice (1-4)"

switch ($choice) {
    "1" {
        Write-Host "Installing with npm..." -ForegroundColor Cyan
        npm install
    }
    "2" {
        Write-Host "Installing with npm --legacy-peer-deps..." -ForegroundColor Cyan
        npm install --legacy-peer-deps
    }
    "3" {
        Write-Host "Installing with yarn..." -ForegroundColor Cyan
        yarn install
    }
    "4" {
        Write-Host "Installing with pnpm..." -ForegroundColor Cyan
        pnpm install
    }
    default {
        Write-Host "Invalid choice. Using npm install..." -ForegroundColor Yellow
        npm install
    }
}

Write-Host ""
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Installation successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "To start the development server:" -ForegroundColor Cyan
    Write-Host "  npm run dev" -ForegroundColor White
    Write-Host ""
    Write-Host "Then open http://localhost:3000" -ForegroundColor Cyan
} else {
    Write-Host "❌ Installation failed." -ForegroundColor Red
    Write-Host "Try option 2 (--legacy-peer-deps) or use yarn/pnpm." -ForegroundColor Yellow
}

Write-Host ""
Read-Host "Press Enter to exit"