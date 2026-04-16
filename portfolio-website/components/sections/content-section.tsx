"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  BookOpen, 
  Download,
  Shield, 
  Globe, 
  Network, 
  Terminal, 
  Cpu, 
  Code,
  Clock,
  Star,
  ArrowRight,
  FileText,
  Video,
  Image as ImageIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Course {
  id: string
  title: string
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  category: string
  duration: number
  thumbnailUrl?: string
  videoUrl?: string
  icon: any
  color: string
}

interface Resource {
  id: string
  title: string
  description: string
  type: 'cheatsheet' | 'pdf' | 'video' | 'article' | 'tool'
  fileUrl?: string
  fileFormat: string
  fileSize: number
  category: string
  icon: any
  color: string
}

export function ContentSection() {
  const [activeTab, setActiveTab] = useState<'courses' | 'resources'>('courses')

  // Static courses data
  const courses: Course[] = [
    {
      id: '1',
      title: 'Ethical Hacking Fundamentals',
      description: 'Learn the basics of ethical hacking, penetration testing methodologies, and security assessment techniques.',
      difficulty: 'Beginner',
      category: 'Ethical Hacking',
      duration: 360,
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: '2',
      title: 'Web Application Penetration Testing',
      description: 'Master OWASP Top 10 vulnerabilities, exploit web applications, and implement secure coding practices.',
      difficulty: 'Intermediate',
      category: 'Web Security',
      duration: 480,
      icon: Globe,
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: '3',
      title: 'Network Security Essentials',
      description: 'Understand network protocols, firewalls, intrusion detection systems, and secure network architecture.',
      difficulty: 'Intermediate',
      category: 'Network Security',
      duration: 420,
      icon: Network,
      color: 'from-green-500 to-emerald-500',
    },
  ]

  // Static resources data
  const resources: Resource[] = [
    {
      id: '1',
      title: 'Linux Command Cheat Sheet',
      description: 'Essential Linux commands for penetration testers and security professionals.',
      type: 'pdf',
      fileUrl: '/test-upload.pdf',
      fileFormat: 'PDF',
      fileSize: 2400000,
      category: 'Linux',
      icon: FileText,
      color: 'from-red-500 to-orange-500',
    },
    {
      id: '2',
      title: 'Nmap Quick Reference',
      description: 'Comprehensive Nmap scanning techniques and command-line options.',
      type: 'pdf',
      fileUrl: '/test-upload.pdf',
      fileFormat: 'PDF',
      fileSize: 1800000,
      category: 'Network Security',
      icon: FileText,
      color: 'from-red-500 to-orange-500',
    },
    {
      id: '3',
      title: 'Metasploit Framework Guide',
      description: 'Essential Metasploit modules and exploitation techniques for security testing.',
      type: 'pdf',
      fileUrl: '/test-upload.pdf',
      fileFormat: 'PDF',
      fileSize: 3100000,
      category: 'Exploitation',
      icon: Terminal,
      color: 'from-purple-500 to-pink-500',
    },
  ]

  const handleAccessCourse = (course: Course) => {
    // Redirect to resources page
    window.location.href = '/resources'
  }

  const handleDownloadResource = (resource: Resource) => {
    // Use the actual fileUrl if available, otherwise use default
    const downloadUrl = resource.fileUrl || '/test-upload.pdf'
    const filename = `${resource.title.replace(/\s+/g, '-').toLowerCase()}.${resource.fileFormat.toLowerCase()}`
    
    // Create a download link
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename
    link.target = '_blank' // Open in new tab for PDFs
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    // Show success message
    alert(`✅ Download started: ${resource.title}\n\nFile: ${filename}\nFormat: ${resource.fileFormat}\nSize: ${formatFileSize(resource.fileSize)}\n\nThe file will download to your device.`)
  }

  const handleViewAllContent = () => {
    window.location.href = '/resources'
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <section id="content" className="py-20">
      <div className="container-padding">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 mb-4">
            <BookOpen className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">Cybersecurity Content</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Featured Content
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Explore our comprehensive cybersecurity courses and resources. 
            From video courses to downloadable cheat sheets and tools.
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <div className="inline-flex rounded-xl glass-effect p-1">
            <button
              onClick={() => setActiveTab('courses')}
              className={`px-6 py-2 rounded-lg transition-all ${
                activeTab === 'courses'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Video className="h-4 w-4" />
                <span>Courses</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                  {courses.length}
                </span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className={`px-6 py-2 rounded-lg transition-all ${
                activeTab === 'resources'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Resources</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                  {resources.length}
                </span>
              </div>
            </button>
          </div>
        </motion.div>

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {courses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="rounded-2xl glass-card hover-glow overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${course.color}`}>
                        <course.icon className="h-6 w-6 text-white" />
                      </div>
                      <span className={`px-3 py-1 text-xs rounded-full ${
                        course.difficulty === 'Beginner' 
                          ? 'bg-green-500/20 text-green-400'
                          : course.difficulty === 'Intermediate'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {course.difficulty}
                      </span>
                    </div>

                    <h3 className="font-semibold text-lg mb-3">{course.title}</h3>
                    <p className="text-gray-400 text-sm mb-4">{course.description}</p>

                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <Clock className="h-4 w-4" />
                        <span>{course.duration} min</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm">4.8</span>
                      </div>
                    </div>

                    <Button
                      onClick={() => handleAccessCourse(course)}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    >
                      <BookOpen className="h-4 w-4 mr-2" />
                      Access Course
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {resources.map((resource, index) => (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="rounded-2xl glass-card hover-glow overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${resource.color}`}>
                        <resource.icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">{resource.fileFormat}</div>
                        <div className="text-sm text-gray-400">{formatFileSize(resource.fileSize)}</div>
                      </div>
                    </div>

                    <h3 className="font-semibold text-lg mb-3">{resource.title}</h3>
                    <p className="text-gray-400 text-sm mb-4">{resource.description}</p>

                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <FileText className="h-4 w-4" />
                        <span>{resource.type}</span>
                      </div>
                      <div className="text-sm text-gray-400">
                        {resource.category}
                      </div>
                    </div>

                    <Button
                      onClick={() => handleDownloadResource(resource)}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Resource
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center"
        >
          <Button
            onClick={handleViewAllContent}
            variant="outline"
            className="border-gray-700 hover:bg-gray-800 px-8"
          >
            View All Content
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 p-8 rounded-3xl glass-card"
        >
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">100+</div>
              <div className="text-sm text-gray-400">Educational Videos</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">100+</div>
              <div className="text-sm text-gray-400">Learning Resources</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">24/7</div>
              <div className="text-sm text-gray-400">Access Available</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">500+</div>
              <div className="text-sm text-gray-400">Downloads</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}