"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Shield, 
  AlertTriangle, 
  Lock, 
  Eye, 
  Users,
  Activity,
  BarChart3,
  Clock,
  Globe,
  Cpu,
  Network,
  FileText,
  Download,
  Upload,
  Key,
  Server
} from 'lucide-react'

interface SecurityEvent {
  type: string
  ip: string
  path?: string
  details: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  timestamp: string
}

interface SecurityStats {
  totalEvents: number
  totalRequests: number
  eventsLastHour: number
  requestsLastHour: number
  eventsBySeverity: {
    LOW: number
    MEDIUM: number
    HIGH: number
    CRITICAL: number
  }
  topIPs: Array<{ ip: string; count: number }>
  topPaths: Array<{ path: string; count: number }>
}

interface LoginAttempt {
  id: string
  email: string
  ip: string
  timestamp: string
  success: boolean
  userAgent: string
  location?: string
}

interface BlockedRequest {
  id: string
  ip: string
  path: string
  reason: string
  timestamp: string
  userAgent: string
}

export function SecurityDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'login-attempts' | 'blocked-requests'>('overview')
  const [securityStats, setSecurityStats] = useState<SecurityStats>({
    totalEvents: 0,
    totalRequests: 0,
    eventsLastHour: 0,
    requestsLastHour: 0,
    eventsBySeverity: { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 },
    topIPs: [],
    topPaths: [],
  })
  
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([
    {
      type: 'AUTH_SUCCESS',
      ip: '192.168.1.100',
      path: '/api/auth/login',
      details: 'User authenticated successfully',
      severity: 'LOW',
      timestamp: new Date().toISOString(),
    },
    {
      type: 'RATE_LIMIT_EXCEEDED',
      ip: '203.0.113.45',
      path: '/api/contact',
      details: 'Rate limit exceeded: 6/5 requests',
      severity: 'MEDIUM',
      timestamp: new Date(Date.now() - 300000).toISOString(),
    },
    {
      type: 'MALICIOUS_PATTERN_DETECTED',
      ip: '198.51.100.23',
      path: '/api/upload',
      details: 'Potential SQL injection detected',
      severity: 'HIGH',
      timestamp: new Date(Date.now() - 600000).toISOString(),
    },
    {
      type: 'ACCOUNT_LOCKED_AUTO',
      ip: '192.168.1.150',
      path: '/api/auth/login',
      details: 'Account locked due to 5 failed attempts',
      severity: 'HIGH',
      timestamp: new Date(Date.now() - 900000).toISOString(),
    },
  ])
  
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>([
    {
      id: '1',
      email: 'admin@example.com',
      ip: '192.168.1.100',
      timestamp: new Date().toISOString(),
      success: true,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      location: 'New York, US',
    },
    {
      id: '2',
      email: 'user@example.com',
      ip: '203.0.113.45',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      success: false,
      userAgent: 'curl/7.68.0',
      location: 'London, UK',
    },
    {
      id: '3',
      email: 'attacker@evil.com',
      ip: '198.51.100.23',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      success: false,
      userAgent: 'python-requests/2.25.1',
      location: 'Unknown',
    },
  ])
  
  const [blockedRequests, setBlockedRequests] = useState<BlockedRequest[]>([
    {
      id: '1',
      ip: '203.0.113.45',
      path: '/api/contact',
      reason: 'Rate limit exceeded',
      timestamp: new Date().toISOString(),
      userAgent: 'curl/7.68.0',
    },
    {
      id: '2',
      ip: '198.51.100.23',
      path: '/api/upload',
      reason: 'Malicious pattern detected (SQL injection)',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      userAgent: 'python-requests/2.25.1',
    },
    {
      id: '3',
      ip: '192.0.2.1',
      path: '/admin',
      reason: 'Unauthorized access attempt',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      userAgent: 'Mozilla/5.0 (compatible; MSIE 6.0; Windows NT 5.1)',
    },
  ])
  
  // Simulate fetching security data
  useEffect(() => {
    const interval = setInterval(() => {
      // Update stats
      setSecurityStats(prev => ({
        ...prev,
        totalEvents: securityEvents.length,
        totalRequests: 1250,
        eventsLastHour: securityEvents.filter(e => 
          new Date(e.timestamp) > new Date(Date.now() - 60 * 60 * 1000)
        ).length,
        requestsLastHour: 85,
        eventsBySeverity: {
          LOW: securityEvents.filter(e => e.severity === 'LOW').length,
          MEDIUM: securityEvents.filter(e => e.severity === 'MEDIUM').length,
          HIGH: securityEvents.filter(e => e.severity === 'HIGH').length,
          CRITICAL: securityEvents.filter(e => e.severity === 'CRITICAL').length,
        },
        topIPs: [
          { ip: '192.168.1.100', count: 45 },
          { ip: '203.0.113.45', count: 23 },
          { ip: '198.51.100.23', count: 12 },
        ],
        topPaths: [
          { path: '/', count: 450 },
          { path: '/api/contact', count: 120 },
          { path: '/api/auth/login', count: 85 },
        ],
      }))
    }, 5000)
    
    return () => clearInterval(interval)
  }, [securityEvents])
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'bg-green-500/20 text-green-400'
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-400'
      case 'HIGH': return 'bg-orange-500/20 text-orange-400'
      case 'CRITICAL': return 'bg-red-500/20 text-red-400'
      default: return 'bg-gray-500/20 text-gray-400'
    }
  }
  
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'LOW': return <Shield className="h-4 w-4" />
      case 'MEDIUM': return <AlertTriangle className="h-4 w-4" />
      case 'HIGH': return <Lock className="h-4 w-4" />
      case 'CRITICAL': return <AlertTriangle className="h-4 w-4" />
      default: return <Shield className="h-4 w-4" />
    }
  }
  
  return (
    <section id="security" className="py-20">
      <div className="container-padding">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-500/10 mb-4">
            <Shield className="h-4 w-4 text-red-400" />
            <span className="text-sm font-medium text-red-400">Security Dashboard</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Real-time Security Monitoring
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Monitor security events, login attempts, and blocked requests in real-time.
            This dashboard shows the security posture of your application.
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
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-2 rounded-lg transition-all ${
                activeTab === 'overview'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Overview</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-6 py-2 rounded-lg transition-all ${
                activeTab === 'events'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4" />
                <span>Security Events</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                  {securityEvents.length}
                </span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('login-attempts')}
              className={`px-6 py-2 rounded-lg transition-all ${
                activeTab === 'login-attempts'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Login Attempts</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                  {loginAttempts.length}
                </span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('blocked-requests')}
              className={`px-6 py-2 rounded-lg transition-all ${
                activeTab === 'blocked-requests'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Lock className="h-4 w-4" />
                <span>Blocked Requests</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                  {blockedRequests.length}
                </span>
              </div>
            </button>
          </div>
        </motion.div>
        
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-8"
          >
            {/* Stats Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl glass-card text-center">
                <div className="inline-flex p-3 rounded-xl bg-red-500/20 mb-4">
                  <Activity className="h-6 w-6 text-red-400" />
                </div>
                <div className="text-3xl font-bold mb-2">{securityStats.totalEvents}</div>
                <div className="text-sm text-gray-400">Total Security Events</div>
              </div>
              
              <div className="p-6 rounded-2xl glass-card text-center">
                <div className="inline-flex p-3 rounded-xl bg-orange-500/20 mb-4">
                  <Globe className="h-6 w-6 text-orange-400" />
                </div>
                <div className="text-3xl font-bold mb-2">{securityStats.totalRequests}</div>
                <div className="text-sm text-gray-400">Total Requests</div>
              </div>
              
              <div className="p-6 rounded-2xl glass-card text-center">
                <div className="inline-flex p-3 rounded-xl bg-yellow-500/20 mb-4">
                  <Clock className="h-6 w-6 text-yellow-400" />
                </div>
                <div className="text-3xl font-bold mb-2">{securityStats.eventsLastHour}</div>
                <div className="text-sm text-gray-400">Events Last Hour</div>
              </div>
              
              <div className="p-6 rounded-2xl glass-card text-center">
                <div className="inline-flex p-3 rounded-xl bg-green-500/20 mb-4">
                  <Shield className="h-6 w-6 text-green-400" />
                </div>
                <div className="text-3xl font-bold mb-2">100%</div>
                <div className="text-sm text-gray-400">Security Score</div>
              </div>
            </div>
            
            {/* Severity Distribution */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-2xl glass-card">
                <h3 className="font-semibold text-lg mb-4">Events by Severity</h3>
                <div className="space-y-4">
                  {Object.entries(securityStats.eventsBySeverity).map(([severity, count]) => (
                    <div key={severity} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getSeverityIcon(severity)}
                        <span className="capitalize">{severity.toLowerCase()}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${
                              severity === 'LOW' ? 'bg-green-500' :
                              severity === 'MEDIUM' ? 'bg-yellow-500' :
                              severity === 'HIGH' ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${(count / Math.max(1, securityStats.totalEvents)) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Top IPs */}
              <div className="p-6 rounded-2xl glass-card">
                <h3 className="font-semibold text-lg mb-4">Top IP Addresses</h3>
                <div className="space-y-4">
                  {securityStats.topIPs.map((ip, index) => (
                    <div key={ip.ip} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Network className="h-4 w-4 text-gray-400" />
                        <span className="font-mono text-sm">{ip.ip}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-400">{ip.count} requests</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          index === 0 ? 'bg-green-500/20 text-green-400' :
                          index === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-orange-500/20 text-orange-400'
                        }`}>
                          #{index + 1}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Security Features */}
            <div className="p-6 rounded-2xl glass-card">
              <h3 className="font-semibold text-lg mb-6">Active Security Protections</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-gray-800/50">
                  <div className="flex items-center space-x-3 mb-2">
                    <Lock className="h-5 w-5 text-green-400" />
                    <span className="font-medium">Rate Limiting</span>
                  </div>
                  <p className="text-sm text-gray-400">Prevents brute force and DoS attacks</p>
                </div>
                
                <div className="p-4 rounded-xl bg-gray-800/50">
                  <div className="flex items-center space-x-3 mb-2">
                    <Shield className="h-5 w-5 text-green-400" />
                    <span className="font-medium">XSS Protection</span>
                  </div>
                  <p className="text-sm text-gray-400">Blocks cross-site scripting attacks</p>
                </div>
                
                <div className="p-4 rounded-xl bg-gray-800/50">
                  <div className="flex items-center space-x-3 mb-2">
                    <Cpu className="h-5 w-5 text-green-400" />
                    <span className="font-medium">Input Validation</span>
                  </div>
                  <p className="text-sm text-gray-400">Validates and sanitizes all user input</p>
                </div>
                
                <div className="p-4 rounded-xl bg-gray-800/50">
                  <div className="flex items-center space-x-3 mb-2">
                    <Key className="h-5 w-5 text-green-400" />
                    <span className="font-medium">JWT Authentication</span>
                  </div>
                  <p className="text-sm text-gray-400">Secure token-based authentication</p>
                </div>
                
                <div className="p-4 rounded-xl bg-gray-800/50">
                  <div className="flex items-center space-x-3 mb-2">
                    <FileText className="h-5 w-5 text-green-400" />
                    <span className="font-medium">CSP Headers</span>
                  </div>
                  <p className="text-sm text-gray-400">Content Security Policy enforcement</p>
                </div>
                
                <div className="p-4 rounded-xl bg-gray-800/50">
                  <div className="flex items-center space-x-3 mb-2">
                    <Server className="h-5 w-5 text-green-400" />
                    <span className="font-medium">Security Logging</span>
                  </div>
                  <p className="text-sm text-gray-400">Comprehensive audit trail</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Security Events Tab */}
        {activeTab === 'events' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="space-y-4">
              {securityEvents.map((event, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="p-6 rounded-2xl glass-card hover-glow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getSeverityIcon(event.severity)}
                      <div>
                        <h4 className="font-semibold">{event.type}</h4>
                        <p className="text-sm text-gray-400">{event.path}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                      <span className={`px-3 py-1 text-xs rounded-full ${getSeverityColor(event.severity)}`}>
                        {event.severity}
                      </span>
                      <span className="text-sm text-gray-400">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-300 text-sm mb-2">{event.details}</p>
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <Globe className="h-4 w-4" />
                        <span className="font-mono">{event.ip}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-400">
                        {new Date(event.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
        
        {/* Login Attempts Tab */}
        {activeTab === 'login-attempts' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="space-y-4">
              {loginAttempts.map((attempt, index) => (
                <motion.div
                  key={attempt.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="p-6 rounded-2xl glass-card hover-glow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold">{attempt.email}</h4>
                      <p className="text-sm text-gray-400">{attempt.location}</p>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                      <span className={`px-3 py-1 text-xs rounded-full ${
                        attempt.success 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {attempt.success ? 'SUCCESS' : 'FAILED'}
                      </span>
                      <span className="text-sm text-gray-400">
                        {new Date(attempt.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center space-x-2 text-sm text-gray-400 mb-2">
                        <Globe className="h-4 w-4" />
                        <span className="font-mono">{attempt.ip}</span>
                      </div>
                      <p className="text-sm text-gray-400 truncate">{attempt.userAgent}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-400">
                        {new Date(attempt.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
        
        {/* Blocked Requests Tab */}
        {activeTab === 'blocked-requests' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="space-y-4">
              {blockedRequests.map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="p-6 rounded-2xl glass-card hover-glow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold">{request.path}</h4>
                      <p className="text-sm text-gray-400">{request.reason}</p>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                      <span className="px-3 py-1 text-xs rounded-full bg-red-500/20 text-red-400">
                        BLOCKED
                      </span>
                      <span className="text-sm text-gray-400">
                        {new Date(request.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center space-x-2 text-sm text-gray-400 mb-2">
                        <Globe className="h-4 w-4" />
                        <span className="font-mono">{request.ip}</span>
                      </div>
                      <p className="text-sm text-gray-400 truncate">{request.userAgent}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-400">
                        {new Date(request.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
        
        {/* Security Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 p-8 rounded-3xl glass-card bg-gradient-to-r from-gray-900 to-gray-800"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold mb-2">Security Status: <span className="text-green-400">SECURE</span></h3>
              <p className="text-gray-400">
                All security protections are active and functioning correctly.
                No critical vulnerabilities detected.
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <div className="flex items-center space-x-2">
                <Shield className="h-6 w-6 text-green-400" />
                <span className="text-2xl font-bold">100%</span>
              </div>
              <div className="text-sm text-gray-400">Security Score</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}