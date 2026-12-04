import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX, Play, Pause, Music } from 'lucide-react'
import { SITE_CONFIG } from '../data/content'
import { MY_AUDIO_SRC } from '../data/myMedia'

export default function MusicPlayer() {
  const [playing, setPlaying]   = useState(false)
  const [muted, setMuted]       = useState(false)
  const [volume, setVolume]     = useState(0.35)
  const [expanded, setExpanded] = useState(false)
  const [started, setStarted]   = useState(false)
  const [missing, setMissing]   = useState(false)
  const audioRef   = useRef(null)
  const missingRef = useRef(false)
  const checkedRef = useRef(false)

  // Lazily verify & load audio only when triggered so SPA /* -> index.html never causes broken audio errors
  const ensureAudioReady = useCallback(async () => {
    if (audioRef.current) return audioRef.current
    if (missingRef.current) return null

    let src = MY_AUDIO_SRC
    if (!src && SITE_CONFIG.musicSrc && !checkedRef.current) {
      checkedRef.current = true
      try {
        const res = await fetch(SITE_CONFIG.musicSrc, { method: 'HEAD' })
        const ct = res.headers.get('content-type') || ''
        if (res.ok && ct.startsWith('audio/')) {
          src = SITE_CONFIG.musicSrc
        }
      } catch {
        src = null
      }
    }

    if (!src) {
      missingRef.current = true
      setMissing(true)
      return null
    }

    const audio = new Audio(src)
    audio.loop = true
    audio.volume = volume
    audio.muted = muted
    audio.onerror = () => {
      missingRef.current = true
      setMissing(true)
      setPlaying(false)
    }
    audioRef.current = audio
    return audio
  }, [muted, volume])

  useEffect(() => {
    const handleEnterMusic = async () => {
      const audio = await ensureAudioReady()
      if (!audio) return
      audio.play()
        .then(() => {
          setStarted(true)
          setPlaying(true)
        })
        .catch(() => {})
    }

    const handleBrotherSongPlay = () => {
      if (!audioRef.current) return
      audioRef.current.pause()
      setPlaying(false)
    }

    window.addEventListener('start-birthday-music', handleEnterMusic)
    window.addEventListener('brother-song-play', handleBrotherSongPlay)
    return () => {
      window.removeEventListener('start-birthday-music', handleEnterMusic)
      window.removeEventListener('brother-song-play', handleBrotherSongPlay)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        audioRef.current = null
      }
    }
  }, [ensureAudioReady])

  const toggle = async () => {
    const audio = await ensureAudioReady()
    if (!audio) return

    if (!started || !playing) {
      window.dispatchEvent(new CustomEvent('background-music-play'))
      audio.play()
        .then(() => {
          setStarted(true)
          setPlaying(true)
        })
        .catch(() => {
          setMissing(true)
        })
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  const toggleMute = () => {
    if (!audioRef.current) return
    audioRef.current.muted = !muted
    setMuted(v => !v)
  }

  const changeVolume = (e) => {
    const v = parseFloat(e.target.value)
    setVolume(v)
    if (audioRef.current) audioRef.current.volume = v
  }

  if (!SITE_CONFIG.musicEnabled) return null

  return (
    <motion.div
      className="music-player"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1, duration: 0.6 }}
    >
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="music-player__panel"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
          >
            <div className="music-player__row">
              <button
                type="button"
                className="music-player__btn"
                onClick={toggle}
                aria-label={playing ? 'Pause background music' : 'Play background music'}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <span className="music-player__label">
                {missing ? 'Drop .mp3 in MY/' : !started ? 'Play music' : playing ? 'Playing ♪' : 'Paused'}
              </span>
              <button
                type="button"
                className="music-player__btn"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute music' : 'Mute music'}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={changeVolume}
              className="music-player__volume"
              aria-label="Volume"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        className={`music-player__icon-btn ${playing ? 'music-player__icon-btn--playing' : ''}`}
        onClick={() => setExpanded(v => !v)}
        aria-label="Toggle music controls"
        aria-expanded={expanded}
      >
        <Music size={18} color="#b04a78" />
      </button>
    </motion.div>
  )
}
