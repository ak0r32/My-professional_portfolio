# Installation Instructions

## Quick Start

### For Windows Users:

1. **Option A (Recommended)**: Run the installation script
   ```bash
   # In PowerShell (right-click, Run as Administrator if needed)
   .\install.ps1
   
   # Or using Command Prompt
   install.bat
   ```

2. **Option B**: Manual installation
   ```bash
   # First, fix execution policy if needed (run PowerShell as Administrator):
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   
   # Then install dependencies:
   npm install
   
   # Or use yarn if npm fails:
   yarn install
   
   # Or use pnpm:
   pnpm install
   ```

### For macOS/Linux Users:
```bash
# Navigate to project folder
cd portfolio-website

# Install dependencies
npm install

# Or use yarn
yarn install

# Or use pnpm
pnpm install
```

## Common Issues & Solutions

### 1. **Execution Policy Error (Windows)**
```
npm: File cannot be loaded because running scripts is disabled on this system
```
**Solution:**
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 2. **Node.js Version Too Old**
Ensure you have Node.js 18+ installed:
```bash
node --version
```
**Solution:** Download from [nodejs.org](https://nodejs.org/)

### 3. **Package Installation Fails**
Try clearing npm cache:
```bash
npm cache clean --force
npm install
```

### 4. **Alternative Package Managers**
If npm fails, try:
```bash
# Install yarn globally
npm install -g yarn

# Then use yarn
yarn install
```

## Starting the Development Server

After successful installation:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

The site will be available at: [http://localhost:3000](http://localhost:3000)

## Build for Production
```bash
npm run build
npm run start
```

## Project Structure
```
portfolio-website/
├── app/                    # Next.js app router
├── components/            # React components
├── public/               # Static files
├── package.json          # Dependencies
├── tailwind.config.ts    # Tailwind configuration
└── README.md            # Project documentation
```

## Dependencies Installed
- **Next.js 14** - React framework
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **shadcn/ui** - UI components

## Need Help?
If installation still fails:
1. Check Node.js version (`node --version`)
2. Try different package manager (yarn/pnpm)
3. Clear npm cache: `npm cache clean --force`
4. Delete `node_modules` and `package-lock.json` and retry

## Verification
After installation, check if dependencies are installed:
```bash
npm list --depth=0
```

You should see all packages listed without errors.