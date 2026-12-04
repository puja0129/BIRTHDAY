/**
 * myMedia.js — Automatically bundles & exposes pre-optimized responsive WebP
 * photos, video poster thumbnails, videos, and audio inside d:\mahi\birthday-surprise\
 * while preserving every original file safely inside MY\.
 */
import optimizedManifest from './optimizedManifest.json'

const OPT_WEBP_GLOB = import.meta.glob(
  '/src/assets/optimized/*-{480,960,1440}.webp',
  { eager: true, query: '?url', import: 'default' }
)

const OPT_POSTER_GLOB = import.meta.glob(
  '/src/assets/optimized/posters/*-480.webp',
  { eager: true, query: '?url', import: 'default' }
)

const VIDEO_GLOB = import.meta.glob(
  '/MY/**/*.{mp4,mov,webm,m4v,MP4,MOV,WEBM,M4V}',
  { eager: true, query: '?url', import: 'default' }
)

const AUDIO_GLOB = import.meta.glob(
  '/MY/**/*.{mp3,wav,ogg,m4a,MP3,WAV,OGG,M4A}',
  { eager: true, query: '?url', import: 'default' }
)

const KNOWN_SECTIONS = new Set([
  'hero', 'story', 'memories', 'gallery', 'album', 'videos',
  'brother-songs', 'tom-and-jerry', 'our-memories', 'reminds-me', 'sibling-chaos',
  'fights', 'bond', 'rishta', 'wishes', 'teddy', 'letter', 'birthday',
  'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11',
])

const PASTEL_TINTS = ['#ffd6e8', '#e9e0ff', '#d8f0ff', '#fff4c4', '#daf7e8', '#ffe2cf']

const SIBLING_CAPTIONS = [
  "Random day",
  "For once smiling properly",
  "Decent picture somehow",
  "Acting normal for two seconds",
  "Worth keeping",
  "Random click",
  "Rare normal photo",
  "Caught off guard",
  "No filter needed",
  "Just us",
  "Good day",
  "Saved this one",
]

function deriveCleanCaption(filePath, index, type) {
  const filename = filePath.split('/').pop() || ''
  const stem = filename.replace(/\.[^/.]+$/, '').trim()
  const looksLikeCameraId =
    /^(img|dsc|pxl|vid|mov|screenshot|snap|whatsapp|photo|image|pic|mvi|p)[-_ ]?\d+/i.test(stem) ||
    /^\d{6,}/.test(stem) ||
    /^[0-9a-f-]{12,}$/i.test(stem) ||
    /^image\s*\(\d+\)$/i.test(stem) ||
    stem.length <= 2

  if (!looksLikeCameraId && stem) {
    return stem.replace(/[_-]+/g, ' ')
  }
  return type === 'video'
    ? `Clip ${index + 1}`
    : SIBLING_CAPTIONS[index % SIBLING_CAPTIONS.length]
}

function detectSubfolderSection(filePath, defaultSection) {
  const parts = filePath.replace(/^\/?MY\//i, '').split('/')
  if (parts.length > 1) {
    const folder = parts[0].trim().toLowerCase()
    if (KNOWN_SECTIONS.has(folder)) {
      return { section: folder, explicitSection: true }
    }
  }
  return { section: defaultSection, explicitSection: false }
}

/** Map of any bundled photo/poster URL -> responsive srcset & intrinsic dimensions */
export const MEDIA_VARIANT_MAP = new Map()

function registerVariantMeta(urls, meta) {
  urls.filter(Boolean).forEach((u) => {
    MEDIA_VARIANT_MAP.set(u, meta)
  })
}

function buildOptimizedPhotos() {
  const entries = Object.entries(optimizedManifest?.photos || {}).sort(([pathA], [pathB]) =>
    pathA.localeCompare(pathB, undefined, { numeric: true, sensitivity: 'base' })
  )

  return entries
    .map(([sourcePath, info], index) => {
      const prefix = info.p || info.prefix
      const w = info.w ?? info.width
      const h = info.h ?? info.height
      const hash = info.c || info.contentHash || null
      const url480 = OPT_WEBP_GLOB[`/src/assets/optimized/${prefix}-480.webp`] || null
      const url960 = OPT_WEBP_GLOB[`/src/assets/optimized/${prefix}-960.webp`] || null
      const url1440 = OPT_WEBP_GLOB[`/src/assets/optimized/${prefix}-1440.webp`] || null
      const primaryUrl = url960 || url1440 || url480
      if (!primaryUrl) return null

      const srcSetParts = []
      if (url480) srcSetParts.push(`${url480} ${Math.min(480, w || 480)}w`)
      if (url960) srcSetParts.push(`${url960} ${Math.min(960, w || 960)}w`)
      if (url1440) srcSetParts.push(`${url1440} ${Math.min(1440, w || 1440)}w`)
      const srcSet = srcSetParts.join(', ')

      const variantMeta = {
        srcSet,
        width: w || undefined,
        height: h || undefined,
        thumbUrl: url480 || primaryUrl,
        mediumUrl: primaryUrl,
        fullUrl: url1440 || primaryUrl,
      }
      registerVariantMeta([url480, url960, url1440], variantMeta)

      const filename = sourcePath.split('/').pop() || `memory-${index + 1}`
      const detected = detectSubfolderSection(sourcePath, 'gallery')

      return {
        id: `my-${sourcePath}`,
        builtin: true,
        explicitSection: detected.explicitSection,
        isHeic: false,
        sourcePath,
        url: primaryUrl,
        thumbUrl: url480 || primaryUrl,
        fullUrl: url1440 || primaryUrl,
        srcSet,
        width: w || undefined,
        height: h || undefined,
        contentHash: hash,
        remoteUrl: primaryUrl,
        blob: null,
        type: 'photo',
        name: filename,
        title: '',
        caption: deriveCleanCaption(sourcePath, index, 'photo'),
        date: '',
        category: 'Special Days',
        section: detected.section,
        layout: 'polaroid',
        crop: { position: 'center center', fit: 'contain' },
        tint: PASTEL_TINTS[index % PASTEL_TINTS.length],
        tape: index % 3 === 0 ? 'left' : index % 3 === 1 ? 'right' : 'none',
        order: index,
      }
    })
    .filter(Boolean)
}

function buildVideos() {
  const videoMetaMap = optimizedManifest?.videos || {}
  const entries = Object.entries(VIDEO_GLOB).sort(([a], [b]) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
  )

  return entries.map(([sourcePath, url], index) => {
    const filename = sourcePath.split('/').pop() || `video-${index + 1}`
    const detected = detectSubfolderSection(sourcePath, 'videos')
    const vInfo = videoMetaMap[sourcePath] || null
    const posterFile = vInfo?.poster || vInfo?.posterFile
    const posterUrl = posterFile
      ? OPT_POSTER_GLOB[`/src/assets/optimized/posters/${posterFile}`] || null
      : null
    const vw = vInfo?.w ?? vInfo?.width
    const vh = vInfo?.h ?? vInfo?.height

    if (posterUrl && vw && vh) {
      MEDIA_VARIANT_MAP.set(posterUrl, {
        width: vw,
        height: vh,
        thumbUrl: posterUrl,
        mediumUrl: posterUrl,
        fullUrl: posterUrl,
      })
    }

    return {
      id: `my-${sourcePath}`,
      builtin: true,
      explicitSection: detected.explicitSection,
      isHeic: false,
      sourcePath,
      url,
      remoteUrl: url,
      posterUrl,
      videoDecodable: vInfo ? Boolean(vInfo.decodable) : true,
      width: vw || undefined,
      height: vh || undefined,
      blob: null,
      type: 'video',
      name: filename,
      title: '',
      caption: deriveCleanCaption(sourcePath, index, 'video'),
      date: '',
      category: 'Funny & Chaotic',
      section: detected.section,
      layout: 'video-card',
      crop: { position: 'center center', fit: 'contain' },
      tint: PASTEL_TINTS[index % PASTEL_TINTS.length],
      tape: index % 3 === 0 ? 'left' : index % 3 === 1 ? 'right' : 'none',
      order: index,
    }
  })
}

export const MY_PHOTOS = buildOptimizedPhotos()
export const MY_VIDEOS = buildVideos()
export const MY_MEDIA = [...MY_PHOTOS, ...MY_VIDEOS]

const audioEntries = Object.entries(AUDIO_GLOB).sort(([a], [b]) => a.localeCompare(b))
export const MY_AUDIO_SRC = audioEntries.length > 0 ? audioEntries[0][1] : null

export const MY_AUDIO_FILES = audioEntries.map(([path, url], index) => {
  const filename = path.split('/').pop() || `song-${index + 1}`
  const cleanTitle = filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim()
  return {
    id: `my-song-${index + 1}-${filename}`,
    title: cleanTitle || `Track ${index + 1}`,
    artist: 'Added audio track',
    audioUrl: url,
    sourcePath: path,
  }
})
