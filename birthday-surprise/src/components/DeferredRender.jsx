import { useState, useEffect, useRef } from 'react'

/**
 * Tracks mobile viewport width reactively across resize and orientation changes.
 */
export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener?.('change', update)
    window.addEventListener('orientationchange', update)
    return () => {
      mq.removeEventListener?.('change', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [breakpoint])

  return isMobile
}

/**
 * Checks whether the browser supports WebGL cleanly without crashing.
 */
export function useWebGLSupport() {
  const [supported] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const canvas = document.createElement('canvas')
      return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
    } catch {
      return false
    }
  })
  return supported
}

/**
 * Mounts heavy children (e.g. Three.js WebGL Canvases) only while within rootMargin
 * of the viewport so multiple WebGL contexts don't compete or lose context on mobile.
 */
export function NearViewportCanvas({
  children,
  fallback = null,
  rootMargin = '320px 0px',
  className = '',
  keepMounted = false,
}) {
  const hostRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const webglOk = useWebGLSupport()

  useEffect(() => {
    const el = hostRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (keepMounted) {
          if (entry.isIntersecting) setVisible(true)
        } else {
          setVisible(entry.isIntersecting)
        }
      },
      { rootMargin }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin, keepMounted])

  return (
    <div ref={hostRef} className={className}>
      {visible && webglOk ? children : fallback}
    </div>
  )
}

/**
 * Defers downloading and mounting below-the-fold lazy section chunks & media
 * until scrolled near the viewport or explicitly requested via menu click.
 * Preserves an anchor ID while unloaded so navigation menu links always resolve.
 */
export function ViewportSection({
  id,
  minHeight = 680,
  rootMargin = '950px 0px',
  children,
}) {
  const hostRef = useRef(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (mounted) return

    const onRevealRequest = (e) => {
      const targetId = e.detail?.id
      if (!targetId || targetId === id) {
        setMounted(true)
      }
    }
    window.addEventListener('nav-reveal-section', onRevealRequest)

    const el = hostRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMounted(true)
      return () => window.removeEventListener('nav-reveal-section', onRevealRequest)
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMounted(true)
          io.disconnect()
        }
      },
      { rootMargin }
    )
    io.observe(el)

    return () => {
      window.removeEventListener('nav-reveal-section', onRevealRequest)
      io.disconnect()
    }
  }, [id, mounted, rootMargin])

  if (mounted) {
    return children
  }

  return (
    <div
      ref={hostRef}
      id={id}
      className="section-lazy-placeholder"
      style={{ minHeight: `${minHeight}px` }}
      aria-hidden="true"
    />
  )
}
