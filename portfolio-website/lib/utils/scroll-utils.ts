/**
 * Utility functions for smooth scrolling and navigation
 * All functions are SSR-safe (check for browser environment)
 */

/**
 * Check if we're in a browser environment
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

/**
 * Safe access to window with fallback
 */
function getWindow(): Window | null {
  return isBrowser() ? window : null
}

/**
 * Safe access to document with fallback
 */
function getDocument(): Document | null {
  return isBrowser() ? document : null
}

/**
 * Scrolls to an element with the given ID with smooth animation
 * @param elementId The ID of the element to scroll to (without the #)
 * @param offset Offset in pixels (for fixed headers)
 * @param behavior Scroll behavior ('smooth' or 'auto')
 */
export function scrollToElement(
  elementId: string, 
  offset: number = 80, 
  behavior: ScrollBehavior = 'smooth'
): void {
  if (!isBrowser()) return
  
  const element = document.getElementById(elementId)
  
  if (!element) {
    console.warn(`Element with id "${elementId}" not found`)
    return
  }

  const elementPosition = element.getBoundingClientRect().top
  const offsetPosition = elementPosition + window.pageYOffset - offset

  window.scrollTo({
    top: offsetPosition,
    behavior
  })
}

/**
 * Scroll to a specific Y position with smooth animation
 */
export function scrollToPosition(
  position: number, 
  behavior: ScrollBehavior = 'smooth'
): void {
  if (!isBrowser()) return
  
  window.scrollTo({
    top: position,
    behavior
  })
}

/**
 * Scroll to the top of the page
 */
export function scrollToTop(behavior: ScrollBehavior = 'smooth'): void {
  if (!isBrowser()) return
  
  window.scrollTo({
    top: 0,
    behavior
  })
}

/**
 * Scroll to a specific element by selector
 */
export function scrollToSelector(
  selector: string, 
  offset: number = 80, 
  behavior: ScrollBehavior = 'smooth'
): void {
  if (!isBrowser()) return
  
  const element = document.querySelector(selector)
  if (!element) {
    console.warn(`Element with selector "${selector}" not found`)
    return
  }

  const elementPosition = element.getBoundingClientRect().top
  const offsetPosition = elementPosition + window.pageYOffset - offset

  window.scrollTo({
    top: offsetPosition,
    behavior
  })
}

/**
 * Scroll to a specific section by ID (with or without #)
 */
export function scrollToSection(
  sectionId: string, 
  offset: number = 80, 
  behavior: ScrollBehavior = 'smooth'
): void {
  if (!isBrowser()) return
  
  // Remove # if present
  const cleanId = sectionId.replace('#', '')
  
  const element = document.getElementById(cleanId)
  if (!element) {
    console.warn(`Section with id "${cleanId}" not found`)
    return
  }

  const elementPosition = element.getBoundingClientRect().top
  const offsetPosition = elementPosition + window.pageYOffset - offset

  window.scrollTo({
    top: offsetPosition,
    behavior
  })
}

/**
 * Check if an element is in the viewport
 */
export function isElementInViewport(element: HTMLElement): boolean {
  if (!isBrowser()) return false
  
  const rect = element.getBoundingClientRect()
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  )
}

/**
 * Scroll to element with offset for fixed header
 */
export function scrollToElementWithOffset(
  elementId: string, 
  offset: number = 80, 
  behavior: ScrollBehavior = 'smooth'
): void {
  if (!isBrowser()) return
  
  const element = document.getElementById(elementId)
  if (!element) {
    console.warn(`Element with id "${elementId}" not found`)
    return
  }

  const elementPosition = element.getBoundingClientRect().top
  const offsetPosition = elementPosition + window.pageYOffset - offset

  window.scrollTo({
    top: offsetPosition,
    behavior
  })
}

/**
 * Handle navigation to a section (for navbar links)
 */
export function navigateToSection(
  sectionId: string, 
  offset: number = 80, 
  updateUrl: boolean = true
): void {
  if (!isBrowser()) return
  
  // Remove # if present
  const cleanId = sectionId.replace('#', '')
  
  // Scroll to section
  scrollToElement(cleanId, offset)
  
  // Update URL hash without scrolling
  if (updateUrl) {
    window.history.pushState(null, '', `#${cleanId}`)
  }
}

/**
 * Get current scroll position
 */
export function getScrollPosition(): number {
  if (!isBrowser()) return 0
  return window.pageYOffset || document.documentElement.scrollTop
}

/**
 * Check if we're at the bottom of the page
 */
export function isAtBottom(threshold: number = 100): boolean {
  if (!isBrowser()) return false
  return (
    window.innerHeight + window.scrollY >= 
    document.body.offsetHeight - threshold
  )
}

/**
 * Check if we're at the top of the page
 */
export function isAtTop(threshold: number = 0): boolean {
  if (!isBrowser()) return true
  return window.scrollY <= threshold
}

/**
 * Smooth scroll to bottom
 */
export function scrollToBottom(): void {
  if (!isBrowser()) return
  
  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: 'smooth'
  })
}

/**
 * Check if element is in viewport with threshold
 */
export function isElementInViewportWithThreshold(
  element: HTMLElement, 
  threshold: number = 100
): boolean {
  if (!isBrowser()) return false
  
  const rect = element.getBoundingClientRect()
  return (
    rect.top >= -threshold &&
    rect.left >= -threshold &&
    rect.bottom <= (window.innerHeight + threshold) &&
    rect.right <= (window.innerWidth + threshold)
  )
}