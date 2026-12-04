/**
 * FloatingDecorations — Pastel scrapbook floating accents.
 * Uses pure GPU CSS keyframe animation instead of per-node JS rAF loops.
 */
import { useMemo } from 'react'

const DECORATION_SETS = {
  gold:        ['✨', '⭐', '🌟', '💫', '🌸', '☁️'],
  love:        ['🤍', '💖', '💛', '💜', '✨', '🦋'],
  funny:       ['😂', '😤', '🌪️', '💬', '🙃', '⚡'],
  nature:      ['🌸', '🌼', '🍀', '🦋', '☁️', '🌿'],
  birthday:    ['🎂', '🎈', '🎉', '🎊', '✨', '🎀'],
  bond:        ['💫', '✨', '🤍', '🦋', '🌙', '💜'],
  butterflies: ['🦋', '✨', '🌸', '☁️', '💖', '⭐'],
  teddy:       ['🧸', '🤍', '🥹', '🎀', '💛', '✨'],
  rishta:      ['🥹', '🤍', '😂', '❤️', '✨', '🧿'],
  album:       ['📸', '💖', '🌸', '✨', '🫶', '🎞️'],
  music:       ['🎵', '🎶', '🎧', '💿', '✨', '🤍'],
  tomjerry:    ['🐭', '🐱', '🧀', '💥', '🌪️', '😂'],
  flipbook:    ['🎞️', '📸', '🔖', '🫂', '🌸', '✨'],
  keepsake:    ['🤍', '💬', '🧸', '🎶', '🌧️', '🌟'],
  comic:       ['💬', '⚡', '💥', '🎭', '🤪', '✨'],
}

export default function FloatingDecorations({ set = 'gold', count = 10 }) {
  const decorations = useMemo(() => {
    const emojis = DECORATION_SETS[set] || DECORATION_SETS.gold
    return Array.from({ length: count }, (_, i) => ({
      id: `${set}-${i}`,
      emoji: emojis[i % emojis.length],
      x: 4 + ((i * 19.3 + 7) % 90),
      y: 6 + ((i * 23.7 + 11) % 84),
      size: 0.95 + (i % 4) * 0.28,
      duration: 3.4 + (i % 4) * 0.7,
      delay: (i * 0.45) % 3,
      amplitude: 8 + (i % 3) * 6,
      opacity: 0.25 + (i % 3) * 0.1,
    }))
  }, [set, count])

  return (
    <div className="float-deco-layer" aria-hidden="true">
      {decorations.map(d => (
        <span
          key={d.id}
          className="float-deco float-deco--animated"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            fontSize: `${d.size}rem`,
            opacity: d.opacity,
            '--float-amp': `${-d.amplitude}px`,
            '--float-dur': `${d.duration}s`,
            '--float-delay': `${d.delay}s`,
          }}
        >
          {d.emoji}
        </span>
      ))}
    </div>
  )
}
