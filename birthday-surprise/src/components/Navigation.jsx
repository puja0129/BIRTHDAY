import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { SITE_CONFIG } from '../data/content'
import '../styles/nav.css'

const NAV_LINKS = [
  { label: 'Home',         href: '#home',          icon: '🏠' },
  { label: 'Our Story',    href: '#story',         icon: '📖' },
  { label: 'Brother.exe',  href: '#brother-exe',   icon: '💻' },
  { label: 'Songs',        href: '#brother-songs', icon: '🎵' },
  { label: 'Polaroids',    href: '#gallery',       icon: '📸' },
  { label: 'Memories',     href: '#our-memories',  icon: '🎞️' },
  { label: 'Album',        href: '#album',         icon: '🖼️' },
  { label: 'Tom & Jerry',  href: '#tom-and-jerry', icon: '🐱' },
  { label: 'Fights',       href: '#fights',        icon: '⚡' },
  { label: 'Chaos',        href: '#sibling-chaos', icon: '😂' },
  { label: 'Reminds Me',   href: '#reminds-me',    icon: '💭' },
  { label: 'Care & Rules', href: '#care-hub',      icon: '🩺' },
  { label: 'Rishta',       href: '#rishta',        icon: '💫' },
  { label: 'Chapters',     href: '#chapters',      icon: '📑' },
  { label: 'Promises',     href: '#puju-corner',   icon: '🤝' },
  { label: 'Wishes',       href: '#wishes',        icon: '🌟' },
  { label: 'Teddy',        href: '#teddy',         isTeddy: true },
  { label: 'Letter',       href: '#letter',        icon: '💌' },
  { label: 'Cake',         href: '#birthday',      icon: '🎂' },
]

function TeddyBearNavIcon() {
  return (
    <svg
      className="nav__teddy-icon"
      viewBox="0 0 24 24"
      width="15"
      height="15"
      aria-hidden="true"
    >
      <circle cx="6.2" cy="6.6" r="3.4" fill="#d99b6c" />
      <circle cx="6.2" cy="6.6" r="1.8" fill="#ffd9e6" />
      <circle cx="17.8" cy="6.6" r="3.4" fill="#d99b6c" />
      <circle cx="17.8" cy="6.6" r="1.8" fill="#ffd9e6" />
      <circle cx="12" cy="13.2" r="7.4" fill="#e5ab7d" />
      <ellipse cx="12" cy="15.3" rx="3.4" ry="2.6" fill="#ffeedd" />
      <circle cx="9.2" cy="11.8" r="1" fill="#3e2418" />
      <circle cx="14.8" cy="11.8" r="1" fill="#3e2418" />
      <ellipse cx="12" cy="14.2" rx="1.3" ry="0.95" fill="#522c1d" />
      <path d="M10.7 15.8q1.3 1.1 2.6 0" fill="none" stroke="#522c1d" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="7.4" cy="14.4" r="1.25" fill="#ff9ec0" opacity="0.7" />
      <circle cx="16.6" cy="14.4" r="1.25" fill="#ff9ec0" opacity="0.7" />
    </svg>
  )
}

function NavItemContent({ link }) {
  return (
    <>
      <span className="nav__item-icon" aria-hidden="true">
        {link.isTeddy ? <TeddyBearNavIcon /> : link.icon}
      </span>
      <span className="nav__item-label">{link.label}</span>
    </>
  )
}

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const navRef = useRef(null)
  const observerRef = useRef(null)
  const navScrollCleanupRef = useRef(null)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = NAV_LINKS.map(l => l.href.slice(1))
    const observed = new Set()
    observerRef.current = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) setActiveSection(e.target.id)
        })
      },
      { rootMargin: '-22% 0px -60% 0px', threshold: 0 }
    )

    const scanAndObserve = () => {
      sections.forEach(id => {
        if (observed.has(id)) return
        const el = document.getElementById(id)
        if (el) {
          observed.add(id)
          observerRef.current?.observe(el)
        }
      })
    }

    scanAndObserve()
    const mainEl = document.querySelector('main')
    const mutObs = mainEl ? new MutationObserver(scanAndObserve) : null
    mutObs?.observe(mainEl, { childList: true, subtree: true })

    return () => {
      navScrollCleanupRef.current?.()
      mutObs?.disconnect()
      observerRef.current?.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const handleNavClick = (href) => {
    setMobileOpen(false)
    navScrollCleanupRef.current?.()
    navScrollCleanupRef.current = null

    const targetId = href.slice(1)
    if (targetId) setActiveSection(targetId)

    if (href === '#home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    let cancelled = false
    let pollTimer = null
    let stopTimer = null
    let resizeObs = null
    let lastScrollH = 0

    const cleanup = () => {
      cancelled = true
      if (pollTimer) clearTimeout(pollTimer)
      if (stopTimer) clearTimeout(stopTimer)
      resizeObs?.disconnect()
      window.removeEventListener('wheel', cleanup)
      window.removeEventListener('touchstart', cleanup)
    }
    navScrollCleanupRef.current = cleanup

    window.addEventListener('wheel', cleanup, { passive: true, once: true })
    window.addEventListener('touchstart', cleanup, { passive: true, once: true })

    const alignToElement = (el, smooth = true) => {
      const navHeight = navRef.current?.querySelector('.nav__bar')?.getBoundingClientRect().height || 76
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navHeight - 8)
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
    }

    const startTrackingShifts = (el) => {
      const mainEl = document.querySelector('main')
      if (!mainEl || typeof ResizeObserver === 'undefined') return
      lastScrollH = document.documentElement.scrollHeight
      resizeObs = new ResizeObserver(() => {
        if (cancelled) return
        const nextH = document.documentElement.scrollHeight
        if (Math.abs(nextH - lastScrollH) > 24) {
          lastScrollH = nextH
          const fresh = document.querySelector(href)
          if (fresh) alignToElement(fresh, true)
        }
      })
      resizeObs.observe(mainEl)
      stopTimer = setTimeout(cleanup, 1800)
    }

    const tryFindTarget = (attemptsLeft) => {
      if (cancelled) return
      const el = document.querySelector(href)
      if (el) {
        requestAnimationFrame(() => {
          if (cancelled) return
          alignToElement(el, true)
          startTrackingShifts(el)
        })
        return
      }
      if (attemptsLeft > 0) {
        pollTimer = setTimeout(() => tryFindTarget(attemptsLeft - 1), 60)
      } else {
        cleanup()
      }
    }

    tryFindTarget(45)
  }

  return (
    <nav ref={navRef} className={`nav ${scrolled ? 'nav--scrolled' : ''} ${mobileOpen ? 'nav--open' : ''}`} aria-label="Main menu">
      <div className="nav__bar">
        {/* Pastel scroll progress ribbon */}
        <motion.div className="nav__progress" style={{ scaleX }} />

        <div className="nav__inner">
          <motion.a
            className="nav__logo"
            href="#home"
            onClick={e => { e.preventDefault(); handleNavClick('#home') }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className="nav__logo-icon" aria-hidden="true">🎂</span>
            <span className="nav__logo-text">{SITE_CONFIG.brotherName}&apos;s World</span>
          </motion.a>

          {/* Desktop links — organized in 2 balanced pastel rows */}
          <ul className="nav__links">
            {NAV_LINKS.map((link, i) => {
              const isActive = activeSection === link.href.slice(1)
              return (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(0.02 * i + 0.08, 0.45) }}
                >
                  <a
                    className={`nav__link ${link.isTeddy ? 'nav__link--teddy' : ''} ${isActive ? 'nav__link--active' : ''}`}
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={e => { e.preventDefault(); handleNavClick(link.href) }}
                  >
                    <NavItemContent link={link} />
                  </a>
                </motion.li>
              )
            })}
          </ul>

          {/* Mobile / Tablet burger */}
          <button
            type="button"
            className={`nav__burger ${mobileOpen ? 'nav__burger--open' : ''}`}
            onClick={() => setMobileOpen(v => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Click-away backdrop for mobile / tablet drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="nav__backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Mobile / Tablet drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            className="nav__mobile"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
          >
            {NAV_LINKS.map(link => {
              const isActive = activeSection === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  className={`nav__mobile-link ${link.isTeddy ? 'nav__mobile-link--teddy' : ''} ${isActive ? 'nav__mobile-link--active' : ''}`}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={e => { e.preventDefault(); handleNavClick(link.href) }}
                >
                  <NavItemContent link={link} />
                </a>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
