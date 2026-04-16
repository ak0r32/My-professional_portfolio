"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Calendar, 
  User, 
  Tag,
  ArrowRight,
  Eye,
  Heart,
  MessageSquare,
  BookOpen,
  PenTool,
  Home,
  ExternalLink
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface VlogPost {
  id: string
  title: string
  excerpt: string
  content: string
  author: string
  date: string
  readTime: string
  tags: string[]
  category: 'Case Study' | 'Tutorial' | 'Analysis' | 'News'
  views: number
  likes: number
  featured: boolean
  thumbnail?: string
}

interface CaseStudy {
  id: string
  title: string
  description: string
  client: string
  industry: string
  duration: string
  results: string[]
  technologies: string[]
  featured: boolean
  thumbnail?: string
}

export default function VlogPage() {
  const [activeTab, setActiveTab] = useState<'vlog' | 'case-studies'>('vlog')
  
  const vlogPosts: VlogPost[] = [
    {
      id: '1',
      title: 'Zero Trust Architecture Implementation for Financial Institution',
      excerpt: 'How we implemented Zero Trust security model for a major bank with 10,000+ endpoints, reducing security incidents by 92%.',
      content: 'Full article content here...',
      author: 'Aniket Kumar',
      date: '2024-03-15',
      readTime: '8 min read',
      tags: ['Zero Trust', 'Security Architecture', 'Financial Security'],
      category: 'Case Study',
      views: 1245,
      likes: 89,
      featured: true,
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop'
    },
    {
      id: '2',
      title: 'Modern Threat Detection with AI and Machine Learning',
      excerpt: 'Exploring how AI-powered threat detection systems can identify sophisticated attacks 10x faster than traditional methods.',
      content: 'Full article content here...',
      author: 'Aniket Kumar',
      date: '2024-03-10',
      readTime: '6 min read',
      tags: ['AI Security', 'Threat Detection', 'Machine Learning'],
      category: 'Analysis',
      views: 987,
      likes: 67,
      featured: true,
      thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&auto=format&fit=crop'
    },
    {
      id: '3',
      title: 'Cloud Security Best Practices for 2024',
      excerpt: 'Essential security practices for securing cloud infrastructure across AWS, Azure, and GCP environments.',
      content: 'Full article content here...',
      author: 'Aniket Kumar',
      date: '2024-03-05',
      readTime: '10 min read',
      tags: ['Cloud Security', 'AWS', 'Azure', 'GCP'],
      category: 'Tutorial',
      views: 1567,
      likes: 112,
      featured: false,
      thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop'
    },
    {
      id: '4',
      title: 'Incident Response: Lessons from a Major Data Breach',
      excerpt: 'Analyzing a real-world data breach incident and the key lessons learned for improving incident response.',
      content: 'Full article content here...',
      author: 'Aniket Kumar',
      date: '2024-02-28',
      readTime: '7 min read',
      tags: ['Incident Response', 'Data Breach', 'Security Operations'],
      category: 'Analysis',
      views: 845,
      likes: 54,
      featured: false,
      thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop'
    },
    {
      id: '5',
      title: 'Building a Security Awareness Training Program',
      excerpt: 'Step-by-step guide to creating an effective security awareness program that actually changes employee behavior.',
      content: 'Full article content here...',
      author: 'Aniket Kumar',
      date: '2024-02-20',
      readTime: '9 min read',
      tags: ['Security Training', 'Awareness', 'Human Factors'],
      category: 'Tutorial',
      views: 723,
      likes: 48,
      featured: false,
      thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop'
    },
    {
      id: '6',
      title: 'The Future of Cybersecurity: Trends to Watch in 2024',
      excerpt: 'Predicting the major cybersecurity trends and technologies that will shape the industry in the coming year.',
      content: 'Full article content here...',
      author: 'Aniket Kumar',
      date: '2024-02-15',
      readTime: '5 min read',
      tags: ['Trends', 'Future', 'Predictions'],
      category: 'News',
      views: 1342,
      likes: 93,
      featured: false,
      thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop'
    }
  ]

  const caseStudies: CaseStudy[] = [
    {
      id: '1',
      title: 'Threat Intelligence Platform Development',
      description: 'Built a real-time threat detection and intelligence platform for enterprise security teams.',
      client: 'Fortify Security Solutions',
      industry: 'Security Technology',
      duration: '6 months',
      results: [
        'Reduced threat detection time from 48 hours to 15 minutes',
        'Prevented $2.3M in potential losses',
        'Improved security team efficiency by 65%'
      ],
      technologies: ['Python', 'Elasticsearch', 'Kafka', 'React', 'Docker'],
      featured: true
    },
    {
      id: '2',
      title: 'Security Training Portal Implementation',
      description: 'Developed an interactive cybersecurity training platform with hands-on labs.',
      client: 'CyberDefense Academy',
      industry: 'Education',
      duration: '4 months',
      results: [
        'Trained over 2,000 security professionals',
        'Achieved 95% course completion rate',
        'Reduced training costs by 40%'
      ],
      technologies: ['Next.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Docker'],
      featured: true
    },
    {
      id: '3',
      title: 'Zero Trust Implementation for Financial Services',
      description: 'Implemented Zero Trust security model for financial institution with 10,000+ endpoints.',
      client: 'Global Financial Corp',
      industry: 'Finance',
      duration: '8 months',
      results: [
        'Reduced security incidents by 92%',
        'Achieved regulatory compliance',
        'Improved user access management'
      ],
      technologies: ['Zero Trust', 'SASE', 'IAM', 'Microsegmentation', 'SIEM'],
      featured: false
    }
  ]

  const featuredVlogPosts = vlogPosts.filter(post => post.featured)
  const regularVlogPosts = vlogPosts.filter(post => !post.featured)
  const featuredCaseStudies = caseStudies.filter(study => study.featured)
  const regularCaseStudies = caseStudies.filter(study => !study.featured)

  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="absolute inset-0 bg-gray-900/20"></div>
      </div>

      {/* Header */}
      <div className="container-padding py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 mb-6">
            <PenTool className="h-5 w-5 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">Cybersecurity Insights</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Security Vlog & Case Studies
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            In-depth analysis, tutorials, and real-world case studies from the frontlines of cybersecurity.
          </p>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex justify-center mb-12"
        >
          <div className="inline-flex rounded-2xl glass-effect p-1">
            <button
              onClick={() => setActiveTab('vlog')}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'vlog'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Vlog Posts</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('case-studies')}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'case-studies'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>Case Studies</span>
              </div>
            </button>
          </div>
        </motion.div>

        {/* Back to Home Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-12 flex justify-between items-center"
        >
          <Link href="/">
            <Button
              variant="outline"
              className="border-gray-700 hover:bg-gray-800"
            >
              <Home className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          
          {/* Admin Create New Post Button */}
          <Link href="/vlog/editor">
            <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
              <PenTool className="h-4 w-4 mr-2" />
              Create New Post
            </Button>
          </Link>
        </motion.div>

        {/* Content */}
        {activeTab === 'vlog' ? (
          <div>
            {/* Featured Vlog Posts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mb-16"
            >
              <h2 className="text-2xl font-bold mb-8">Featured Articles</h2>
              <div className="grid md:grid-cols-2 gap-8">
                {featuredVlogPosts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <div className="rounded-3xl glass-card hover-glow overflow-hidden h-full">
                      {/* Thumbnail Image */}
                      {post.thumbnail && (
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={post.thumbnail}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          {/* Category Badge on Thumbnail */}
                          <div className="absolute top-4 left-4 inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 backdrop-blur-sm">
                            <Tag className="h-3 w-3 text-blue-400" />
                            <span className="text-xs font-medium text-blue-400">{post.category}</span>
                          </div>
                        </div>
                      )}
                      <div className="p-8">
                        {/* Category Badge (if no thumbnail) */}
                        {!post.thumbnail && (
                          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 mb-4">
                            <Tag className="h-3 w-3 text-blue-400" />
                            <span className="text-xs font-medium text-blue-400">{post.category}</span>
                          </div>
                        )}

                        {/* Title */}
                        <h3 className="text-2xl font-bold mb-4 group-hover:text-blue-400 transition-colors">
                          {post.title}
                        </h3>

                        {/* Excerpt */}
                        <p className="text-gray-400 mb-6">{post.excerpt}</p>

                        {/* Meta Info */}
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <User className="h-4 w-4 text-gray-500" />
                              <span className="text-sm text-gray-400">{post.author}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4 text-gray-500" />
                              <span className="text-sm text-gray-400">{post.date}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <Eye className="h-4 w-4 text-gray-500" />
                              <span className="text-sm text-gray-400">{post.views}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Heart className="h-4 w-4 text-gray-500" />
                              <span className="text-sm text-gray-400">{post.likes}</span>
                            </div>
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mb-6">
                          {post.tags.map(tag => (
                            <span
                              key={tag}
                              className="px-3 py-1 text-xs rounded-full bg-gray-800 text-gray-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        {/* Read More Button */}
                        <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                          Read Full Article
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* All Vlog Posts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <h2 className="text-2xl font-bold mb-8">All Articles</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {regularVlogPosts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                    whileHover={{ y: -3 }}
                    className="group"
                  >
                    <div className="rounded-2xl glass-card hover-glow h-full overflow-hidden">
                      {/* Thumbnail */}
                      {post.thumbnail && (
                        <div className="relative h-40 overflow-hidden">
                          <img
                            src={post.thumbnail}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          <div className="absolute top-2 left-2">
                            <div className="inline-flex items-center space-x-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm">
                              <Tag className="h-3 w-3 text-blue-400" />
                              <span className="text-xs text-white">{post.category}</span>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="p-6">
                        {/* Category (if no thumbnail) */}
                        {!post.thumbnail && (
                          <div className="inline-flex items-center space-x-1 px-2 py-1 rounded-full bg-gray-800 mb-4">
                            <Tag className="h-3 w-3 text-gray-400" />
                            <span className="text-xs text-gray-400">{post.category}</span>
                          </div>
                        )}

                        {/* Title */}
                        <h4 className="font-semibold text-lg mb-3 group-hover:text-blue-400 transition-colors">
                          {post.title}
                        </h4>

                        {/* Excerpt */}
                        <p className="text-sm text-gray-400 mb-4">{post.excerpt}</p>

                        {/* Meta Info */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-3 w-3 text-gray-500" />
                            <span className="text-xs text-gray-400">{post.date}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Eye className="h-3 w-3 text-gray-500" />
                            <span className="text-xs text-gray-400">{post.views}</span>
                          </div>
                        </div>

                        {/* Read Time */}
                        <div className="text-xs text-gray-500 mb-4">{post.readTime}</div>

                        {/* Read More */}
                        <Button
                          variant="outline"
                          className="w-full border-gray-700 hover:bg-gray-800"
                        >
                          Read More
                          <ArrowRight className="ml-2 h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        ) : (
          <div>
            {/* Featured Case Studies */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mb-16"
            >
              <h2 className="text-2xl font-bold mb-8">Featured Case Studies</h2>
              <div className="grid md:grid-cols-2 gap-8">
                {featuredCaseStudies.map((study, index) => (
                  <motion.div
                    key={study.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <div className="rounded-3xl glass-card hover-glow overflow-hidden h-full">
                      <div className="p-8">
                        {/* Client & Industry */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="text-sm text-gray-400">Client: {study.client}</div>
                          <div className="text-sm text-blue-400">{study.industry}</div>
                        </div>

                        {/* Title */}
                        <h3 className="text-2xl font-bold mb-4 group-hover:text-blue-400 transition-colors">
                          {study.title}
                        </h3>

                        {/* Description */}
                        <p className="text-gray-400 mb-6">{study.description}</p>

                        {/* Duration */}
                        <div className="text-sm text-gray-500 mb-4">Duration: {study.duration}</div>

                        {/* Results */}
                        <div className="mb-6">
                          <h4 className="font-semibold mb-2">Key Results:</h4>
                          <ul className="space-y-1">
                            {study.results.map((result, i) => (
                              <li key={i} className="text-sm text-gray-400 flex items-start">
                                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1.5 mr-2 flex-shrink-0" />
                                {result}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Technologies */}
                        <div className="flex flex-wrap gap-2 mb-6">
                          {study.technologies.map(tech => (
                            <span
                              key={tech}
                              className="px-3 py-1 text-xs rounded-full bg-blue-500/10 text-blue-400"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        {/* View Details Button */}
                        <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600">
                          View Detailed Case Study
                          <ExternalLink className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* All Case Studies */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <h2 className="text-2xl font-bold mb-8">All Case Studies</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {regularCaseStudies.map((study, index) => (
                  <motion.div
                    key={study.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                    whileHover={{ y: -3 }}
                    className="group"
                  >
                    <div className="rounded-2xl glass-card hover-glow h-full p-6">
                      {/* Client */}
                      <div className="text-sm text-gray-500 mb-2">Client: {study.client}</div>

                      {/* Title */}
                      <h4 className="font-semibold text-lg mb-3 group-hover:text-blue-400 transition-colors">
                        {study.title}
                      </h4>

                      {/* Description */}
                      <p className="text-sm text-gray-400 mb-4">{study.description}</p>

                      {/* Duration */}
                      <div className="text-xs text-gray-500 mb-4">Duration: {study.duration}</div>

                      {/* Technologies */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {study.technologies.slice(0, 3).map(tech => (
                          <span
                            key={tech}
                            className="px-2 py-1 text-xs rounded-full bg-gray-800 text-gray-300"
                          >
                            {tech}
                          </span>
                        ))}
                        {study.technologies.length > 3 && (
                          <span className="px-2 py-1 text-xs rounded-full bg-gray-800 text-gray-300">
                            +{study.technologies.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* View Details */}
                      <Button
                        variant="outline"
                        className="w-full border-gray-700 hover:bg-gray-800"
                      >
                        View Details
                        <ExternalLink className="ml-2 h-3 w-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {/* Newsletter Signup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-16"
        >
          <div className="rounded-3xl glass-card p-8 text-center">
            <MessageSquare className="h-12 w-12 text-blue-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-2">Stay Updated</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Subscribe to get notified about new vlog posts, case studies, and cybersecurity insights.
            </p>
            <div className="flex max-w-md mx-auto gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-3 rounded-xl glass-effect focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                Subscribe
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}