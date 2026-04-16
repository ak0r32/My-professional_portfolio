"use client"

import { motion } from 'framer-motion'
import { Briefcase, Award, Globe } from 'lucide-react'

const skills = [
  'Threat Detection',
  'System Hardening',
  'Security Architecture',
  'Incident Response',
  'Penetration Testing',
  'Machine learning',
  'Network Security',
  'Deep learning',
  'AI Security',
  'Security Training',
  'Data Science Training',
  'Risk Assessment',
  'Python',
  'Fast API',
  'Pytorch',
  'Tensorflow',
  'Web Scrapping',
  
]

const experiences = [
  {
    year: 'Ongoing',
    role: 'Cybersecurity Training Experience',
    company: 'Student Mentorship',
    description: 'Guided and mentored students in cybersecurity fundamentals, penetration testing techniques, and real-world attack simulations while providing hands-on training with tools such as Nmap, Metasploit, and Burp Suite.',
  },
  {
    year: 'Ongoing',
    role: 'AI Security Experience',
    company: 'Security Research',
    description: 'Conducted research and practical testing on AI security risks including prompt injection, data leakage, and model abuse in modern AI systems such as ChatGPT, focusing on identifying vulnerabilities and proposing mitigation strategies.',
  },
  {
    year: 'Ongoing',
    role: 'Data Science & Security Analytics',
    company: 'Threat Analysis',
    description: 'Applied data science techniques to analyze security-related datasets, detect anomalies in network traffic, and support threat analysis using data-driven approaches.',
  },
  {
    year: 'Ongoing',
    role: 'Student Mentorship',
    company: 'Practical Training',
    description: 'Mentored beginner cybersecurity learners by guiding them through practical labs and challenges on platforms like TryHackMe and Hack The Box to build real-world penetration testing skills.',
  },
  {
    year: 'Ongoing',
    role: 'Cybersecurity Lab Development',
    company: 'Hands-on Training',
    description: 'Designed and implemented hands-on cybersecurity labs covering network scanning, vulnerability assessment, and web application security testing.',
  },
  {
    year: 'Ongoing',
    role: 'Security Research & Knowledge Sharing',
    company: 'Educational Content',
    description: 'Published educational cybersecurity content and technical guides to help learners understand modern threats, ethical hacking techniques, and AI security risks.',
  },
]

export function AboutSection() {
  return (
    <div id="about" className="section-padding">
      <div className="container-padding">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left column - Image and intro */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative">
              {/* Profile image placeholder */}
              <div className="relative w-full aspect-square max-w-md mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-3xl blur-xl" />
                <div className="relative rounded-3xl overflow-hidden glass-card h-full">
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
                  <div className="relative h-full flex items-center justify-center overflow-hidden">
                    <img 
                      src="/profile-image.jpg" 
                      alt="Aniket Kumar - Cybersecurity Specialist"
                      className="w-full h-full object-cover"
                      style={{ objectPosition: 'center 40%' }}
                    />
                  </div>
                </div>
                
                {/* Floating badges */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-4 -right-4 p-4 rounded-2xl glass-card"
                >
                  <Briefcase className="h-6 w-6 text-blue-400" />
                </motion.div>
                <motion.div
                  animate={{ y: [0, -15, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                  className="absolute -bottom-4 -left-4 p-4 rounded-2xl glass-card"
                >
                  <Award className="h-6 w-6 text-purple-400" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Right column - Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="space-y-8">
              {/* Section header */}
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 mb-4">
                  <Globe className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-medium text-blue-400">About Me</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                  Fortifying Digital Ecosystems
                </h2>
                <p className="text-gray-400 mb-6">
                  With 3 years of experience in cybersecurity and 1 year in data science, I specialize in building 
                  resilient security architectures and applying data-driven approaches to threat analysis. 
                  My passion lies in creating secure digital environments that enable business growth 
                  while protecting against evolving cyber risks through both technical and analytical expertise.
                </p>
              </div>

              {/* Enhanced Skills with interactive animations */}
              <div>
                <h3 className="text-xl font-semibold mb-4">Security Expertise</h3>
                <div className="flex flex-wrap gap-3">
                  {skills.map((skill, index) => (
                    <motion.div
                      key={skill}
                      initial={{ opacity: 0, scale: 0.8, y: 20 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      whileHover={{ 
                        scale: 1.1, 
                        y: -3,
                        transition: { duration: 0.2 }
                      }}
                      whileTap={{ scale: 0.95 }}
                      className="relative group"
                    >
                      <span className="px-4 py-2 rounded-full glass-effect hover:bg-white/10 transition-all duration-300 cursor-pointer block relative overflow-hidden">
                        {/* Animated background on hover */}
                        <span className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <span className="relative z-10">{skill}</span>
                      </span>
                      
                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-20">
                        Click to learn more
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-900" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Experience with Image */}
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <h3 className="text-xl font-semibold mb-4">Experience</h3>
                  <div className="space-y-6">
                    {experiences.map((exp, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="p-6 rounded-2xl glass-card hover-glow"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-lg">{exp.role}</h4>
                            <p className="text-gray-400">{exp.company}</p>
                          </div>
                          <span className="text-sm text-blue-400 font-medium mt-2 sm:mt-0">
                            {exp.year}
                          </span>
                        </div>
                        <p className="text-gray-300">{exp.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                {/* Image beside experience section */}
                <div className="hidden lg:block">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="sticky top-24"
                  >
                    <div className="relative rounded-2xl overflow-hidden glass-card h-full min-h-[400px]">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10" />
                      <div className="relative h-full flex flex-col items-center justify-center p-6 text-center">
                        <div className="mb-6">
                          <div className="inline-flex p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 mb-4">
                            <Briefcase className="h-12 w-12 text-blue-400" />
                          </div>
                          <h4 className="text-xl font-semibold mb-2">Cybersecurity Tools & Tech</h4>
                          <p className="text-gray-400 text-sm">
                            Hands-on experience with industry-standard security tools and technologies
                          </p>
                        </div>
                        
                        {/* Tool icons grid */}
                        <div className="grid grid-cols-3 gap-3 mb-6">
                          {['Nmap', 'Metasploit', 'Burp Suite', 'Wireshark', 'Kali Linux', 'SIEM'].map((tool, index) => (
                            <div key={tool} className="p-3 rounded-lg bg-gray-800/50 text-center">
                              <div className="text-xs text-gray-300">{tool}</div>
                            </div>
                          ))}
                        </div>
                        
                        {/* Cybersecurity Tools Image */}
                        <div className="mt-4 p-4 rounded-xl bg-gray-800/30 border border-gray-700/50 w-full">
                          <div className="text-sm text-gray-400 mb-2">Cybersecurity Tools & Technology</div>
                          <div className="aspect-video rounded-lg overflow-hidden">
                            <img 
                              src="/cybersecurity-tools.jpg" 
                              alt="Cybersecurity Tools and Technology"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-2">
                            Advanced security tools and technologies for modern cybersecurity
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Achievement Metrics */}
              <div>
                <h3 className="text-xl font-semibold mb-4">Content Creation</h3>
                <div className="grid grid-cols-2 gap-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="p-6 rounded-2xl glass-card text-center hover-glow"
                  >
                    <div className="text-3xl font-bold text-blue-400 mb-2">100+</div>
                    <div className="text-gray-300">Educational Videos</div>
                    <p className="text-sm text-gray-400 mt-2">Cybersecurity tutorials & training content</p>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="p-6 rounded-2xl glass-card text-center hover-glow"
                  >
                    <div className="text-3xl font-bold text-purple-400 mb-2">100+</div>
                    <div className="text-gray-300">Learning Resources</div>
                    <p className="text-sm text-gray-400 mt-2">Labs, guides, and technical documentation</p>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}