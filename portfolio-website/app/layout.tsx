import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { ErrorBoundary } from '@/components/error-boundary'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Aniket Kumar | Cybersecurity Specialist',
  description: 'Cybersecurity Specialist focused on threat detection, system hardening, and security architecture. I help organizations build secure digital ecosystems that withstand modern cyber threats.',
  keywords: ['cybersecurity', 'security specialist', 'threat detection', 'system hardening', 'security architecture', 'cyber defense', 'security training'],
  authors: [{ name: 'Aniket Kumar' }],
  creator: 'Aniket Kumar',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://aniketkumar.dev',
    title: 'Aniket Kumar | Cybersecurity Specialist',
    description: 'Cybersecurity Specialist focused on threat detection, system hardening, and security architecture.',
    siteName: 'Aniket Kumar Cybersecurity Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aniket Kumar | Cybersecurity Specialist',
    description: 'Cybersecurity Specialist focused on threat detection, system hardening, and security architecture.',
    creator: '@ak0r32',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} gradient-bg-animated min-h-screen`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative min-h-screen">
            {/* Animated gradient background */}
            <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-gray-900 via-black to-gray-900">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]"></div>
              <div className="absolute left-1/2 top-0 -translate-x-1/2">
                <div className="h-[500px] w-[1000px] bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 blur-3xl"></div>
              </div>
            </div>
            
            <Navbar />
            <ErrorBoundary>
              <main className="relative z-10">
                {children}
              </main>
            </ErrorBoundary>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}