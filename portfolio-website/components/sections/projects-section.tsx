"use client"

import { motion } from 'framer-motion'
import { ExternalLink, Github, Star, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'

const projects = [
  {
    title: 'Threat Intelligence Platform',
    description: 'Real-time threat detection and intelligence platform for enterprise security teams.',
    tech: ['Python', 'Elasticsearch', 'Kafka', 'React', 'Docker'],
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w-800&auto=format&fit=crop',
    github: 'https://github.com/ak0r32',
    live: 'https://demo.com',
    featured: true,
  },
  {
    title: 'Security Training Portal',
    description: 'Interactive cybersecurity training platform with hands-on labs and certification tracking.',
    tech: ['Next.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Docker'],
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&auto=format&fit=crop',
    github: 'https://github.com/ak0r32',
    live: 'https://demo.com',
    featured: true,
  },
  {
    title: 'AI Security lab ',
    description: 'The AI Security Platform is a hands-on learning platform for AI Security that I built on TryHackMe.',
    tech: ['Machine learning', 'Deep learning', 'Python', 'AI Attack', 'NLP'],
    image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&auto=format&fit=crop',
    github: 'https://github.com/ak0r32',
    live: 'https://demo.com',
    featured: false,
  },
  {
    title: 'Learn AI Security From Scratch',
    description: 'This is one of the great book which i have written on AI security which cover all kinds of AI attacks with practical explanation.',
    tech: ['Owasp to 10', 'Python', 'Data Science', 'AI attacks', 'Prompt Injection', 'Data poisioning', ],
    image: 'https://images.unsplash.com/photo-1592210454359-9043f067919b?w=800&auto=format&fit=crop',
    github: 'https://github.com/ak0r32',
    live: 'https://demo.com',
    featured: false,
  },
  {
    title: 'Incident Response System',
    description: 'Automated incident response system reducing MTTR by 85% for critical security events.',
    tech: ['SOAR', 'Python', 'Splunk', 'Slack API', 'Jira'],
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&auto=format&fit=crop',
    github: 'https://github.com/ak0r32',
    live: 'https://demo.com',
    featured: false,
  },
  {
    title: 'Compliance Automation',
    description: 'Automated compliance monitoring for GDPR, HIPAA, and PCI-DSS requirements.',
    tech: ['Python', 'AWS Config', 'Fast API', 'Python', 'Machine Learning'],
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop',
    github: 'https://github.com/ak0r32',
    live: 'https://demo.com',
    featured: false,
  },
]

export function ProjectsSection() {
  return (
    <div id="projects" className="section-padding">
      <div className="container-padding">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/10 mb-4">
            <Star className="h-4 w-4 text-purple-400" />
            <span className="text-sm font-medium text-purple-400">Security Projects</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Building Digital Fortresses
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            A selection of security projects showcasing expertise in threat detection, 
            system hardening, and security architecture for modern digital ecosystems.
          </p>
        </motion.div>

        {/* Featured projects */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {projects
            .filter(project => project.featured)
            .map((project, index) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative rounded-3xl overflow-hidden glass-card h-full hover-glow">
                  {/* Project image */}
                  <div className="relative h-64 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
                    <div className="relative h-full flex items-center justify-center">
                      <Eye className="h-16 w-16 text-gray-400" />
                    </div>
                  </div>

                  {/* Project content */}
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-2xl font-bold">{project.title}</h3>
                      <div className="flex space-x-2">
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg glass-effect hover:bg-white/10 transition-colors"
                        >
                          <Github className="h-5 w-5" />
                        </a>
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg glass-effect hover:bg-white/10 transition-colors"
                        >
                          <ExternalLink className="h-5 w-5" />
                        </a>
                      </div>
                    </div>

                    <p className="text-gray-400 mb-6">{project.description}</p>

                    {/* Tech stack */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {project.tech.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 text-sm rounded-full bg-blue-500/10 text-blue-400"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>

        {/* All projects grid */}
        <div>
          <h3 className="text-2xl font-bold mb-8 text-center">More Projects</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects
              .filter(project => !project.featured)
              .map((project, index) => (
                <motion.div
                  key={project.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="group"
                >
                  <div className="rounded-2xl glass-card h-full p-6 hover-glow">
                    {/* Project header */}
                    <div className="flex items-start justify-between mb-4">
                      <h4 className="font-semibold text-lg">{project.title}</h4>
                      <div className="flex space-x-1">
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-400 mb-4">{project.description}</p>

                    {/* Tech stack */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-1 text-xs rounded-full bg-gray-800 text-gray-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mt-16"
        >
          <a
            href="https://github.com/ak0r32"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block"
          >
            <Button
              size="lg"
              variant="outline"
              className="border-gray-700 hover:bg-gray-800"
            >
              View All Projects
              <ExternalLink className="ml-2 h-5 w-5" />
            </Button>
          </a>
        </motion.div>
      </div>
    </div>
  )
}