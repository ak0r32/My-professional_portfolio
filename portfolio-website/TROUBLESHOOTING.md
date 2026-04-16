# Troubleshooting Guide

## 🚨 Common Installation Issues & Solutions

### **Issue 1: Version Conflicts (ERESOLVE)**
```
npm error ERESOLVE could not resolve
npm error Conflicting peer dependency
```

**Solution A: Use --legacy-peer-deps**
```bash
npm install --legacy-peer-deps
```

**Solution B: Clean install**
```bash
# Run the clean installation script
.\clean-install.ps1  # PowerShell
# OR
clean-install.bat    # Command Prompt
```

**Solution C: Use yarn**
```bash
# Install yarn globally
npm install -g yarn

# Then use yarn
yarn install
```

### **Issue 2: Execution Policy (Windows)**
```
npm: File cannot be loaded because running scripts is disabled
```

**Solution:**
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then try installation again
npm install
```

### **Issue 3: Cache Problems**
```
Various strange errors during installation
```

**Solution: Clear cache and retry**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 🛠️ Quick Fix Commands

### **For Most Issues:**
```bash
# 1. Clean everything
rm -rf node_modules package-lock.json

# 2. Clear cache
npm cache clean --force

# 3. Install with legacy peer deps
npm install --legacy-peer-deps
```

### **If That Doesn't Work:**
```bash
# Use yarn instead
npm install -g yarn
yarn install
yarn dev
```

### **Last Resort:**
```bash
# Force install ignoring all warnings
npm install --force
```

## 📋 Step-by-Step Recovery

### **Step 1: Complete Cleanup**
```bash
# Remove all installation files
rm -rf node_modules
rm -f package-lock.json
rm -f yarn.lock
rm -f pnpm-lock.yaml
```

### **Step 2: Clear Cache**
```bash
npm cache clean --force
```

### **Step 3: Fresh Install**
```bash
# Try in this order:
npm install --legacy-peer-deps

# If that fails:
yarn install

# If that fails:
pnpm install
```

## 🔧 Package Manager Comparison

### **npm (Node Package Manager)**
```bash
# Standard
npm install

# With legacy peer deps (fixes version conflicts)
npm install --legacy-peer-deps

# Force install
npm install --force
```

### **yarn (Alternative)**
```bash
# Install yarn globally
npm install -g yarn

# Use yarn
yarn install
yarn dev
```

### **pnpm (Fast Alternative)**
```bash
# Install pnpm globally
npm install -g pnpm

# Use pnpm
pnpm install
pnpm dev
```

## 🎯 Specific Error Solutions

### **Error: "@typescript-eslint" version conflicts**
**Cause:** Incompatible versions between plugin and parser

**Fix:**
```json
// In package.json, ensure these match:
"@typescript-eslint/eslint-plugin": "^6.0.0",
"@typescript-eslint/parser": "^6.0.0"
```

### **Error: "ESLint 8.57.1 is deprecated"**
**Cause:** Using an old ESLint version

**Fix:** Already fixed in package.json (using 8.56.0)

### **Error: "Could not find module"**
**Cause:** Missing or corrupted node_modules

**Fix:**
```bash
rm -rf node_modules
npm install
```

## ✅ Verification Steps

After installation, verify everything works:

### **1. Check Installation**
```bash
npm list --depth=0
```
Should show all packages without errors.

### **2. Check TypeScript**
```bash
npx tsc --noEmit
```
Should show no TypeScript errors.

### **3. Start Development Server**
```bash
npm run dev
```
Should start on http://localhost:3000

### **4. Test Build**
```bash
npm run build
```
Should build successfully for production.

## 🚀 Quick Start Commands

### **One-Liner Fix (Copy & Paste):**
```bash
rm -rf node_modules package-lock.json && npm cache clean --force && npm install --legacy-peer-deps
```

### **For Windows PowerShell:**
```powershell
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue; npm cache clean --force; npm install --legacy-peer-deps
```

### **For Windows CMD:**
```batch
rmdir /s /q node_modules
del package-lock.json
npm cache clean --force
npm install --legacy-peer-deps
```

## 📞 Still Having Issues?

### **Try These in Order:**
1. **Run clean-install scripts** (provided in project)
2. **Use different package manager** (yarn or pnpm)
3. **Check Node.js version** (`node --version` should be 18+)
4. **Update npm** (`npm install -g npm@latest`)
5. **Check disk space** (need at least 500MB free)

### **Common Culprits:**
- **Antivirus software** blocking npm
- **Corporate firewall** blocking npm registry
- **Outdated Node.js** version
- **Corrupted npm cache**

## 🎉 Success Verification

If you see this, you're good to go:
```
✅ Compiled successfully
✅ Ready on http://localhost:3000
✅ No TypeScript errors
✅ ESLint passes
```

The portfolio website will be fully functional with:
- Smooth animations
- Responsive design
- Working contact form
- All sections displaying correctly

---

**Remember:** The npm warnings about deprecated packages are normal and don't affect functionality. Your portfolio will work perfectly! 🚀