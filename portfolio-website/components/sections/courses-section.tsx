"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  BookOpen, 
  Shield, 
  Globe, 
  Network, 
  Terminal, 
  Cpu, 
  Code,
  Clock,
  Star,
  ArrowRight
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
  icon: any
  color: string
}

export function CoursesSection() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Fetch published courses from API
      const response = await fetch('/api/user/courses?published=true')
      const data = await response.json()
      
      if (data.success && data.courses && data.courses.length > 0) {
        // Map database courses to the Course interface
        const realCourses: Course[] = data.courses.map((course: any, index: number) => {
          // Assign icons based on category or index
          const icons = [Shield, Globe, Network, Terminal, Cpu, Code]
          const colors = [
            'from-blue-500 to-cyan-500',
            'from-purple-500 to-pink-500',
            'from-green-500 to-emerald-500',
            'from-red-500 to-orange-500',
            'from-yellow-500 to-amber-500',
            'from-indigo-500 to-blue-500'
          ]
          
          return {
            id: course.id,
            title: course.title,
            description: course.description,
            difficulty: course.difficulty,
            category: course.category,
            duration: course.duration || 60,
            thumbnailUrl: course.thumbnailUrl,
            icon: icons[index % icons.length],
            color: colors[index % colors.length],
          }
        })
        
        setCourses(realCourses)
      } else {
        // Fallback to mock data if no real courses
        const fallbackCourses: Course[] = [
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
            title: 'Network Security & Defense',
            description: 'Learn network protocols, firewall configurations, intrusion detection systems, and network monitoring.',
            difficulty: 'Intermediate',
            category: 'Network Security',
            duration: 420,
            icon: Network,
            color: 'from-green-500 to-emerald-500',
          },
        ]
        setCourses(fallbackCourses)
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      setError('Failed to load courses. Please try again later.')
      // Fallback to empty array
      setCourses([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleAccessCourse = (course: Course) => {
    // Redirect to resources page or show course details
    window.location.href = '/resources'
  }

  const handleViewAllCourses = () => {
    window.location.href = '/resources'
  }

  if (isLoading) {
    return (
      <section className="py-20">
        <div className="container-padding">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Featured Courses</h2>
            <p className="text-gray-400">Loading cybersecurity courses...</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl glass-card p-6 animate-pulse">
                <div className="h-48 bg-gray-800 rounded-xl mb-4"></div>
                <div className="h-4 bg-gray-800 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-800 rounded w-full mb-2"></div>
                <div className="h-3 bg-gray-800 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-20">
        <div className="container-padding">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Featured Courses</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <Button
              onClick={fetchCourses}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              Retry
            </Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20">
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
            <span className="text-sm font-medium text-blue-400">Cybersecurity Training</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Featured Courses
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Explore our comprehensive cybersecurity courses designed for all skill levels. 
            From beginner fundamentals to advanced penetration testing.
          </p>
        </motion.div>

        {/* Courses Grid */}
        {courses.length === 0 ? (
          <div className="text-center py-12">
            <div className="p-4 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 inline-flex mb-6">
              <BookOpen className="h-12 w-12 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">No Courses Available Yet</h3>
            <p className="text-gray-400 mb-6">
              Check back soon for new cybersecurity courses!
            </p>
          </div>
        ) : (
          <>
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

            {/* View All Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-center"
            >
              <Button
                onClick={handleViewAllCourses}
                variant="outline"
                className="border-gray-700 hover:bg-gray-800 px-8"
              >
                View All Courses
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </motion.div>
          </>
        )}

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
              <div className="text-3xl font-bold gradient-text mb-2">{courses.length}+</div>
              <div className="text-sm text-gray-400">Courses Available</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">100%</div>
              <div className="text-sm text-gray-400">Practical Labs</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">24/7</div>
              <div className="text-sm text-gray-400">Access Available</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold gradient-text mb-2">500+</div>
              <div className="text-sm text-gray-400">Students Enrolled</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}