"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Menu, X, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'

// Scroll progress indicator component
const ScrollProgressIndicator = () => {
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return
    }

    const updateScrollProgress = () => {
      const scrollTop = window.scrollY
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0
      setScrollProgress(progress)
    }

    window.addEventListener('scroll', updateScrollProgress)
    updateScrollProgress() // Initial call
    
    return () => window.removeEventListener('scroll', updateScrollProgress)
  }, [])

  return (
    <motion.div 
      className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 origin-left"
      style={{ scaleX: scrollProgress }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: scrollProgress }}
      transition={{ duration: 0.3 }}
    />
  )
}

const navItems = [
  { name: 'Home', href: '#home', type: 'hash' },
  { name: 'Content', href: '#content', type: 'hash' },
  { name: 'About', href: '#about', type: 'hash' },
  { name: 'Projects', href: '#projects', type: 'hash' },
  { name: 'Resources', href: '/resources', type: 'page' },
  { name: 'Contact', href: '#contact', type: 'hash' },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') {
      return
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {/* Scroll progress indicator */}
      <ScrollProgressIndicator />
      
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`transition-all duration-300 ${
          scrolled ? 'glass-effect py-3' : 'py-5'
        } ${scrolled ? 'bg-gray-900/80 backdrop-blur-md' : 'bg-transparent'}`}
      >
        <div className="container-padding">
          <div className="flex items-center justify-between">
            {/* Logo with profile photo */}
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <motion.div
                animate={{ 
                  y: [0, -5, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="relative h-10 w-10 rounded-full overflow-hidden border-2 border-white/20"
              >
                <Image
                  src="/profile-image.jpg"
                  alt="Aniket Kumar"
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                  style={{ objectPosition: 'center 40%' }}
                  priority
                />
              </motion.div>
              <div>
                <span className="text-xl font-bold gradient-text">Aniket Kumar</span>
                <p className="text-xs text-gray-400">Cybersecurity Specialist</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => {
                if (item.type === 'page') {
                  return (
                    <motion.a
                      key={item.name}
                      href={item.href}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="text-sm font-medium text-gray-300 hover:text-white transition-colors relative group"
                    >
                      {item.name}
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 group-hover:w-full transition-all duration-300" />
                    </motion.a>
                  )
                } else {
                  return (
                    <motion.a
                      key={item.name}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault()
                        const targetId = item.href.replace('#', '')
                        const element = document.getElementById(targetId)
                        if (element) {
                          const yOffset = -80
                          const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset
                          window.scrollTo({ top: y, behavior: 'smooth' })
                        }
                      }}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="text-sm font-medium text-gray-300 hover:text-white transition-colors relative group cursor-pointer"
                    >
                      {item.name}
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 group-hover:w-full transition-all duration-300" />
                    </motion.a>
                  )
                }
              })}

              {/* CTA Button */}
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 0 0 rgba(59, 130, 246, 0.7)",
                    "0 0 0 10px rgba(59, 130, 246, 0)",
                    "0 0 0 0 rgba(59, 130, 246, 0)"
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 3
                }}
              >
                <a href="#contact">
                  <Button
                    variant="default"
                    size="sm"
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 relative overflow-hidden"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-full transition-transform duration-1000" />
                    <Mail className="mr-2 h-4 w-4" />
                    Contact Me
                  </Button>
                </a>
              </motion.div>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg glass-effect"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden mt-4 p-4 rounded-xl glass-card"
            >
              <div className="flex flex-col space-y-4">
                {navItems.map((item) => {
                  if (item.type === 'page') {
                    return (
                      <a
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className="text-sm font-medium text-gray-300 hover:text-white transition-colors py-2"
                      >
                        {item.name}
                      </a>
                    )
                  } else {
                    return (
                      <a
                        key={item.name}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault()
                          const targetId = item.href.replace('#', '')
                          const element = document.getElementById(targetId)
                          if (element) {
                            const yOffset = -80
                            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset
                            window.scrollTo({ top: y, behavior: 'smooth' })
                          }
                          setIsOpen(false)
                        }}
                        className="text-sm font-medium text-gray-300 hover:text-white transition-colors py-2 text-left cursor-pointer"
                      >
                        {item.name}
                      </a>
                    )
                  }
                })}
                
                {/* Mobile CTA Button */}
                <a href="#contact" onClick={() => setIsOpen(false)}>
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 mt-4"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Contact Me
                  </Button>
                </a>
              </div>
            </motion.div>
          )}
        </div>
      </motion.nav>
    </div>
  )
}