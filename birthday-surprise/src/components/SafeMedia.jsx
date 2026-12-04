import { useState, useEffect } from 'react'

/**
 * Returns object-fit / object-position styling that preserves full photos by
 * default, honoring custom crop only when explicitly edited by the user.
 */
export function getMediaFitStyle(item, fallbackFit = 'contain') {
  if (item?.cropEdited && item?.crop?.fit === 'cover') {
    return {
      objectFit: 'cover',
      objectPosition: item.crop.position || 'center center',
    }
  }
  return {
    objectFit: fallbackFit,
    objectPosition: 'center center',
  }
}

/**
 * SafePhoto & SafeVideo — Progressive, overflow-safe media components
 * with async decoding, lazy loading, shimmer placeholder, and graceful fallback
 * so unavailable/slow assets never show broken-image icons or collapse cards.
 */
export function SafePhoto({
  src,
  alt = 'Birthday memory photo',
  className = '',
  style,
  priority = false,
  fallbackEmoji = '📸',
  fallbackText = 'Memory unavailable',
  onLoad,
  onError,
}) {
  const [status, setStatus] = useState(src ? 'loading' : 'error')

  useEffect(() => {
    setStatus(src ? 'loading' : 'error')
  }, [src])

  if (!src || status === 'error') {
    return (
      <div
        className={`safe-media-fallback ${className}`}
        role="img"
        aria-label={alt}
        style={style}
      >
        <span className="safe-media-fallback__icon" aria-hidden="true">{fallbackEmoji}</span>
        <small className="safe-media-fallback__text">{fallbackText}</small>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`safe-media-img ${status === 'loading' ? 'safe-media-img--loading' : 'safe-media-img--ready'} ${className}`}
      style={style}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onLoad={(e) => {
        setStatus('loaded')
        onLoad?.(e)
      }}
      onError={(e) => {
        setStatus('error')
        onError?.(e)
      }}
    />
  )
}

export function SafeVideo({
  src,
  poster,
  className = '',
  style,
  controls = false,
  autoPlay = false,
  muted = true,
  playsInline = true,
  preload = 'none',
  onEnded,
  onLoadedMetadata,
  onLoadedData,
  onError,
  fallbackEmoji = '🎬',
  fallbackText = 'Video clip unavailable',
}) {
  const [failed, setFailed] = useState(!src)

  useEffect(() => {
    setFailed(!src)
  }, [src])

  if (!src || failed) {
    return (
      <div className={`safe-media-fallback ${className}`} style={style}>
        <span className="safe-media-fallback__icon" aria-hidden="true">{fallbackEmoji}</span>
        <small className="safe-media-fallback__text">{fallbackText}</small>
      </div>
    )
  }

  return (
    <video
      src={src}
      poster={poster}
      className={className}
      style={style}
      controls={controls}
      autoPlay={autoPlay}
      muted={muted}
      playsInline={playsInline}
      preload={autoPlay ? 'metadata' : preload}
      onEnded={onEnded}
      onLoadedMetadata={onLoadedMetadata}
      onLoadedData={onLoadedData}
      onError={(e) => {
        setFailed(true)
        onError?.(e)
      }}
    />
  )
}
