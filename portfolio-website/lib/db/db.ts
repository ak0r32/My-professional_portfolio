// Database utility functions
import { mockDatabase, type User, type Course, type Resource, type Category } from './schema'

// In-memory database (for demo purposes)
// In production, replace with real database queries

interface Database {
  users: User[]
  courses: Course[]
  resources: Resource[]
  categories: Category[]
}

let db: Database = {
  users: [...mockDatabase.users],
  courses: [...mockDatabase.courses],
  resources: [...mockDatabase.resources],
  categories: [...mockDatabase.categories],
}

// User operations
export const userDB = {
  async findById(id: string): Promise<User | null> {
    return db.users.find(user => user.id === id) || null
  },

  async findByEmail(email: string): Promise<User | null> {
    return db.users.find(user => user.email === email) || null
  },

  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const newUser: User = {
      ...user,
      id: (db.users.length + 1).toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    db.users.push(newUser)
    return newUser
  },

  async update(id: string, updates: Partial<User>): Promise<User | null> {
    const index = db.users.findIndex(user => user.id === id)
    if (index === -1) return null
    
    db.users[index] = {
      ...db.users[index],
      ...updates,
      updatedAt: new Date(),
    }
    return db.users[index]
  },

  async delete(id: string): Promise<boolean> {
    const initialLength = db.users.length
    db.users = db.users.filter(user => user.id !== id)
    return db.users.length < initialLength
  },

  async list(role?: 'user' | 'admin'): Promise<User[]> {
    if (role) {
      return db.users.filter(user => user.role === role)
    }
    return db.users
  },
}

// Course operations
export const courseDB = {
  async findById(id: string): Promise<Course | null> {
    return db.courses.find(course => course.id === id) || null
  },

  async list(filters?: {
    category?: string
    difficulty?: 'Beginner' | 'Intermediate' | 'Advanced'
    isPublished?: boolean
  }): Promise<Course[]> {
    let courses = db.courses
    
    if (filters) {
      if (filters.category) {
        courses = courses.filter(course => course.category === filters.category)
      }
      if (filters.difficulty) {
        courses = courses.filter(course => course.difficulty === filters.difficulty)
      }
      if (filters.isPublished !== undefined) {
        courses = courses.filter(course => course.isPublished === filters.isPublished)
      }
    }
    
    return courses
  },

  async create(course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>): Promise<Course> {
    const newCourse: Course = {
      ...course,
      id: (db.courses.length + 1).toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    db.courses.push(newCourse)
    return newCourse
  },

  async update(id: string, updates: Partial<Course>): Promise<Course | null> {
    const index = db.courses.findIndex(course => course.id === id)
    if (index === -1) return null
    
    db.courses[index] = {
      ...db.courses[index],
      ...updates,
      updatedAt: new Date(),
    }
    return db.courses[index]
  },

  async delete(id: string): Promise<boolean> {
    const initialLength = db.courses.length
    db.courses = db.courses.filter(course => course.id !== id)
    return db.courses.length < initialLength
  },

  async incrementViewCount(id: string): Promise<void> {
    // In production, you might want to track views separately
    const course = await this.findById(id)
    if (course) {
      // Track views in a separate table in production
    }
  },
}

// Resource operations
export const resourceDB = {
  async findById(id: string): Promise<Resource | null> {
    return db.resources.find(resource => resource.id === id) || null
  },

  async list(filters?: {
    type?: 'cheatsheet' | 'pdf' | 'video' | 'article' | 'tool'
    category?: string
    isPublished?: boolean
  }): Promise<Resource[]> {
    let resources = db.resources
    
    if (filters) {
      if (filters.type) {
        resources = resources.filter(resource => resource.type === filters.type)
      }
      if (filters.category) {
        resources = resources.filter(resource => resource.category === filters.category)
      }
      if (filters.isPublished !== undefined) {
        resources = resources.filter(resource => resource.isPublished === filters.isPublished)
      }
    }
    
    return resources
  },

  async create(resource: Omit<Resource, 'id' | 'createdAt' | 'updatedAt' | 'downloadCount'>): Promise<Resource> {
    const newResource: Resource = {
      ...resource,
      id: (db.resources.length + 1).toString(),
      downloadCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    db.resources.push(newResource)
    return newResource
  },

  async update(id: string, updates: Partial<Resource>): Promise<Resource | null> {
    const index = db.resources.findIndex(resource => resource.id === id)
    if (index === -1) return null
    
    db.resources[index] = {
      ...db.resources[index],
      ...updates,
      updatedAt: new Date(),
    }
    return db.resources[index]
  },

  async delete(id: string): Promise<boolean> {
    const initialLength = db.resources.length
    db.resources = db.resources.filter(resource => resource.id !== id)
    return db.resources.length < initialLength
  },

  async incrementDownloadCount(id: string): Promise<void> {
    const resource = await this.findById(id)
    if (resource) {
      resource.downloadCount += 1
      await this.update(id, { downloadCount: resource.downloadCount })
    }
  },
}

// Category operations
export const categoryDB = {
  async findById(id: string): Promise<Category | null> {
    return db.categories.find(category => category.id === id) || null
  },

  async findBySlug(slug: string): Promise<Category | null> {
    return db.categories.find(category => category.slug === slug) || null
  },

  async list(): Promise<Category[]> {
    return db.categories
  },

  async create(category: Omit<Category, 'id' | 'createdAt'>): Promise<Category> {
    const newCategory: Category = {
      ...category,
      id: (db.categories.length + 1).toString(),
      createdAt: new Date(),
    }
    db.categories.push(newCategory)
    return newCategory
  },

  async update(id: string, updates: Partial<Category>): Promise<Category | null> {
    const index = db.categories.findIndex(category => category.id === id)
    if (index === -1) return null
    
    db.categories[index] = {
      ...db.categories[index],
      ...updates,
    }
    return db.categories[index]
  },

  async delete(id: string): Promise<boolean> {
    const initialLength = db.categories.length
    db.categories = db.categories.filter(category => category.id !== id)
    return db.categories.length < initialLength
  },
}

// Statistics
export const statsDB = {
  async getDashboardStats() {
    return {
      totalUsers: db.users.length,
      totalCourses: db.courses.length,
      totalResources: db.resources.length,
      totalDownloads: db.resources.reduce((sum, resource) => sum + resource.downloadCount, 0),
      publishedCourses: db.courses.filter(course => course.isPublished).length,
      publishedResources: db.resources.filter(resource => resource.isPublished).length,
    }
  },
}