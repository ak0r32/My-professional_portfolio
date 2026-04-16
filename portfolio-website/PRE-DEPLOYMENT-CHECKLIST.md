# Pre-Deployment Checklist

## ✅ Before You Deploy

### 1. Update Personal Information
- [ ] Update email in `components/sections/contact-section.tsx`
- [ ] Update GitHub link in footer and navbar
- [ ] Update LinkedIn link
- [ ] Update Twitter/X link
- [ ] Update Signal username
- [ ] Update location information
- [ ] Add your CV/Resume PDF to `/public/Aniket-Kumar-CV.pdf`

### 2. Update Images
- [ ] Add your profile image to `/public/profile-image.jpg`
- [ ] Add cybersecurity tools image to `/public/cybersecurity-tools.jpg`
- [ ] Verify all images load correctly

### 3. Content Review
- [ ] Review all text content for accuracy
- [ ] Check experience years (currently 3+ years)
- [ ] Verify project descriptions
- [ ] Update course information if needed
- [ ] Check all statistics (200+ Systems Secured, etc.)

### 4. Security Configuration
- [ ] Generate strong JWT_SECRET (min 32 characters)
- [ ] Generate strong CSRF_SECRET (min 32 characters)
- [ ] Update `.env.production` with real values
- [ ] Never commit `.env` files to Git
- [ ] Verify CSP headers in `next.config.js`

### 5. Test Everything Locally
```bash
# Build for production
npm run build

# Test production build
npm run start
```

- [ ] Homepage loads
- [ ] All navigation works (Home, Content, About, Projects, Contact)
- [ ] Contact form submits successfully
- [ ] Images load properly
- [ ] Mobile responsive
- [ ] No console errors
- [ ] All links work

### 6. Performance Check
- [ ] Images are optimized
- [ ] No unnecessary console.logs
- [ ] Build completes without errors
- [ ] Page loads quickly

### 7. SEO & Meta Tags
- [ ] Update meta description in `app/layout.tsx`
- [ ] Update Open Graph tags
- [ ] Update Twitter card tags
- [ ] Verify page title

---

## 🚀 Deployment Steps

### Recommended: Vercel (Easiest)

1. **Run the deployment script**
   ```bash
   deploy-vercel.bat
   ```

2. **Or manually:**
   ```bash
   npm install -g vercel
   vercel login
   vercel --prod
   ```

3. **Add Environment Variables in Vercel Dashboard**
   - Go to: Project Settings → Environment Variables
   - Add: `JWT_SECRET`
   - Add: `CSRF_SECRET`

4. **Done!** Your site is live with HTTPS

---

## 📋 Post-Deployment

### Immediate Checks
- [ ] Visit your live site
- [ ] Test contact form
- [ ] Check all pages load
- [ ] Test on mobile device
- [ ] Verify HTTPS is working
- [ ] Check browser console for errors

### SEO Setup
- [ ] Submit to Google Search Console
- [ ] Submit sitemap
- [ ] Verify robots.txt
- [ ] Test social media sharing

### Monitoring
- [ ] Setup uptime monitoring
- [ ] Setup error tracking (optional: Sentry)
- [ ] Setup analytics (optional: Google Analytics)

---

## 🔒 Security Reminders

1. **Never share your environment variables**
2. **Use strong, unique secrets**
3. **Keep dependencies updated**: `npm audit`
4. **Monitor for security issues**
5. **Regular backups**

---

## 📞 Need Help?

If deployment fails:
1. Check build logs for errors
2. Verify all environment variables are set
3. Test production build locally first
4. Check the DEPLOYMENT-GUIDE.md for detailed instructions

---

## Quick Commands

```bash
# Build for production
npm run build

# Test production locally
npm run start

# Deploy to Vercel
vercel --prod

# Check for security issues
npm audit

# Update dependencies
npm update
```

---

## ✨ You're Ready!

Once you've checked all items above, run:
```bash
deploy-vercel.bat
```

Your portfolio will be live in minutes! 🎉
