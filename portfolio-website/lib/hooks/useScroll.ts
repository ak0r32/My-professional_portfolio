/**
 * React hooks for scrolling functionality
 */

import { useEffect, useState, useCallback } from 'react'
import { 
  scrollToElement, 
  scrollToSection, 
  navigateToSection,
  getScrollPosition,
  isAtTop,
  isAtBottom,
  isElementInViewport
} from '@/lib/utils'

/**
 * Hook for scrolling to elements
 */
export function useScroll() {
  const scrollTo = useCallback((elementId: string, offset: number = 80) => {
    scrollToElement(elementId, offset)
  }, [])

  const scrollToSectionById = useCallback((sectionId: string, offset: number = 80) => {
    scrollToSection(sectionId, offset)
  }, [])

  const navigate = useCallback((sectionId: string, offset: number = 80, updateUrl: boolean = true) => {
    navigateToSection(sectionId, offset, updateUrl)
  }, [])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const scrollToBottom = useCallback(() => {
    window.scrollTo({ 
      top: document.body.scrollHeight, 
      behavior: 'smooth' 
    })
  }, [])

  return {
    scrollTo,
    scrollToSection: scrollToSectionById,
    navigateToSection: navigate,
    scrollToTop,
    scrollToBottom
  }
}

/**
 * Hook for tracking scroll position
 */
export function useScrollPosition() {
  const [scrollPosition, setScrollPosition] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(null)

  useEffect(() => {
    let lastScrollY = window.scrollY
    let ticking = false
    let scrollTimeout: NodeJS.Timeout

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Update scroll direction
      if (currentScrollY > lastScrollY) {
        setScrollDirection('down')
      } else if (currentScrollY < lastScrollY) {
        setScrollDirection('up')
      }
      
      lastScrollY = currentScrollY
      setScrollPosition(currentScrollY)
      setIsScrolling(true)

      // Clear previous timeout
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
      }

      // Set timeout to mark scrolling as stopped
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false)
      }, 100)

      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollPosition(currentScrollY)
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    
    // Initial call
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeout) {
        clearTimeout(scrollTimeout)
      }
    }
  }, [])

  return {
    scrollPosition,
    isScrolling,
    scrollDirection,
    isAtTop: isAtTop(),
    isAtBottom: isAtBottom()
  }
}

/**
 * Hook for checking if an element is in viewport
 */
export function useElementInViewport(elementId: string) {
  const [isInViewport, setIsInViewport] = useState(false)

  useEffect(() => {
    const element = document.getElementById(elementId)
    if (!element) return

    const checkIfInViewport = () => {
      setIsInViewport(isElementInViewport(element))
    }

    // Initial check
    checkIfInViewport()

    // Add scroll listener
    window.addEventListener('scroll', checkIfInViewport, { passive: true })
    
    return () => {
      window.removeEventListener('scroll', checkIfInViewport)
    }
  }, [elementId])

  return isInViewport
}

/**
 * Hook for scroll-based animations
 */
export function useScrollAnimation(threshold: number = 0.1) {
  const [animatedElements, setAnimatedElements] = useState<Set<string>>(new Set())

  const animateOnScroll = useCallback((elementId: string) => {
    const element = document.getElementById(elementId)
    if (!element || animatedElements.has(elementId)) return

    const elementTop = element.getBoundingClientRect().top
    const elementVisible = threshold

    if (elementTop < window.innerHeight * (1 - elementVisible)) {
      setAnimatedElements(prev => {
        const newSet = new Set(prev)
        newSet.add(elementId)
        return newSet
      })
      element.classList.add('animate-in')
    }
  }, [animatedElements, threshold])

  useEffect(() => {
    const handleScroll = () => {
      // You can call animateOnScroll for specific elements here
      // Example: animateOnScroll('hero-section')
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [animateOnScroll])

  return {
    animatedElements,
    animateOnScroll
  }
}

/**
 * Hook for smooth scrolling to a section when a link is clicked
 */
export function useSectionNavigation(offset: number = 80) {
  const navigate = useCallback((sectionId: string) => {
    navigateToSection(sectionId, offset, true)
  }, [offset])

  return navigate
}

/**
 * Hook for handling scroll to top button visibility
 */
export function useScrollToTopButton(showThreshold: number = 300) {
  const [showButton, setShowButton] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowButton(window.scrollY > showThreshold)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    
    // Initial check
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [showThreshold])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return {
    showScrollToTopButton: showButton,
    scrollToTop
  }
}