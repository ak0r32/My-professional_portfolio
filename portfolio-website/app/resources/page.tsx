"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  BookOpen, 
  Download, 
  Shield, 
  Terminal, 
  Network, 
  Globe,
  Star,
  Home
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Course {
  id: string
  title: string
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  icon: any
  color: string
}

interface CheatSheet {
  id: string
  title: string
  description: string
  fileUrl?: string
  fileSize: string
  format: string
  icon: any
}

export default function ResourcesPage() {
  const [courses] = useState<Course[]>([
    {
      id: '1',
      title: 'Ethical Hacking Fundamentals',
      description: 'Learn the basics of ethical hacking, penetration testing methodologies, and security assessment techniques.',
      difficulty: 'Beginner',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: '2',
      title: 'Web Application Penetration Testing',
      description: 'Master OWASP Top 10 vulnerabilities, exploit web applications, and implement secure coding practices.',
      difficulty: 'Intermediate',
      icon: Globe,
      color: 'from-purple-500 to-pink-500',
    },
    {
      id: '3',
      title: 'Network Security Essentials',
      description: 'Understand network protocols, firewalls, intrusion detection systems, and secure network architecture.',
      difficulty: 'Intermediate',
      icon: Network,
      color: 'from-green-500 to-emerald-500',
    },
  ])

  const [cheatSheets] = useState<CheatSheet[]>([
    {
      id: '1',
      title: 'Linux Command Cheat Sheet',
      description: 'Essential Linux commands for penetration testers and security professionals.',
      fileUrl: '/test-upload.pdf',
      fileSize: '2.4 MB',
      format: 'PDF',
      icon: Terminal,
    },
    {
      id: '2',
      title: 'Nmap Quick Reference',
      description: 'Comprehensive Nmap scanning techniques and command-line options.',
      fileUrl: '/test-upload.pdf',
      fileSize: '1.8 MB',
      format: 'PDF',
      icon: Network,
    },
    {
      id: '3',
      title: 'Metasploit Framework Guide',
      description: 'Essential Metasploit modules and exploitation techniques for security testing.',
      fileUrl: '/test-upload.pdf',
      fileSize: '3.1 MB',
      format: 'PDF',
      icon: Shield,
    },
  ])

  const handleDownload = (cheatSheet: CheatSheet) => {
    // Use the actual fileUrl if available, otherwise use default
    const downloadUrl = cheatSheet.fileUrl || '/test-upload.pdf'
    const filename = `${cheatSheet.title.replace(/\s+/g, '-').toLowerCase()}.pdf`
    
    // Create a download link
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename
    link.target = '_blank' // Open in new tab for PDFs
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    // Show success message
    alert('✅ Download started: ' + cheatSheet.title + '\n\nFile: ' + filename + '\nFormat: ' + cheatSheet.format + '\nSize: ' + cheatSheet.fileSize + '\n\nThe PDF will download to your device.')
  }

  const handleAccessCourse = (course: Course) => {
    alert(`Course: ${course.title}\n\nThis is a sample course. In a real application, you would access the full course content here.`)
  }

  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="absolute inset-0 bg-gray-900/20"></div>
      </div>

      {/* Header */}
      <div className="container-padding py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex-1"
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 mb-4">
              <Shield className="h-4 w-4 text-blue-400" />
              <span className="text-sm font-medium text-blue-400">Cybersecurity Resources</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">
              Free Cybersecurity Training Resources
            </h1>
            <p className="text-gray-400">
              Access free courses and downloadable cheat sheets to enhance your security skills
            </p>
          </motion.div>

          {/* Navigation Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 md:mt-0 flex flex-wrap gap-2"
          >
            <a href="/">
              <Button
                variant="outline"
                className="border-gray-700 hover:bg-gray-800"
              >
                <Home className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </a>
          </motion.div>
        </div>

        {/* Courses Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-16"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-2">Free Training Courses</h2>
              <p className="text-gray-400">Interactive courses with hands-on labs and assessments</p>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span className="text-sm text-gray-400">{courses.length} courses available</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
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
                  <p className="text-gray-400 text-sm mb-6">{course.description}</p>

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

        {/* Cheat Sheets Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold mb-2">Security Cheat Sheets</h2>
              <p className="text-gray-400">Downloadable resources for quick reference</p>
            </div>
            <div className="flex items-center space-x-2">
              <Download className="h-5 w-5 text-green-500" />
              <span className="text-sm text-gray-400">{cheatSheets.length} resources</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cheatSheets.map((cheatSheet, index) => (
              <motion.div
                key={cheatSheet.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 + index * 0.05 }}
                whileHover={{ y: -5 }}
                className="rounded-2xl glass-card hover-glow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900">
                      <cheatSheet.icon className="h-6 w-6 text-blue-400" />
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">{cheatSheet.format}</div>
                      <div className="text-sm text-gray-400">{cheatSheet.fileSize}</div>
                    </div>
                  </div>

                  <h3 className="font-semibold text-lg mb-3">{cheatSheet.title}</h3>
                  <p className="text-gray-400 text-sm mb-6">{cheatSheet.description}</p>

                  <div className="flex space-x-3">
                    <Button
                      onClick={() => handleDownload(cheatSheet)}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      className="border-gray-700 hover:bg-gray-800"
                      onClick={() => alert(`Preview: ${cheatSheet.title}\n\nThis is a sample preview. In a real application, you would see the actual content here.`)}
                    >
                      Preview
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-16 p-8 rounded-3xl glass-card border-2 border-blue-500/20"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold mb-2">About These Resources</h3>
              <p className="text-gray-400">
                All resources on this page are completely free and available to everyone. No login required.
              </p>
            </div>
            <span className="px-3 py-1 text-sm rounded-full bg-blue-500/20 text-blue-400">
              Free Access
            </span>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-4 rounded-xl glass-effect">
              <div className="text-2xl font-bold text-blue-400 mb-2">100% Free</div>
              <p className="text-sm text-gray-400">No charges, no subscriptions, no hidden fees</p>
            </div>
            <div className="p-4 rounded-xl glass-effect">
              <div className="text-2xl font-bold text-green-400 mb-2">Always Updated</div>
              <p className="text-sm text-gray-400">Resources are regularly reviewed and updated</p>
            </div>
            <div className="p-4 rounded-xl glass-effect">
              <div className="text-2xl font-bold text-purple-400 mb-2">Beginner Friendly</div>
              <p className="text-sm text-gray-400">Suitable for all skill levels</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}