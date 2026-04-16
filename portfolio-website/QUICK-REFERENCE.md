# 🚀 Quick Reference Card

## Daily Workflow

### Making Changes

```bash
# 1. Start development
npm run dev

# 2. Make your changes
# Edit files, add features, fix bugs

# 3. Test locally
# Visit http://localhost:3000

# 4. Deploy when ready
deploy-vercel.bat
```

---

## Essential Commands

### Development
```bash
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Check code quality
```

### Testing
```bash
test-production.bat      # Test production build locally
check-deployment-ready.bat  # Check if ready to deploy
```

### Deployment
```bash
deploy-vercel.bat        # Deploy to production
update-and-deploy.bat    # Guided update workflow
```

### Git
```bash
git add .                           # Stage all changes
git commit -m "Your message"        # Commit changes
git push                            # Push to remote (auto-deploys if connected)
git-commit-and-deploy.bat          # Guided Git workflow
```

---

## Update Workflow

### Quick Update (2 minutes)
```bash
# 1. Make changes
# 2. Test
npm run dev

# 3. Deploy
deploy-vercel.bat
```

### Full Update (5 minutes)
```bash
# 1. Make changes
# 2. Test locally
npm run dev

# 3. Test production
test-production.bat

# 4. Commit to Git
git add .
git commit -m "Added new feature"

# 5. Deploy
deploy-vercel.bat
```

### Automatic Update (with Git)
```bash
# 1. Make changes
# 2. Test
npm run dev

# 3. Push (auto-deploys!)
git add .
git commit -m "Update"
git push
```

---

## Common Tasks

### Update Text Content
```bash
# Edit file → Test → Deploy
npm run dev
deploy-vercel.bat
```

### Add New Section
```bash
# Create component → Add to page → Test → Deploy
npm run dev
test-production.bat
deploy-vercel.bat
```

### Change Images
```bash
# Replace image in /public/ → Deploy
deploy-vercel.bat
```

### Update Dependencies
```bash
npm update
npm run dev
deploy-vercel.bat
```

---

## File Locations

### Content
- **About Section**: `components/sections/about-section.tsx`
- **Contact Section**: `components/sections/contact-section.tsx`
- **Hero Section**: `components/sections/hero-section.tsx`
- **Projects**: `components/sections/projects-section.tsx`

### Configuration
- **Next.js Config**: `next.config.js`
- **Environment**: `.env.production`
- **Vercel Config**: `vercel.json`

### Assets
- **Images**: `/public/`
- **Profile Image**: `/public/profile-image.jpg`
- **CV/Resume**: `/public/Aniket-Kumar-CV.pdf`

---

## Troubleshooting

### Build Fails?
```bash
# Clear cache and rebuild
rmdir /s /q .next
npm install
npm run build
```

### Site Broken After Deploy?
1. Check browser console (F12)
2. Check Vercel logs (Dashboard → Deployments)
3. Rollback: Vercel Dashboard → Previous Deployment → Promote

### Need to Undo Changes?
```bash
# Revert last commit
git revert HEAD
git push

# Or rollback in Vercel Dashboard
```

---

## Environment Variables

### Add New Variable:
1. Add to `.env.production` (local)
2. Add to Vercel Dashboard (Settings → Environment Variables)
3. Redeploy: `deploy-vercel.bat`

---

## Vercel Dashboard

**URL**: https://vercel.com/dashboard

### Quick Actions:
- View deployments
- Check logs
- Add environment variables
- Setup custom domain
- Rollback to previous version

---

## Git Setup (One-Time)

```bash
# Initialize Git
git init

# Create GitHub repo at https://github.com/new

# Connect and push
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git add .
git commit -m "Initial commit"
git push -u origin main

# Connect to Vercel
# Go to Vercel Dashboard → Import Project → Select GitHub repo
```

After setup, every `git push` auto-deploys! 🎉

---

## Scripts Reference

| Script | Purpose |
|--------|---------|
| `check-deployment-ready.bat` | Verify project is ready |
| `test-production.bat` | Test production build |
| `build-production.bat` | Build for production |
| `deploy-vercel.bat` | Deploy to Vercel |
| `update-and-deploy.bat` | Guided update workflow |
| `git-commit-and-deploy.bat` | Git + deploy workflow |
| `restart-dev.bat` | Restart dev server |

---

## Documentation

| File | Content |
|------|---------|
| `DEPLOY-NOW.md` | Quick deployment guide |
| `DEPLOYMENT-GUIDE.md` | Complete deployment guide |
| `UPDATE-DEPLOYED-SITE.md` | How to update after deployment |
| `PRE-DEPLOYMENT-CHECKLIST.md` | Pre-deployment checklist |
| `DEPLOYMENT-SUMMARY.md` | Overview and summary |

---

## Support Links

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Framer Motion**: https://www.framer.com/motion

---

## Pro Tips

💡 Always test locally before deploying  
💡 Use Git for version control  
💡 Setup auto-deploy for convenience  
💡 Check Vercel logs if issues occur  
💡 Keep dependencies updated  
💡 Use preview deployments for testing  

---

## Emergency Rollback

**If something breaks:**

1. Go to https://vercel.com/dashboard
2. Click your project
3. Click "Deployments"
4. Find last working deployment
5. Click "..." → "Promote to Production"

**Site restored instantly!** ✅

---

## Quick Checklist

Before deploying:
- [ ] Tested locally
- [ ] No console errors
- [ ] Production build works
- [ ] Changes committed to Git
- [ ] Ready to deploy!

---

**Keep this file handy for quick reference! 📌**
