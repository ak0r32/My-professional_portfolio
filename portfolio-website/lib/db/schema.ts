// Database schema for content management
// In production, use a real database like PostgreSQL, MongoDB, etc.

export interface User {
  id: string
  email: string
  name: string
  passwordHash: string
  role: 'user' | 'admin'
  createdAt: Date
  updatedAt: Date
}

export interface Course {
  id: string
  title: string
  description: string
  content: string // HTML content or markdown
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  category: string
  tags: string[]
  thumbnailUrl?: string
  videoUrl?: string
  duration: number // in minutes
  isPublished: boolean
  createdAt: Date
  updatedAt: Date
  createdBy: string // User ID
}

export interface Resource {
  id: string
  title: string
  description: string
  type: 'cheatsheet' | 'pdf' | 'video' | 'article' | 'tool'
  fileUrl: string
  fileSize: number // in bytes
  fileFormat: string
  category: string
  tags: string[]
  downloadCount: number
  isPublished: boolean
  createdAt: Date
  updatedAt: Date
  createdBy: string // User ID
}

export interface Category {
  id: string
  name: string
  description: string
  slug: string
  icon: string
  color: string
  createdAt: Date
}

// Mock database (in production, replace with real database)
export const mockDatabase = {
  users: [
    {
      id: '1',
      email: 'demo@aniketkumar.dev',
      passwordHash: 'demo123', // In production, use bcrypt hash
      name: 'Demo User',
      role: 'user' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '2',
      email: 'admin@aniketkumar.dev',
      passwordHash: 'admin123',
      name: 'Admin User',
      role: 'admin' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  courses: [
    {
      id: '1',
      title: 'Ethical Hacking Fundamentals',
      description: 'Learn the basics of ethical hacking, penetration testing methodologies, and security assessment techniques.',
      content: '# Ethical Hacking Fundamentals\n\n## Course Overview\n\nThis course covers...',
      difficulty: 'Beginner' as const,
      category: 'Ethical Hacking',
      tags: ['hacking', 'security', 'beginners'],
      duration: 360, // 6 hours
      isPublished: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: '2',
    },
  ],
  resources: [
    {
      id: '1',
      title: 'Linux Command Cheat Sheet',
      description: 'Essential Linux commands for penetration testers and security professionals.',
      type: 'cheatsheet' as const,
      fileUrl: '/uploads/linux-cheatsheet.pdf',
      fileSize: 2400000, // 2.4 MB
      fileFormat: 'PDF',
      category: 'Linux',
      tags: ['linux', 'commands', 'cheatsheet'],
      downloadCount: 150,
      isPublished: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: '2',
    },
  ],
  categories: [
    {
      id: '1',
      name: 'Ethical Hacking',
      description: 'Courses and resources about ethical hacking and penetration testing',
      slug: 'ethical-hacking',
      icon: 'Shield',
      color: 'blue',
      createdAt: new Date(),
    },
    {
      id: '2',
      name: 'Network Security',
      description: 'Network protocols, firewalls, and security tools',
      slug: 'network-security',
      icon: 'Network',
      color: 'green',
      createdAt: new Date(),
    },
    {
      id: '3',
      name: 'Web Security',
      description: 'Web application security and OWASP Top 10',
      slug: 'web-security',
      icon: 'Globe',
      color: 'purple',
      createdAt: new Date(),
    },
  ],
}