# Complete Setup Guide for Cybersecurity Platform

## Important: Use Command Prompt, NOT PowerShell
PowerShell has execution policy restrictions. Use **Command Prompt** for all commands.

## Step-by-Step Setup

### 1. Start Backend Server

**Open Command Prompt:**
1. Press `Win + R`
2. Type `cmd`
3. Press Enter

**Navigate to backend directory:**
```cmd
cd "C:\Users\Pc\Desktop\my project\cybersecurity-backend"
```

**Run setup commands:**
```cmd
npx prisma generate
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npm run dev
```

**Expected output:**
- Database created (dev.db file)
- Admin user created
- Server running on http://localhost:5000

### 2. Start Frontend Server

**Open a NEW Command Prompt:**
1. Press `Win + R`
2. Type `cmd`
3. Press Enter

**Navigate to frontend directory:**
```cmd
cd "C:\Users\Pc\Desktop\my project\portfolio-website"
```

**Run frontend:**
```cmd
npm install
npm run dev
```

**Expected output:**
- Frontend running on http://localhost:3000

### 3. Test the System

**Open browser and visit:**
1. **Frontend**: http://localhost:3000
2. **Backend Health Check**: http://localhost:5000/health
3. **Login Page**: http://localhost:3000/login

**Admin Login Credentials:**
- Email: `admin@cybersecurity.dev`
- Password: `ChangeThisPassword123!`

## Quick Commands Summary

### Backend (Command Prompt 1):
```cmd
cd "C:\Users\Pc\Desktop\my project\cybersecurity-backend"
npx prisma generate
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npm run dev
```

### Frontend (Command Prompt 2):
```cmd
cd "C:\Users\Pc\Desktop\my project\portfolio-website"
npm install
npm run dev
```

## Troubleshooting

### If "prisma is not recognized":
- Make sure you're in the correct directory
- Use `npx prisma` not just `prisma`
- Check if node_modules exists

### If database errors:
- Delete `dev.db` file and `prisma/migrations` folder
- Run setup commands again

### If port already in use:
- Change port in backend `.env` file
- Or kill process using port 5000/3000

## System Features

### ✅ Working Features:
1. **Portfolio Website** - Modern cybersecurity-themed design
2. **Authentication** - Login/Logout with JWT
3. **Admin Panel** - Content management at `/admin`
4. **File Upload** - Upload videos, PDFs, images
5. **Content Display** - Courses and resources on home page
6. **Database** - SQLite with sample data
7. **Security** - JWT authentication, input validation

### Access Points:
- **Home**: http://localhost:3000
- **Login**: http://localhost:3000/login
- **Admin**: http://localhost:3000/admin (after login)
- **Resources**: http://localhost:3000/resources (after login)
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## File Upload Test

1. Login as admin
2. Go to http://localhost:3000/admin/upload
3. Upload a test file (PDF or image under 50MB)
4. Check home page "Content" section to see uploaded file

## Need Help?

If commands don't work:
1. Check you're in the right directory
2. Use Command Prompt, not PowerShell
3. Run commands one by one
4. Check for error messages

## Success Message

When both servers are running:
```
✅ Backend: http://localhost:5000
✅ Frontend: http://localhost:3000
✅ Database: SQLite (dev.db)
✅ Admin: admin@cybersecurity.dev / ChangeThisPassword123!
```

Your cybersecurity training platform is now ready! 🚀