# Production Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Variables
Create a `.env.production` file with:
```env
# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
CSRF_SECRET=your-csrf-secret-key-change-this

# Database (if using)
DATABASE_URL=your-database-url

# Email (if using)
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASS=your-password

# API Keys (if needed)
NEXT_PUBLIC_API_URL=https://yourdomain.com
```

### 2. Update Configuration Files

#### Update `next.config.js`
- Verify image domains are correct
- Check CSP headers for production
- Ensure all security headers are enabled

#### Update `package.json`
- Verify all dependencies are installed
- Check scripts are correct

### 3. Security Checklist
- [ ] Change JWT_SECRET to a strong random value
- [ ] Change CSRF_SECRET to a strong random value
- [ ] Update email addresses in contact form
- [ ] Update social media links
- [ ] Remove console.logs (automatic in production)
- [ ] Test all forms and API routes
- [ ] Verify HTTPS is enabled
- [ ] Check CSP headers are working

---

## Deployment Options

### Option 1: Vercel (Recommended - Easiest)

Vercel is the company behind Next.js and provides the best hosting for Next.js apps.

#### Steps:
1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add all variables from `.env.production`

#### Vercel Features:
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Automatic deployments from Git
- ✅ Preview deployments for PRs
- ✅ Zero configuration
- ✅ Free tier available

---

### Option 2: Netlify

#### Steps:
1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Build the project**
   ```bash
   npm run build
   ```

3. **Deploy**
   ```bash
   netlify deploy --prod
   ```

4. **Configure**
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Add environment variables in Netlify dashboard

---

### Option 3: Self-Hosted (VPS/Cloud Server)

#### Requirements:
- Node.js 18+ installed
- PM2 or similar process manager
- Nginx or Apache as reverse proxy
- SSL certificate (Let's Encrypt)

#### Steps:

1. **Build the project locally**
   ```bash
   npm run build
   ```

2. **Upload files to server**
   - Upload entire project folder
   - Or use Git to clone on server

3. **Install dependencies on server**
   ```bash
   npm install --production
   ```

4. **Install PM2**
   ```bash
   npm install -g pm2
   ```

5. **Start the application**
   ```bash
   pm2 start npm --name "portfolio" -- start
   pm2 save
   pm2 startup
   ```

6. **Configure Nginx**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. **Setup SSL with Let's Encrypt**
   ```bash
   sudo certbot --nginx -d yourdomain.com
   ```

---

### Option 4: Docker Deployment

#### Create `Dockerfile`:
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

#### Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
      - CSRF_SECRET=${CSRF_SECRET}
    restart: unless-stopped
```

#### Deploy:
```bash
docker-compose up -d
```

---

## Post-Deployment Steps

### 1. Test Everything
- [ ] Homepage loads correctly
- [ ] All navigation links work
- [ ] Contact form submits successfully
- [ ] Images load properly
- [ ] Mobile responsive design works
- [ ] All sections scroll correctly
- [ ] Security headers are active

### 2. Performance Optimization
- [ ] Enable caching
- [ ] Optimize images
- [ ] Enable compression
- [ ] Setup CDN (if not using Vercel)

### 3. Monitoring
- [ ] Setup error tracking (Sentry)
- [ ] Setup analytics (Google Analytics, Plausible)
- [ ] Monitor uptime
- [ ] Check performance metrics

### 4. SEO
- [ ] Submit sitemap to Google Search Console
- [ ] Verify meta tags
- [ ] Check Open Graph tags
- [ ] Test social media sharing

---

## Quick Deploy Commands

### Build and test locally:
```bash
# Build
npm run build

# Test production build locally
npm run start
```

### Deploy to Vercel (Fastest):
```bash
# One command deployment
vercel --prod
```

### Deploy to Netlify:
```bash
netlify deploy --prod
```

---

## Troubleshooting

### Build Errors
- Clear `.next` folder: `rmdir /s /q .next`
- Clear `node_modules`: `rmdir /s /q node_modules`
- Reinstall: `npm install`
- Rebuild: `npm run build`

### Environment Variables Not Working
- Ensure variables are prefixed with `NEXT_PUBLIC_` for client-side access
- Restart the server after adding variables
- Check Vercel/Netlify dashboard for correct variable names

### Images Not Loading
- Check `next.config.js` image domains
- Verify image paths are correct
- Check CSP headers allow image sources

### API Routes Failing
- Verify environment variables are set
- Check CORS settings
- Verify API route paths

---

## Security Reminders

1. **Never commit `.env` files to Git**
2. **Use strong secrets for JWT and CSRF**
3. **Enable HTTPS in production**
4. **Keep dependencies updated**
5. **Monitor security advisories**
6. **Regular backups**
7. **Rate limiting enabled**
8. **Input validation active**

---

## Support

If you encounter issues:
1. Check build logs
2. Verify environment variables
3. Test locally with production build
4. Check platform-specific documentation
5. Review error messages carefully

---

## Recommended: Vercel Deployment

For the easiest deployment, I recommend Vercel:

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

That's it! Your site will be live with automatic HTTPS, CDN, and continuous deployment.
