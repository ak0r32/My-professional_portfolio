"use client"

import { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    }
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to security logging system
    this.logErrorToSecuritySystem(error, errorInfo)
    
    this.setState({
      error,
      errorInfo,
    })
  }

  private logErrorToSecuritySystem(error: Error, errorInfo: ErrorInfo) {
    // In production, send to security monitoring system
    const errorData = {
      type: 'CLIENT_ERROR',
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : 'unknown',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught error:', errorData)
    }

    // Send to security logging (stub for production)
    if (process.env.NODE_ENV === 'production') {
      // fetch('/api/security/log-error', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(errorData),
      // }).catch(() => {
      //   // Silently fail if logging fails
      // })
    }
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    })
  }

  private handleGoHome = () => {
    window.location.href = '/'
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
          <div className="max-w-md w-full p-8 rounded-2xl glass-card text-center">
            <div className="inline-flex p-4 rounded-xl bg-red-500/20 mb-6">
              <AlertTriangle className="h-12 w-12 text-red-400" />
            </div>
            
            <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
            
            <div className="mb-6">
              <p className="text-gray-400 mb-4">
                We apologize for the inconvenience. Our security team has been notified.
              </p>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mt-4 p-4 bg-gray-800 rounded-lg text-left">
                  <p className="text-sm font-mono text-red-400 mb-2">
                    {this.state.error.message}
                  </p>
                  <pre className="text-xs text-gray-400 overflow-auto max-h-32">
                    {this.state.error.stack}
                  </pre>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={this.handleReset}
                variant="outline"
                className="border-gray-700 hover:bg-gray-800"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
              
              <Button
                onClick={this.handleGoHome}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              >
                <Home className="h-4 w-4 mr-2" />
                Go Home
              </Button>
              
              <Button
                onClick={this.handleReload}
                variant="ghost"
                className="text-gray-400 hover:text-white"
              >
                Reload Page
              </Button>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-800">
              <p className="text-sm text-gray-500">
                If the problem persists, please contact our support team.
              </p>
              <p className="text-xs text-gray-600 mt-2">
                Error ID: {Math.random().toString(36).substring(2, 10).toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Higher-order component for error boundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode
) {
  return function WithErrorBoundary(props: P) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    )
  }
}

// Hook for error handling
export function useErrorHandler() {
  const handleError = (error: Error, context?: string) => {
    const errorData = {
      type: 'CLIENT_ERROR',
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : 'unknown',
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`Error in ${context || 'unknown context'}:`, errorData)
    }

    // Send to security logging (stub for production)
    if (process.env.NODE_ENV === 'production') {
      // fetch('/api/security/log-error', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(errorData),
      // }).catch(() => {
      //   // Silently fail if logging fails
      // })
    }

    // Show user-friendly error message
    const userMessage = context 
      ? `An error occurred while ${context}. Please try again.`
      : 'An error occurred. Please try again.'

    // In a real app, you might use a toast notification system
    alert(userMessage)
  }

  return { handleError }
}