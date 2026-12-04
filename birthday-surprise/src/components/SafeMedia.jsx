import { useState, useEffect } from 'react'
import { MEDIA_VARIANT_MAP } from '../data/myMedia'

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
 * with responsive WebP srcSet, intrinsic aspect dimensions, async decoding,
 * lazy loading, shimmer placeholder, and graceful fallback.
 */
export function SafePhoto({
  src,
  srcSet,
  sizes,
  width,
  height,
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

  const variant = src ? MEDIA_VARIANT_MAP.get(src) : null
  const isLightbox = className.includes('lightbox') || className.includes('video-modal__player')
  const resolvedSrc = (isLightbox ? variant?.fullUrl : variant?.mediumUrl) || src
  const resolvedSrcSet = srcSet || variant?.srcSet || undefined
  const resolvedSizes =
    sizes ||
    (resolvedSrcSet
      ? isLightbox
        ? '(max-width: 768px) 94vw, 88vw'
        : priority
          ? '(max-width: 768px) 44vw, 240px'
          : '(max-width: 640px) 84vw, (max-width: 1024px) 44vw, 380px'
      : undefined)
  const resolvedW = width || variant?.width
  const resolvedH = height || variant?.height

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
      src={resolvedSrc}
      srcSet={resolvedSrcSet}
      sizes={resolvedSizes}
      width={resolvedW}
      height={resolvedH}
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
