import { useState, useRef, Suspense, useMemo, useEffect, lazy } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMedia } from '../context/MediaContext'
import { HERO_FLOATING_NOTES, GALLERY_PHOTOS } from '../data/content'
import { SafePhoto, getMediaFitStyle } from '../components/SafeMedia'
import SectionErrorBoundary from '../components/SectionErrorBoundary'
import { useIsMobile, useWebGLSupport } from '../components/DeferredRender'
import '../styles/hero.css'

const HeroEnvelopeCanvas = lazy(() => import('../components/HeroEnvelopeCanvas'))

// Scattered floating ambient icons placed across the entire hero viewport (not clumped)
const SCATTERED_ELEMENTS = [
  { id: 'se1',  icon: '🎈', x: '6%',  y: '14%', size: '1.9rem', dur: 4.4, amp: 14, rot: 8 },
  { id: 'se2',  icon: '🎂', x: '89%', y: '10%', size: '1.8rem', dur: 5.1, amp: 12, rot: -10 },
  { id: 'se3',  icon: '✨', x: '24%', y: '10%', size: '1.3rem', dur: 3.6, amp: 10, rot: 14 },
  { id: 'se4',  icon: '💖', x: '75%', y: '18%', size: '1.4rem', dur: 4.0, amp: 12, rot: -12 },
  { id: 'se5',  icon: '☁️', x: '43%', y: '6%',  size: '2.2rem', dur: 6.2, amp: 9,  rot: 4 },
  { id: 'se6',  icon: '⭐', x: '17%', y: '47%', size: '1.35rem',dur: 3.9, amp: 13, rot: 15 },
  { id: 'se7',  icon: '🦋', x: '82%', y: '44%', size: '1.55rem',dur: 4.5, amp: 15, rot: -14 },
  { id: 'se8',  icon: '🎊', x: '10%', y: '78%', size: '1.65rem',dur: 4.8, amp: 12, rot: 10 },
  { id: 'se9',  icon: '🩷', x: '34%', y: '86%', size: '1.35rem',dur: 4.1, amp: 11, rot: -8 },
  { id: 'se10', icon: '🎂', x: '64%', y: '88%', size: '1.7rem', dur: 5.0, amp: 13, rot: 9 },
  { id: 'se11', icon: '🎈', x: '91%', y: '79%', size: '1.9rem', dur: 4.6, amp: 14, rot: -9 },
  { id: 'se12', icon: '🌟', x: '50%', y: '91%', size: '1.45rem',dur: 3.8, amp: 10, rot: 12 },
  { id: 'se13', icon: '🎀', x: '70%', y: '7%',  size: '1.5rem', dur: 4.3, amp: 11, rot: -11 },
  { id: 'se14', icon: '☁️', x: '27%', y: '68%', size: '2.0rem', dur: 5.8, amp: 9,  rot: 3 },
  { id: 'se15', icon: '💫', x: '74%', y: '67%', size: '1.4rem', dur: 4.2, amp: 12, rot: -15 },
  { id: 'se16', icon: '🤍', x: '4%',  y: '54%', size: '1.3rem', dur: 4.7, amp: 10, rot: 10 },
  { id: 'se17', icon: '🎈', x: '94%', y: '52%', size: '1.65rem',dur: 4.9, amp: 13, rot: -7 },
  { id: 'se18', icon: '✨', x: '56%', y: '14%', size: '1.3rem', dur: 3.7, amp: 10, rot: 14 },
]

function EnvelopeCssFallback({ unsealed, onClick }) {
  return (
    <button
      type="button"
      className={`hero-envelope-fallback ${unsealed ? 'hero-envelope-fallback--open' : ''}`}
      onClick={onClick}
      aria-label="Open birthday envelope"
    >
      <span className="hero-envelope-fallback__flap" />
      <span className="hero-envelope-fallback__seal">{unsealed ? '💖' : '💌'}</span>
      <span className="hero-envelope-fallback__text font-hand">
        {unsealed ? 'Opened for Mahir ✨' : 'Tap to Open 🎀'}
      </span>
    </button>
  )
}

function ConfettiBurst({ intense = false }) {
  const pieces = useMemo(() => {
    const count = intense ? 48 : 24
    const colors = ['#ff8eb8', '#ffd97d', '#8be0c5', '#8bc8ff', '#b99aff', '#ffa97a']
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2
      const dist  = (intense ? 140 : 85) + (i % 6) * 44
      return {
        id: i,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 40,
        rot: (i * 53) % 360,
        color: colors[i % colors.length],
        size: 7 + (i % 5) * 2,
      }
    })
  }, [intense])

  return (
    <div className="hero-burst-layer" aria-hidden="true">
      {pieces.map(p => (
        <motion.span
          key={p.id}
          className="hero-burst-piece"
          style={{
            background: p.color,
            width: `${p.size}px`,
            height: `${p.size}px`,
          }}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{ x: p.dx, y: p.dy, scale: 1.1, opacity: 0, rotate: p.rot }}
          transition={{ duration: intense ? 1.1 : 0.9, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

export default function HeroSection({ onEnter, hasEntered }) {
  const { getSectionOrFallback } = useMedia()
  const [unsealed, setUnsealed]       = useState(false)
  const [envelopeBurst, setEnvBurst]  = useState(false)
  const [entering, setEntering]       = useState(false)
  const [activeNote, setActiveNote]   = useState(null)
  const [canvasReady, setCanvasReady] = useState(false)
  const pointerRef = useRef({ x: 0, y: 0 })
  const orbitRef   = useRef(null)
  const isMobile   = useIsMobile(768)
  const isCompact  = useIsMobile(1181)
  const webglOk    = useWebGLSupport()

  useEffect(() => {
    if (!webglOk || canvasReady) return
    let cancelled = false
    let idleId = null
    let fallbackTimer = null

    const scheduleUpgrade = () => {
      if (cancelled) return
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => {
          if (!cancelled) setCanvasReady(true)
        }, { timeout: 600 })
      } else {
        fallbackTimer = setTimeout(() => {
          if (!cancelled) setCanvasReady(true)
        }, 120)
      }
    }

    if (document.readyState === 'complete') {
      scheduleUpgrade()
    } else {
      window.addEventListener('load', scheduleUpgrade, { once: true })
    }

    return () => {
      cancelled = true
      window.removeEventListener('load', scheduleUpgrade)
      if (idleId !== null) window.cancelIdleCallback?.(idleId)
      if (fallbackTimer !== null) clearTimeout(fallbackTimer)
    }
  }, [webglOk, canvasReady])

  const heroPhotos = useMemo(() => {
    const picked = getSectionOrFallback('hero', 7, 0, 'photo')
    const staticPics = GALLERY_PHOTOS.filter(p => p.src).map(p => ({ ...p, url: p.src }))
    return picked.length > 0 ? picked : staticPics
  }, [getSectionOrFallback])

  // Direct DOM parallax transform without triggering full React tree re-renders
  const updatePointer = (clientX, clientY) => {
    if (!window.innerWidth || !window.innerHeight) return
    const nx = (clientX / window.innerWidth) * 2 - 1
    const ny = -((clientY / window.innerHeight) * 2 - 1)
    pointerRef.current = { x: nx, y: ny }
    if (orbitRef.current && window.innerWidth > 1180) {
      orbitRef.current.style.transform = `translate3d(${(nx * 4.5).toFixed(1)}px, ${(-ny * 3.6).toFixed(1)}px, 0)`
    }
  }

  const handleToggleEnvelope = () => {
    const next = !unsealed
    setUnsealed(next)
    if (next) {
      setEnvBurst(true)
      setTimeout(() => setEnvBurst(false), 950)
    }
  }

  const handleEnterWorld = () => {
    if (entering) return
    setUnsealed(true)
    setEntering(true)
    window.dispatchEvent(new CustomEvent('start-birthday-music'))
    setTimeout(() => {
      onEnter?.()
      setEntering(false)
    }, hasEntered ? 350 : 900)
  }

  const visibleDeco = isMobile ? SCATTERED_ELEMENTS.slice(0, 10) : SCATTERED_ELEMENTS

  return (
    <section
      id="home"
      className="hero"
      onMouseMove={e => updatePointer(e.clientX, e.clientY)}
    >
      {/* Animated dreamy pastel sky + bokeh */}
      <div className="hero__aurora" aria-hidden="true" />
      <div className="hero__bokeh" aria-hidden="true">
        <span className="bokeh-dot bokeh-dot--1" />
        <span className="bokeh-dot bokeh-dot--2" />
        <span className="bokeh-dot bokeh-dot--3" />
        <span className="bokeh-dot bokeh-dot--4" />
      </div>

      {/* Random floating pastel confetti, hearts, cakes, butterflies & clouds across the section */}
      <div className="hero__scattered" aria-hidden="true">
        {visibleDeco.map((el, i) => (
          <span
            key={el.id}
            className="hero-float-el"
            style={{
              left: el.x,
              top: el.y,
              fontSize: el.size,
              '--amp': `${-el.amp}px`,
              '--rot': `${el.rot}deg`,
              '--dur': `${el.dur}s`,
              '--delay': `${(i * 0.14).toFixed(2)}s`,
            }}
          >
            {el.icon}
          </span>
        ))}
      </div>

      {/* Main Responsive Stage Container */}
      <div className="hero__stage">
        {/* Interactive 3D Envelope + Pastel Sky Canvas (code-split, idle-deferred & WebGL-guarded) */}
        <motion.div
          className="hero__envelope-stage"
          initial={{ opacity: 0, y: -24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          onPointerEnter={() => { if (webglOk && !canvasReady) setCanvasReady(true) }}
        >
          <div className="hero__canvas">
            <SectionErrorBoundary fallback={<EnvelopeCssFallback unsealed={unsealed} onClick={handleToggleEnvelope} />}>
              {webglOk && canvasReady ? (
                <Suspense fallback={<EnvelopeCssFallback unsealed={unsealed} onClick={handleToggleEnvelope} />}>
                  <HeroEnvelopeCanvas
                    unsealed={unsealed}
                    entering={entering}
                    pointerRef={pointerRef}
                    onToggleEnvelope={handleToggleEnvelope}
                    heroPhotos={heroPhotos.slice(5, 7)}
                    isMobile={isMobile}
                  />
                </Suspense>
              ) : (
                <EnvelopeCssFallback unsealed={unsealed} onClick={handleToggleEnvelope} />
              )}
            </SectionErrorBoundary>
          </div>

          <button
            type="button"
            className={`hero__envelope-pill ${unsealed ? 'hero__envelope-pill--open' : ''}`}
            onClick={handleToggleEnvelope}
          >
            {unsealed ? '💌 Opened! Tap to close back' : '💌 Tap the envelope to open Puju’s note'}
          </button>

          {/* Pop-out ticket revealed when the 3D envelope unseals */}
          <AnimatePresence>
            {unsealed && (
              <motion.div
                className="hero__ticket"
                initial={{ opacity: 0, y: 16, scale: 0.85, rotate: -2 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, y: -8, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 240, damping: 18 }}
              >
                <span>🎀</span>
                <p>
                  <strong>5 December Pass:</strong> Unlimited teasing, full masti, and mandatory khaana checks all day from Puju 😂❤️
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Central Glassy Invitation Card */}
        <motion.div
          className="hero__card"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12 }}
        >
          <div className="hero__card-tape hero__card-tape--left" aria-hidden="true" />
          <div className="hero__card-tape hero__card-tape--right" aria-hidden="true" />

          <motion.div
            className="hero__top-pill"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            ✨ 5 December · Made by your Puju ✨
          </motion.div>

          <motion.h1
            className="hero__greeting font-hand"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
          >
            Hey, Mahir! 👀
          </motion.h1>

          <motion.p
            className="hero__hook font-serif"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42 }}
          >
            Okay, don&apos;t act cool right now. You already know I was never going to send just a normal Happy Birthday text 😂❤️
          </motion.p>

          <motion.div
            className="hero__story-body"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.52 }}
          >
            <p>
              Made this little page just for you, from your <strong>Puju</strong> — your{' '}
              <span className="tag-chip tag-chip--pink">pagal</span>,{' '}
              <span className="tag-chip tag-chip--peach">masti khor</span>,{' '}
              <span className="tag-chip tag-chip--lavender">nakhrebaaz</span> sister who argues with you, pulls your leg, bothers you nonstop, and still cares way more than she admits.
            </p>
            <p>
              As annoying as you are, you&apos;re still <span className="tag-chip tag-chip--yellow">my pagal bhai</span> and{' '}
              <span className="tag-chip tag-chip--blue">my comfort person</span> — the one I fight with over nothing and run to first when it matters.{' '}
              So here is a small corner with our fights, our masti, our pictures, and all the things I usually skip saying out loud.
            </p>
          </motion.div>

          <motion.p
            className="hero__nudge font-hand"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.62 }}
          >
            Go on, tap the button below. Let&apos;s see if you don&apos;t smile 😂❤️
          </motion.p>

          <motion.div
            className="hero__signature"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <strong>From your Puju,</strong>
            <span>who is definitely going to keep bothering you forever 🎀</span>
          </motion.div>

          <motion.div
            className="hero__cta-wrap"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.78 }}
          >
            <motion.button
              type="button"
              className="hero__enter-btn"
              onClick={handleEnterWorld}
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              <span>{hasEntered ? 'Open Birthday Section 🎉' : 'Take a Look Inside ✨'}</span>
            </motion.button>
            <span className="hero__hint">Tap any photo card around the screen for Puju&apos;s side notes 👀</span>
          </motion.div>
        </motion.div>

        {/* 5 Playful Floating Sibling Cards */}
        <div ref={orbitRef} className="hero__cards-orbit">
          {HERO_FLOATING_NOTES.map((note, idx) => {
            const item = heroPhotos[idx]
            return (
              <motion.button
                type="button"
                key={note.id}
                className={`hero-polaroid hero-polaroid--${idx + 1}`}
                initial={{ opacity: 0, scale: 0.78, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.25 + idx * 0.09, duration: 0.5, type: 'spring', stiffness: 190 }}
                whileHover={{ scale: 1.08, y: -6, rotate: 0, zIndex: 25 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActiveNote(activeNote?.id === note.id ? null : { ...note, photo: item })}
              >
                <span className="hero-polaroid__tape" style={{ background: note.tint }} aria-hidden="true" />
                <span className="hero-polaroid__badge">{note.tag}</span>
                <div className="hero-polaroid__img-wrap" style={{ background: note.tint }}>
                  {item?.url ? (
                    <SafePhoto
                      src={item.url}
                      alt={item.caption || note.caption}
                      priority={!isCompact && idx < 2}
                      sizes={isCompact ? '(max-width: 600px) 44vw, 220px' : '180px'}
                      fallbackEmoji={note.emoji}
                      fallbackText={note.tag}
                      style={getMediaFitStyle(item)}
                    />
                  ) : (
                    <span className="hero-polaroid__emoji">{note.emoji}</span>
                  )}
                </div>
                <span className="hero-polaroid__caption font-hand">{note.caption}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Tiny secret pop-up when clicking any Polaroid card */}
      <AnimatePresence>
        {activeNote && (
          <motion.div
            className="hero-mini-note"
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            onClick={() => setActiveNote(null)}
          >
            <span>{activeNote.emoji}</span>
            <p>{activeNote.secret}</p>
            <small>tap to close ✕</small>
          </motion.div>
        )}
      </AnimatePresence>

      {(envelopeBurst || entering) && <ConfettiBurst intense={entering} />}
    </section>
  )
}
