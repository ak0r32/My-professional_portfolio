# Portfolio Website

A modern, production-ready portfolio website built with Next.js 14, TypeScript, Tailwind CSS, and Framer Motion. Features a premium Silicon Valley aesthetic with smooth animations and glassmorphism effects.

## 🚀 Features

- **Modern Stack**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Premium Design**: Dark theme with glassmorphism, gradient effects, and smooth animations
- **Responsive**: Mobile-first responsive design
- **Performance**: Optimized for speed and SEO
- **Animations**: Framer Motion for smooth transitions and micro-interactions
- **Components**: Reusable component architecture with shadcn/ui
- **Accessibility**: ARIA labels, semantic HTML, keyboard navigation

## 📁 Project Structure

```
portfolio-website/
├── app/                    # Next.js app router pages
│   ├── globals.css        # Global styles and Tailwind
│   ├── layout.tsx         # Root layout with metadata
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── layout/           # Layout components (Navbar, Footer)
│   ├── sections/         # Page sections (Hero, About, etc.)
│   ├── ui/              # Reusable UI components
│   └── providers/       # Context providers
├── lib/                  # Utility functions
├── public/              # Static assets
└── styles/              # Additional styles
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Font**: Inter
- **Theming**: next-themes

## 🚀 Quick Installation

### For Windows Users:
1. **Run the installation script** (easiest method):
   ```powershell
   # In PowerShell
   .\install.ps1
   
   # Or in Command Prompt
   install.bat
   ```

2. **If scripts fail**, manual installation:
   ```powershell
   # Fix execution policy if needed (run as Administrator):
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   
   # Then install:
   npm install
   ```

### For macOS/Linux Users:
```bash
cd portfolio-website
npm install
```

### Alternative Package Managers:
```bash
# Using yarn
yarn install

# Using pnpm
pnpm install
```

## 🚀 Getting Started

1. **Install dependencies** (see above)
2. **Run development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```
3. **Open** [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎨 Customization

### Update Personal Information

1. **Metadata**: Update `app/layout.tsx` with your information
2. **Content**: Modify component files in `components/sections/`
3. **Projects**: Update projects data in `components/sections/projects-section.tsx`
4. **Skills**: Update skills in `components/sections/about-section.tsx`

### Styling

- **Colors**: Update CSS variables in `app/globals.css`
- **Theme**: Modify `tailwind.config.ts` for custom design tokens
- **Animations**: Adjust Framer Motion animations in components

## 🚀 Deployment

### Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/portfolio-website)

1. Push your code to GitHub
2. Import your repository on Vercel
3. Vercel will automatically detect Next.js and deploy

### Netlify

1. Build command: `npm run build`
2. Publish directory: `.next`

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px  
- **Desktop**: > 1024px

## 🎯 Performance

- **Lighthouse Score**: 95+ (Performance, Accessibility, SEO, Best Practices)
- **Bundle Size**: Optimized with Next.js automatic code splitting
- **Images**: Optimized with Next.js Image component
- **Fonts**: Self-hosted with `next/font`

## 🔧 Development

### Code Quality

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Husky for git hooks

### Component Architecture

- Atomic design principles
- Reusable UI components
- Compound components pattern
- Custom hooks for logic reuse

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Lucide Icons](https://lucide.dev/)

---

Built with ❤️ by [Your Name]