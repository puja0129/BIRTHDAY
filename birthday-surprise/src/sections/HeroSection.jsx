import { useState, useRef, Suspense, useMemo, lazy } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMedia } from '../context/MediaContext'
import { HERO_FLOATING_NOTES, GALLERY_PHOTOS } from '../data/content'
import { SafePhoto } from '../components/SafeMedia'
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
        {unsealed ? 'Unsealed for Mahir ✨' : 'For My Pagal Bhai 🎀'}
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
  const pointerRef = useRef({ x: 0, y: 0 })
  const orbitRef   = useRef(null)
  const isMobile   = useIsMobile(768)
  const webglOk    = useWebGLSupport()

  const heroPhotos = useMemo(() => {
    const picked = getSectionOrFallback('hero', 5, 0, 'photo')
    const staticPics = GALLERY_PHOTOS.filter(p => p.src).map(p => ({ ...p, url: p.src }))
    const combined = picked.length > 0 ? picked : staticPics
    return [0, 1, 2, 3, 4].map(idx => combined[idx] || null)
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
          <motion.span
            key={el.id}
            className="hero-float-el"
            style={{ left: el.x, top: el.y, fontSize: el.size }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{
              opacity: [0.55, 0.9, 0.55],
              scale: 1,
              y: [0, -el.amp, 0],
              rotate: [-el.rot, el.rot, -el.rot],
            }}
            transition={{
              duration: el.dur,
              delay: i * 0.08,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {el.icon}
          </motion.span>
        ))}
      </div>

      {/* Main Responsive Stage Container */}
      <div className="hero__stage">
        {/* Interactive 3D Envelope + Pastel Sky Canvas (code-split + WebGL-guarded) */}
        <motion.div
          className="hero__envelope-stage"
          initial={{ opacity: 0, y: -24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        >
          <div className="hero__canvas">
            <SectionErrorBoundary fallback={<EnvelopeCssFallback unsealed={unsealed} onClick={handleToggleEnvelope} />}>
              {webglOk ? (
                <Suspense fallback={<EnvelopeCssFallback unsealed={unsealed} onClick={handleToggleEnvelope} />}>
                  <HeroEnvelopeCanvas
                    unsealed={unsealed}
                    entering={entering}
                    pointerRef={pointerRef}
                    onToggleEnvelope={handleToggleEnvelope}
                    heroPhotos={heroPhotos}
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
            {unsealed ? '💌 Unsealed! Tap to fold back' : '💌 Tap the 3D envelope to unseal Puju’s secret card!'}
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
                  <strong>Official 5 December Pass:</strong> Unlimited leg-pulling, zero drama timeouts &amp; mandatory feeding for Mr. Drama King — approved by Puju! 😂❤️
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
            ✨ 5 December Edition · World&apos;s Most Annoying Sister Presents ✨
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
            So, Mr. Drama King... don&apos;t act surprised. You know your sister is never capable of doing anything normally. 😂❤️
          </motion.p>

          <motion.div
            className="hero__story-body"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.52 }}
          >
            <p>
              This little world is made just for you, by your <strong>Puju</strong>. Your{' '}
              <span className="tag-chip tag-chip--pink">pagal</span>,{' '}
              <span className="tag-chip tag-chip--peach">masti khor</span>,{' '}
              <span className="tag-chip tag-chip--lavender">nakhrebaaz</span>, drama-baaz sister who fights with you, irritates you, pulls your leg, makes random demands and somehow loves you more than she ever says.
            </p>
            <p>
              You might be <span className="tag-chip tag-chip--yellow">my favourite headache</span> and{' '}
              <span className="tag-chip tag-chip--blue">my forever partner in chaos</span>, annoying yet totally irreplaceable — the one I fight with and still love the most.{' '}
              <strong>My brother, my safe place.</strong> So I made this little corner of the internet just for us: a little bit of our fights, our masti, our memories, our nonsense and a whole lot of love.
            </p>
          </motion.div>

          <motion.p
            className="hero__nudge font-hand"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.62 }}
          >
            Now stop acting cool and enter. I know you&apos;re smiling already. 😂❤️
          </motion.p>

          <motion.div
            className="hero__signature"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <strong>From your Puju,</strong>
            <span>Your permanently annoying sister — who never behaves normally. 🎀</span>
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
              <span>{hasEntered ? 'Jump to Birthday Surprise 🎉' : 'Enter Our Little World ✨'}</span>
            </motion.button>
            <span className="hero__hint">Tap any floating card around the page for Puju&apos;s secret comments 👀</span>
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
                      priority={idx < 2}
                      fallbackEmoji={note.emoji}
                      fallbackText={note.tag}
                      style={{ objectPosition: item?.crop?.position || 'center 22%' }}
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
