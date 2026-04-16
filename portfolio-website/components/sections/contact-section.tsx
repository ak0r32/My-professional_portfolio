"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Send, CheckCircle, Github, Linkedin } from 'lucide-react'
import { Button } from '@/components/ui/button'

const contactMethods = [
  {
    icon: Mail,
    title: 'Email',
    value: 'kumaraniket59141@gmail.com',
    link: 'mailto:kumaraniket59141@gmail.com',
  },
  {
    icon: Phone,
    title: 'Signal',
    value: 'Secure Signal: aniket.cybersec',
    link: 'https://signal.me/',
  },
  {
    icon: MapPin,
    title: 'Location',
    value: 'Remote - Global',
    link: '#',
  },
]

export function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [csrfToken, setCsrfToken] = useState<string>('')
  
  // Dynamic image fetching - Using Picsum Photos API
  const [currentImage, setCurrentImage] = useState({
    src: 'https://picsum.photos/800/600?random=1',
    alt: 'Technical Image',
    title: 'Technology Showcase'
  })
  const [imageKey, setImageKey] = useState(0)
  
  // Fetch new random image every 30 seconds
  useEffect(() => {
    const fetchNewImage = () => {
      // Generate random number to get different images
      const randomId = Math.floor(Math.random() * 1000)
      const timestamp = new Date().getTime()
      
      // Using Picsum Photos - reliable and fast
      setCurrentImage({
        src: `https://picsum.photos/800/600?random=${randomId}&t=${timestamp}`,
        alt: 'Technical Showcase Image',
        title: 'Tech & Innovation'
      })
      
      // Update key to trigger re-render with animation
      setImageKey(prev => prev + 1)
    }
    
    // Fetch new image every 30 seconds
    const interval = setInterval(fetchNewImage, 30000)
    
    // Fetch first image after 5 seconds
    const initialTimeout = setTimeout(fetchNewImage, 5000)
    
    return () => {
      clearInterval(interval)
      clearTimeout(initialTimeout)
    }
  }, [])
  
  // Fetch CSRF token on component mount
  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const response = await fetch('/api/contact/send', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data.csrfToken) {
            setCsrfToken(data.data.csrfToken)
          }
        }
      } catch (error) {
        console.error('Failed to fetch CSRF token:', error)
      }
    }
    
    fetchCsrfToken()
  }, [])
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      // Validate input using Zod schema
      const { contactFormSchema } = await import('@/lib/security/input-validation')
      const validationResult = contactFormSchema.safeParse(formData)
      
      if (!validationResult.success) {
        const errorMessages = validationResult.error.issues.map(issue => issue.message).join(', ')
        throw new Error(`Validation failed: ${errorMessages}`)
      }
      
      // Use local API route instead of external backend
      const response = await fetch('/api/contact/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          ...formData,
          _csrf: csrfToken,
          timestamp: new Date().toISOString(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      setIsSubmitting(false)
      setIsSubmitted(true)
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setIsSubmitted(false)
        setFormData({ name: '', email: '', message: '' })
        // Refresh CSRF token after successful submission
        const fetchNewToken = async () => {
          const tokenResponse = await fetch('/api/contact/send', { method: 'GET' })
          if (tokenResponse.ok) {
            const tokenData = await tokenResponse.json()
            if (tokenData.success && tokenData.data.csrfToken) {
              setCsrfToken(tokenData.data.csrfToken)
            }
          }
        }
        fetchNewToken()
      }, 3000)
    } catch (error) {
      console.error('Error sending message:', error)
      setIsSubmitting(false)
      // Sanitize error message before displaying
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message. Please try again.'
      const sanitizedError = errorMessage.replace(/[<>]/g, '')
      alert(sanitizedError)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  return (
    <div id="contact" className="section-padding">
      <div className="container-padding">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-green-500/10 mb-4">
              <Mail className="h-4 w-4 text-green-400" />
              <span className="text-sm font-medium text-green-400">Secure Your Systems</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Let&apos;s Fortify Your Digital Assets
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Concerned about security? I&apos;d love to help. Send me a message and 
              let&apos;s build a security strategy that protects your organization.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact information */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
            >
              {/* Dynamic Technical Image - Fetches new images from internet */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="p-6 rounded-2xl glass-card text-center"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-lg">Live Tech Showcase</h4>
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs text-green-400">Live</span>
                  </div>
                </div>
                <div className="relative rounded-xl overflow-hidden mb-4">
                  {/* Dynamic image with fade transition */}
                  <motion.div 
                    key={imageKey}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900"
                  >
                    <img 
                      src={currentImage.src}
                      alt={currentImage.alt}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        // If image fails to load, show placeholder
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const placeholder = document.createElement('div');
                        placeholder.className = 'w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/10 to-purple-500/10';
                        placeholder.innerHTML = `
                          <div class="text-center p-4">
                            <div class="text-gray-400 text-sm mb-2">Loading Tech Image...</div>
                            <div class="text-xs text-gray-600">Fetching from internet</div>
                          </div>
                        `;
                        target.parentNode?.insertBefore(placeholder, target);
                      }}
                    />
                  </motion.div>
                  
                  {/* Refresh button */}
                  <button
                    onClick={() => {
                      const randomId = Math.floor(Math.random() * 1000)
                      const timestamp = new Date().getTime()
                      setCurrentImage({
                        src: `https://picsum.photos/800/600?random=${randomId}&t=${timestamp}`,
                        alt: 'Technical Showcase Image',
                        title: 'Tech & Innovation'
                      })
                      setImageKey(prev => prev + 1)
                    }}
                    className="absolute bottom-2 right-2 p-2 rounded-full glass-effect hover:bg-white/20 transition-all"
                    aria-label="Refresh image"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm text-gray-400">
                  {currentImage.title} • New image every 30 seconds
                </p>
              </motion.div>

              <div>
                <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
                <div className="space-y-6">
                  {contactMethods.map((method) => (
                    <a
                      key={method.title}
                      href={method.link}
                      className="flex items-center space-x-4 p-4 rounded-2xl glass-card hover-glow group"
                    >
                      <div className="p-3 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 group-hover:from-blue-500/20 group-hover:to-purple-500/20 transition-all">
                        <method.icon className="h-6 w-6 text-gray-400 group-hover:text-blue-400 transition-colors" />
                      </div>
                      <div>
                        <div className="font-medium">{method.title}</div>
                        <div className="text-gray-400">{method.value}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <div className="p-6 rounded-2xl glass-card">
                <h4 className="font-semibold text-lg mb-4">Current Availability</h4>
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-green-400 font-medium">Available for security audits</span>
                </div>
                <p className="text-sm text-gray-400 mt-2">
                  I&apos;m currently accepting security consulting, training, and architecture projects.
                </p>
              </div>

              {/* Stay Connected */}
              <div className="p-6 rounded-2xl glass-card">
                <h4 className="font-semibold text-lg mb-4">Stay Connected With Me</h4>
                <div className="flex space-x-4">
                  <motion.a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-3 rounded-lg glass-effect hover:bg-white/10 transition-colors flex items-center justify-center"
                  >
                    <Github className="h-5 w-5" />
                  </motion.a>
                  <motion.a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="p-3 rounded-lg glass-effect hover:bg-white/10 transition-colors flex items-center justify-center"
                  >
                    <Linkedin className="h-5 w-5" />
                  </motion.a>
                </div>
                <p className="text-sm text-gray-400 mt-4">
                  Follow for security insights, project updates, and cybersecurity resources.
                </p>
              </div>
            </motion.div>

            {/* Contact form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="p-8 rounded-3xl glass-card">
                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 mb-6">
                      <CheckCircle className="h-8 w-8 text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
                    <p className="text-gray-400">
                      Thank you for your message. I&apos;ll get back to you within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-xl glass-effect focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                        placeholder="Your name"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 rounded-xl glass-effect focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                        placeholder="your@email.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium mb-2">
                        Message
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full px-4 py-3 rounded-xl glass-effect focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
                        placeholder="Describe your security concerns or training needs..."
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="ml-2 h-5 w-5" />
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-gray-500 text-center">
                      By submitting this form, you agree to our privacy policy.
                    </p>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}