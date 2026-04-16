// Security logging and monitoring system
interface SecurityEvent {
  type: string
  ip: string
  path?: string
  details: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  timestamp?: string
  userId?: string
  userAgent?: string
}

interface RequestLog {
  ip: string
  userAgent: string
  method: string
  path: string
  timestamp: string
  userId?: string
}

interface RequestCompleteLog extends RequestLog {
  status: number
  duration: number
}

export class SecurityLogger {
  private logs: SecurityEvent[] = []
  private requestLogs: RequestLog[] = []
  private maxLogs = 10000 // Keep last 10,000 logs in memory
  
  // Log security events
  logSecurityEvent(event: SecurityEvent): void {
    const fullEvent = {
      ...event,
      timestamp: event.timestamp || new Date().toISOString(),
    }
    
    this.logs.push(fullEvent)
    
    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }
    
    // In production, send to external logging service
    this.sendToExternalLogging(fullEvent)
    
    // Console log for development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SECURITY] ${fullEvent.severity}: ${fullEvent.type} - ${fullEvent.details}`)
    }
  }
  
  // Log incoming requests
  logRequest(request: RequestLog): void {
    this.requestLogs.push(request)
    
    // Keep only recent logs
    if (this.requestLogs.length > this.maxLogs) {
      this.requestLogs = this.requestLogs.slice(-this.maxLogs)
    }
  }
  
  // Log completed requests
  logRequestComplete(request: RequestCompleteLog): void {
    // Store in request logs
    this.requestLogs.push(request)
    
    // Keep only recent logs
    if (this.requestLogs.length > this.maxLogs) {
      this.requestLogs = this.requestLogs.slice(-this.maxLogs)
    }
    
    // Log slow requests
    if (request.duration > 1000) { // > 1 second
      this.logSecurityEvent({
        type: 'SLOW_REQUEST',
        ip: request.ip,
        path: request.path,
        details: `Request took ${request.duration}ms`,
        severity: 'LOW',
        userAgent: request.userAgent,
      })
    }
    
    // Log failed requests
    if (request.status >= 400) {
      this.logSecurityEvent({
        type: 'REQUEST_FAILED',
        ip: request.ip,
        path: request.path,
        details: `Request failed with status ${request.status}`,
        severity: request.status >= 500 ? 'HIGH' : 'MEDIUM',
        userAgent: request.userAgent,
      })
    }
  }
  
  // Get recent security events
  getRecentEvents(limit: number = 100): SecurityEvent[] {
    return this.logs.slice(-limit).reverse()
  }
  
  // Get recent requests
  getRecentRequests(limit: number = 100): RequestLog[] {
    return this.requestLogs.slice(-limit).reverse()
  }
  
  // Get statistics
  getStatistics() {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    
    const recentEvents = this.logs.filter(event => 
      new Date(event.timestamp!) >= oneHourAgo
    )
    
    const recentRequests = this.requestLogs.filter(request =>
      new Date(request.timestamp) >= oneHourAgo
    )
    
    return {
      totalEvents: this.logs.length,
      totalRequests: this.requestLogs.length,
      eventsLastHour: recentEvents.length,
      requestsLastHour: recentRequests.length,
      eventsBySeverity: this.getEventsBySeverity(),
      topIPs: this.getTopIPs(),
      topPaths: this.getTopPaths(),
    }
  }
  
  // Get events grouped by severity
  private getEventsBySeverity() {
    const severityCounts = {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
      CRITICAL: 0,
    }
    
    this.logs.forEach(event => {
      severityCounts[event.severity]++
    })
    
    return severityCounts
  }
  
  // Get top IPs by request count
  private getTopIPs(limit: number = 10) {
    const ipCounts = new Map<string, number>()
    
    this.requestLogs.forEach(request => {
      ipCounts.set(request.ip, (ipCounts.get(request.ip) || 0) + 1)
    })
    
    return Array.from(ipCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([ip, count]) => ({ ip, count }))
  }
  
  // Get top paths by request count
  private getTopPaths(limit: number = 10) {
    const pathCounts = new Map<string, number>()
    
    this.requestLogs.forEach(request => {
      pathCounts.set(request.path, (pathCounts.get(request.path) || 0) + 1)
    })
    
    return Array.from(pathCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([path, count]) => ({ path, count }))
  }
  
  // Send to external logging service (stub for production)
  private sendToExternalLogging(event: SecurityEvent): void {
    // In production, implement:
    // 1. Send to SIEM (Splunk, ELK, etc.)
    // 2. Send to cloud logging (CloudWatch, Stackdriver, etc.)
    // 3. Send to security monitoring platform
    
    // Example: Send to hypothetical security API
    if (process.env.NODE_ENV === 'production') {
      // fetch('https://security-logs.example.com/api/events', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(event),
      // }).catch(error => {
      //   console.error('Failed to send security event:', error)
      // })
    }
  }
  
  // Export logs for analysis
  exportLogs(format: 'json' | 'csv' = 'json'): string {
    if (format === 'csv') {
      const headers = ['timestamp', 'type', 'severity', 'ip', 'path', 'details']
      const rows = this.logs.map(event => [
        event.timestamp,
        event.type,
        event.severity,
        event.ip,
        event.path || '',
        event.details.replace(/"/g, '""'),
      ])
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
      ].join('\n')
      
      return csvContent
    }
    
    return JSON.stringify(this.logs, null, 2)
  }
}

// Global logger instance
export const securityLogger = new SecurityLogger()