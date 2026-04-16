# Setup Guide (For Windows with PowerShell Restrictions)

If you're getting "prisma is not recognized" errors due to PowerShell execution policy restrictions, follow this guide.

## Quick Fix: Use Command Prompt (CMD)

1. **Open Command Prompt** (not PowerShell)
   - Press `Win + R`, type `cmd`, press Enter
   - Or search for "Command Prompt" in Start Menu

2. **Navigate to the backend directory**:
   ```cmd
   cd "C:\Users\Pc\Desktop\my project\cybersecurity-backend"
   ```

3. **Run the setup commands**:
   ```cmd
   npx prisma generate
   npx prisma migrate dev --name init
   npx tsx prisma/seed.ts
   npm run dev
   ```

## Alternative: Use the Batch File

1. **Double-click** `setup.bat` in the `cybersecurity-backend` folder
2. Follow the on-screen instructions

## Manual Setup Steps

### 1. Install Dependencies (if not already installed)
```cmd
npm install
```

### 2. Generate Prisma Client
```cmd
npx prisma generate
```

### 3. Configure Environment
1. Copy `.env.example` to `.env`:
   ```cmd
   copy .env.example .env
   ```
2. Edit `.env` with your configuration:
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: Random 32+ character string
   - `JWT_REFRESH_SECRET`: Another random 32+ character string

### 4. Run Database Migrations
```cmd
npx prisma migrate dev --name init
```

### 5. Seed Database
```cmd
npx tsx prisma/seed.ts
```

### 6. Start Backend Server
```cmd
npm run dev
```

## PostgreSQL Setup

If you don't have PostgreSQL installed:

### Option A: Install PostgreSQL
1. Download from https://www.postgresql.org/download/
2. Install with default settings
3. Note the password you set during installation
4. Update `DATABASE_URL` in `.env`:
   ```
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/cybersecurity_db"
   ```

### Option B: Use SQLite (Simpler)
1. Change `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = "file:./dev.db"
   }
   ```
2. Update `.env`:
   ```
   DATABASE_URL="file:./dev.db"
   ```
3. Regenerate Prisma client:
   ```cmd
   npx prisma generate
   ```

## Testing the Setup

### 1. Check Backend Health
Open browser: http://localhost:5000/health

### 2. Test API Endpoints
```cmd
# Test health endpoint
curl http://localhost:5000/health

# Test registration (using PowerShell with -Command)
powershell -Command "curl -X POST http://localhost:5000/api/auth/register -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\",\"name\":\"Test User\",\"password\":\"TestPass123!\"}'"
```

### 3. Check Database
```cmd
npx prisma studio
```
Open browser: http://localhost:5555

## Troubleshooting

### "prisma is not recognized"
- Use `npx prisma` instead of just `prisma`
- Use Command Prompt instead of PowerShell
- Ensure you're in the correct directory

### "Database connection failed"
- Check PostgreSQL is running
- Verify `DATABASE_URL` in `.env`
- Test connection: `npx prisma db pull`

### "JWT secret too short"
- Ensure `JWT_SECRET` is at least 32 characters
- Generate random string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### PowerShell Execution Policy
If you must use PowerShell:
```powershell
# Run as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Or run individual commands with -ExecutionPolicy Bypass
powershell -ExecutionPolicy Bypass -Command "npx prisma generate"
```

## Frontend Setup

In a **new Command Prompt** window:

```cmd
cd "C:\Users\Pc\Desktop\my project\portfolio-website"
npm install
npm run dev
```

Frontend will run on: http://localhost:3000

## Complete System Test

1. **Backend**: http://localhost:5000/health (should show "healthy")
2. **Frontend**: http://localhost:3000 (portfolio website)
3. **Login**: http://localhost:3000/login (use admin credentials from .env)
4. **Admin**: http://localhost:3000/admin (after login)
5. **Upload Test**: Use `test-upload.html` in portfolio-website folder

## Need Help?

If you still have issues:
1. Check all error messages
2. Verify Node.js version (`node --version` should be 18+)
3. Check PostgreSQL is running
4. Review `.env` file configuration
5. Try the batch file `setup.bat`