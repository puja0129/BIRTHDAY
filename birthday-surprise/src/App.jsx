import { useState, lazy, Suspense } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { SITE_CONFIG } from './data/content'
import { MediaProvider } from './context/MediaContext'
import HeroSection from './sections/HeroSection'
import SectionErrorBoundary from './components/SectionErrorBoundary'
import { ViewportSection } from './components/DeferredRender'

import './styles/musicPlayer.css'
import './styles/mediaManager.css'

// Lazy-load everything below the hero so initial render is instantaneous
const PasswordScreen        = lazy(() => import('./sections/PasswordScreen'))
const Navigation            = lazy(() => import('./components/Navigation'))
const MusicPlayer           = lazy(() => import('./components/MusicPlayer'))
const MediaManager          = lazy(() => import('./components/MediaManager'))
const CountdownSection      = lazy(() => import('./sections/CountdownSection'))
const TimelineSection       = lazy(() => import('./sections/TimelineSection'))
const BrotherExeSection     = lazy(() => import('./sections/BrotherExeSection'))
const MemoryUniverseSection = lazy(() => import('./sections/MemoryUniverseSection'))
const BrotherSongsSection   = lazy(() => import('./sections/BrotherSongsSection'))
const GallerySection        = lazy(() => import('./sections/GallerySection'))
const OurMemoriesSection    = lazy(() => import('./sections/OurMemoriesSection'))
const PhotoAlbumSection     = lazy(() => import('./sections/PhotoAlbumSection'))
const VideoSection          = lazy(() => import('./sections/VideoSection'))
const TomJerrySection       = lazy(() => import('./sections/TomJerrySection'))
const FightsSection         = lazy(() => import('./sections/FightsSection'))
const SiblingChaosSection   = lazy(() => import('./sections/SiblingChaosSection'))
const RemindsMeSection      = lazy(() => import('./sections/RemindsMeSection'))
const CareHubSection        = lazy(() => import('./sections/CareHubSection'))
const BondSection           = lazy(() => import('./sections/BondSection'))
const YeKaisaRishtaSection  = lazy(() => import('./sections/YeKaisaRishtaSection'))
const ChaptersSection       = lazy(() => import('./sections/ChaptersSection'))
const PujuCornerSection     = lazy(() => import('./sections/PujuCornerSection'))
const WishesSection         = lazy(() => import('./sections/WishesSection'))
const TeddySection          = lazy(() => import('./sections/TeddySection'))
const LetterSection         = lazy(() => import('./sections/LetterSection'))
const BirthdaySection       = lazy(() => import('./sections/BirthdaySection'))
const Footer                = lazy(() => import('./components/Footer'))

function LazyBlock({ children }) {
  return (
    <SectionErrorBoundary>
      <Suspense fallback={<div className="section-lazy-placeholder" aria-hidden="true" />}>
        {children}
      </Suspense>
    </SectionErrorBoundary>
  )
}

function AppInner() {
  const [unlocked, setUnlocked]         = useState(!SITE_CONFIG.passwordEnabled)
  const [entered, setEntered]           = useState(false)
  const [showMediaMgr, setShowMediaMgr] = useState(false)

  const handleEnter = () => {
    setEntered(true)
    setTimeout(() => {
      document.getElementById('countdown')?.scrollIntoView({ behavior: 'smooth' })
    }, 150)
  }

  if (!unlocked) {
    return (
      <Suspense fallback={null}>
        <AnimatePresence>
          <PasswordScreen onUnlock={() => setUnlocked(true)} />
        </AnimatePresence>
      </Suspense>
    )
  }

  return (
    <>
      {entered && (
        <Suspense fallback={null}>
          <Navigation />
          <MusicPlayer />
        </Suspense>
      )}

      {/* Floating Manage Memories studio button (revealed once inside) */}
      {entered && (
        <motion.button
          type="button"
          className="media-trigger-btn"
          onClick={() => setShowMediaMgr(true)}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          whileHover={{ scale: 1.05 }}
          aria-label="Open Manage Memories studio"
        >
          🎨 Manage Memories
        </motion.button>
      )}

      <main>
        <SectionErrorBoundary>
          <HeroSection onEnter={handleEnter} hasEntered={entered} />
        </SectionErrorBoundary>

        {entered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <LazyBlock><CountdownSection /></LazyBlock>
            <LazyBlock><TimelineSection /></LazyBlock>
            <ViewportSection id="brother-exe" minHeight={720}><LazyBlock><BrotherExeSection /></LazyBlock></ViewportSection>
            <ViewportSection id="memories" minHeight={780}><LazyBlock><MemoryUniverseSection /></LazyBlock></ViewportSection>
            <ViewportSection id="brother-songs" minHeight={920}><LazyBlock><BrotherSongsSection /></LazyBlock></ViewportSection>
            <ViewportSection id="gallery" minHeight={1750}><LazyBlock><GallerySection /></LazyBlock></ViewportSection>
            <ViewportSection id="our-memories" minHeight={1100}><LazyBlock><OurMemoriesSection /></LazyBlock></ViewportSection>
            <ViewportSection id="album" minHeight={1450}><LazyBlock><PhotoAlbumSection /></LazyBlock></ViewportSection>
            <ViewportSection id="videos" minHeight={960}><LazyBlock><VideoSection /></LazyBlock></ViewportSection>
            <ViewportSection id="tom-and-jerry" minHeight={860}><LazyBlock><TomJerrySection /></LazyBlock></ViewportSection>
            <ViewportSection id="fights" minHeight={1100}><LazyBlock><FightsSection /></LazyBlock></ViewportSection>
            <ViewportSection id="sibling-chaos" minHeight={1100}><LazyBlock><SiblingChaosSection /></LazyBlock></ViewportSection>
            <ViewportSection id="reminds-me" minHeight={950}><LazyBlock><RemindsMeSection /></LazyBlock></ViewportSection>
            <ViewportSection id="care-hub" minHeight={850}><LazyBlock><CareHubSection /></LazyBlock></ViewportSection>
            <ViewportSection id="bond" minHeight={950}><LazyBlock><BondSection /></LazyBlock></ViewportSection>
            <ViewportSection id="rishta" minHeight={1050}><LazyBlock><YeKaisaRishtaSection /></LazyBlock></ViewportSection>
            <ViewportSection id="chapters" minHeight={950}><LazyBlock><ChaptersSection /></LazyBlock></ViewportSection>
            <ViewportSection id="puju-corner" minHeight={950}><LazyBlock><PujuCornerSection /></LazyBlock></ViewportSection>
            <ViewportSection id="wishes" minHeight={1650}><LazyBlock><WishesSection /></LazyBlock></ViewportSection>
            <ViewportSection id="teddy" minHeight={900}><LazyBlock><TeddySection /></LazyBlock></ViewportSection>
            <ViewportSection id="letter" minHeight={880}><LazyBlock><LetterSection /></LazyBlock></ViewportSection>
            <ViewportSection id="birthday" minHeight={900}><LazyBlock><BirthdaySection /></LazyBlock></ViewportSection>
            <ViewportSection id="site-footer" minHeight={320}><LazyBlock><Footer /></LazyBlock></ViewportSection>
          </motion.div>
        )}
      </main>

      {/* Memory & Scrapbook Studio */}
      <AnimatePresence>
        {showMediaMgr && (
          <SectionErrorBoundary>
            <Suspense fallback={null}>
              <MediaManager onClose={() => setShowMediaMgr(false)} />
            </Suspense>
          </SectionErrorBoundary>
        )}
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <MediaProvider>
        <AppInner />
      </MediaProvider>
    </MotionConfig>
  )
}
