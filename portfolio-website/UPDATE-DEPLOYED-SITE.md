# 🔄 How to Update Your Deployed Site

## Quick Answer

After making changes to your code, simply run:
```bash
deploy-vercel.bat
```

That's it! Vercel will automatically rebuild and deploy your changes.

---

## Complete Workflow

### Step 1: Make Your Changes Locally

Edit any files you want:
- Add new features
- Fix bugs
- Update content
- Change styling
- Add new sections

### Step 2: Test Locally

```bash
# Start development server
npm run dev

# Test your changes at http://localhost:3000
```

Make sure everything works!

### Step 3: Test Production Build

```bash
# Build and test production version
test-production.bat
```

This ensures your changes work in production mode.

### Step 4: Deploy Updates

```bash
# Deploy to production
deploy-vercel.bat
```

Your changes will be live in 1-2 minutes!

---

## Automatic Deployment (Recommended)

### Setup Git + Vercel Auto-Deploy

Once you connect your Git repository to Vercel, every push automatically deploys!

#### One-Time Setup:

1. **Initialize Git (if not already done)**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Create GitHub Repository**
   - Go to https://github.com/new
   - Create a new repository
   - Don't initialize with README (you already have one)

3. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git branch -M main
   git push -u origin main
   ```

4. **Connect to Vercel**
   - Go to https://vercel.com/dashboard
   - Click "Import Project"
   - Select your GitHub repository
   - Click "Deploy"

#### After Setup:

Every time you push to GitHub, Vercel automatically deploys!

```bash
# Make changes
# Test locally
npm run dev

# Commit changes
git add .
git commit -m "Added new feature"

# Push to GitHub (auto-deploys!)
git push
```

**That's it!** Your site updates automatically! 🎉

---

## Manual Deployment Workflow

If you prefer manual control:

### Option 1: Vercel CLI (Quick)
```bash
# After making changes
deploy-vercel.bat
```

### Option 2: Vercel Dashboard
1. Go to https://vercel.com/dashboard
2. Select your project
3. Click "Deployments"
4. Click "Redeploy"

---

## Common Update Scenarios

### 1. Update Text Content

**Example:** Change your bio, update experience

```bash
# 1. Edit the file
# components/sections/about-section.tsx

# 2. Test locally
npm run dev

# 3. Deploy
deploy-vercel.bat
```

**Time:** 2-3 minutes

---

### 2. Add New Section

**Example:** Add a "Blog" section

```bash
# 1. Create new component
# components/sections/blog-section.tsx

# 2. Add to main page
# app/page.tsx

# 3. Test locally
npm run dev

# 4. Test production build
test-production.bat

# 5. Deploy
deploy-vercel.bat
```

**Time:** 5-10 minutes

---

### 3. Update Images

**Example:** Change profile photo

```bash
# 1. Replace image in /public/profile-image.jpg

# 2. Test locally
npm run dev

# 3. Deploy
deploy-vercel.bat
```

**Time:** 2 minutes

---

### 4. Add New Feature

**Example:** Add a newsletter signup

```bash
# 1. Create new component
# components/newsletter-signup.tsx

# 2. Add API route (if needed)
# app/api/newsletter/route.ts

# 3. Test locally
npm run dev

# 4. Test production build
test-production.bat

# 5. Deploy
deploy-vercel.bat
```

**Time:** 10-15 minutes

---

### 5. Update Dependencies

**Example:** Update packages

```bash
# 1. Update packages
npm update

# 2. Test locally
npm run dev

# 3. Test production build
test-production.bat

# 4. Deploy
deploy-vercel.bat
```

**Time:** 5 minutes

---

## Best Practices

### ✅ Always Do:
1. **Test locally first** - Run `npm run dev`
2. **Test production build** - Run `test-production.bat`
3. **Check for errors** - Look at console (F12)
4. **Commit to Git** - Keep version history
5. **Deploy** - Run `deploy-vercel.bat`

### ❌ Never Do:
1. Deploy without testing
2. Edit files directly on server
3. Skip production build test
4. Forget to commit changes
5. Deploy with console errors

---

## Rollback (Undo Changes)

If something goes wrong after deployment:

### Option 1: Vercel Dashboard (Instant)
1. Go to https://vercel.com/dashboard
2. Select your project
3. Click "Deployments"
4. Find previous working deployment
5. Click "..." → "Promote to Production"

**Your site reverts instantly!**

### Option 2: Git Revert
```bash
# Revert last commit
git revert HEAD

# Push to trigger auto-deploy
git push
```

---

## Development Workflow

### Recommended Daily Workflow:

```bash
# Morning: Start development
npm run dev

# Make changes throughout the day
# Test as you go

# Before lunch: Commit progress
git add .
git commit -m "Work in progress"

# End of day: Deploy if ready
test-production.bat
deploy-vercel.bat

# Or push to Git for auto-deploy
git push
```

---

## Environment Variables

### Adding New Environment Variables:

1. **Add to `.env.production`** (local)
   ```env
   NEW_API_KEY=your-key-here
   ```

2. **Add to Vercel Dashboard**
   - Go to Project Settings → Environment Variables
   - Add: `NEW_API_KEY` = `your-key-here`
   - Click "Save"

3. **Redeploy**
   ```bash
   deploy-vercel.bat
   ```

**Note:** Environment variable changes require redeployment!

---

## Preview Deployments

### Test Changes Before Production:

```bash
# Deploy to preview URL (not production)
vercel

# Test at the preview URL
# If good, promote to production
vercel --prod
```

This lets you test changes on a live URL without affecting your production site!

---

## Deployment Checklist

Before every deployment:

- [ ] Changes tested locally (`npm run dev`)
- [ ] Production build tested (`test-production.bat`)
- [ ] No console errors
- [ ] All features work
- [ ] Mobile responsive checked
- [ ] Changes committed to Git
- [ ] Ready to deploy!

Then run:
```bash
deploy-vercel.bat
```

---

## Quick Reference Commands

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run start                  # Start production server

# Testing
test-production.bat            # Test production build

# Deployment
deploy-vercel.bat              # Deploy to production
vercel                         # Deploy to preview
vercel --prod                  # Deploy to production

# Git
git add .                      # Stage changes
git commit -m "message"        # Commit changes
git push                       # Push (auto-deploys if connected)
```

---

## Example: Adding a New Feature

Let's say you want to add a "Testimonials" section:

### Step-by-Step:

1. **Create the component**
   ```bash
   # Create: components/sections/testimonials-section.tsx
   ```

2. **Add to main page**
   ```typescript
   // app/page.tsx
   import { TestimonialsSection } from '@/components/sections/testimonials-section'
   
   export default function Home() {
     return (
       <main>
         <HeroSection />
         <AboutSection />
         <TestimonialsSection />  {/* NEW */}
         <ProjectsSection />
         <ContactSection />
       </main>
     )
   }
   ```

3. **Test locally**
   ```bash
   npm run dev
   # Visit http://localhost:3000
   # Check the new section works
   ```

4. **Test production**
   ```bash
   test-production.bat
   ```

5. **Commit changes**
   ```bash
   git add .
   git commit -m "Added testimonials section"
   ```

6. **Deploy**
   ```bash
   deploy-vercel.bat
   ```

7. **Verify live site**
   - Visit your live URL
   - Check new section appears
   - Test on mobile

**Done!** New feature is live! 🎉

---

## Troubleshooting Updates

### Build Fails After Changes?

1. **Check error message**
   ```bash
   npm run build
   # Read the error carefully
   ```

2. **Common issues:**
   - Syntax error → Fix the code
   - Missing import → Add the import
   - Type error → Fix TypeScript types
   - Missing dependency → Run `npm install`

3. **Fix and retry**
   ```bash
   npm run dev  # Test fix
   deploy-vercel.bat  # Deploy again
   ```

### Deployment Succeeds But Site Broken?

1. **Check browser console** (F12)
2. **Check Vercel logs**
   - Go to Vercel Dashboard
   - Click "Deployments"
   - Click latest deployment
   - Check "Build Logs" and "Function Logs"

3. **Common issues:**
   - Missing environment variables
   - API route errors
   - Image path issues

4. **Fix and redeploy**

---

## Summary

### To Update Your Site:

1. Make changes locally
2. Test with `npm run dev`
3. Test production with `test-production.bat`
4. Deploy with `deploy-vercel.bat`

### For Automatic Updates:

1. Connect Git to Vercel (one-time setup)
2. Make changes
3. Push to Git
4. Vercel auto-deploys!

**It's that simple! 🚀**

---

## Need Help?

- **Vercel Docs**: https://vercel.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Check build logs** in Vercel Dashboard
- **Test locally first** to catch errors early

---

## Pro Tips

💡 **Use Git branches** for big features
💡 **Test on preview URLs** before production
💡 **Keep dependencies updated** regularly
💡 **Monitor Vercel analytics** for issues
💡 **Set up automatic deployments** for convenience

---

**You can now update your site anytime! 🎉**
