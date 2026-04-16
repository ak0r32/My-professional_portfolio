import { HeroSection } from '@/components/sections/hero-section'
import { AboutSection } from '@/components/sections/about-section'
import { ProjectsSection } from '@/components/sections/projects-section'
import { ContentSection } from '@/components/sections/content-section'
import { ContactSection } from '@/components/sections/contact-section'
import { SecurityDashboard } from '@/components/sections/security-dashboard'

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <AboutSection />
      <ContentSection />
      <ProjectsSection />
      <SecurityDashboard />
      <ContactSection />
    </main>
  )
}

