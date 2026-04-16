"use client"

import { motion } from 'framer-motion'
import { Heart, ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Footer() {
  const scrollToTop = () => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') {
      return
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative border-t border-gray-800">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent" />

      <div className="relative container-padding py-12">
        <div className="flex flex-col md:flex-row justify-between items-center">
          {/* Logo and copyright */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-6 md:mb-0"
          >
            <div className="flex items-center space-x-2 mb-2">
              <div className="h-6 w-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
              <span className="text-lg font-bold gradient-text">Aniket Kumar</span>
            </div>
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} All rights reserved.
            </p>
          </motion.div>

          {/* Navigation links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap justify-center gap-6 mb-6 md:mb-0"
          >
            {['Home', 'About', 'Projects', 'Contact'].map((item) => (
              <button
                key={item}
                onClick={() => {
                  // Check if we're in a browser environment
                  if (typeof window === 'undefined' || typeof document === 'undefined') {
                    return
                  }
                  
                  const targetId = item.toLowerCase()
                  const element = document.getElementById(targetId)
                  
                  if (element) {
                    // Calculate the offset for fixed navbar (navbar height + some padding)
                    const navbarHeight = 80 // Approximate navbar height in pixels
                    const elementPosition = element.getBoundingClientRect().top
                    const offsetPosition = elementPosition + window.pageYOffset - navbarHeight
                    
                    // Use window.scrollTo for better control
                    window.scrollTo({
                      top: offsetPosition,
                      behavior: 'smooth'
                    })
                    
                    // Update URL hash
                    window.location.hash = `#${targetId}`
                  }
                }}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                {item}
              </button>
            ))}
            <a
              href="#"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Terms of Service
            </a>
          </motion.div>

          {/* Back to top button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Button
              onClick={scrollToTop}
              variant="ghost"
              size="icon"
              className="rounded-full glass-effect"
            >
              <ArrowUp className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>

        {/* Divider */}
        <div className="my-8 border-t border-gray-800" />

        {/* Bottom section */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm text-gray-500 mb-4 md:mb-0"
          >
            Built with <Heart className="inline h-3 w-3 text-red-500" /> using Next.js,
            TypeScript, Tailwind CSS, and Framer Motion.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex items-center space-x-4"
          >
            <a
              href="https://github.com/ak0r32"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Twitter
            </a>
          </motion.div>
        </div>
      </div>
    </footer>
  )
}