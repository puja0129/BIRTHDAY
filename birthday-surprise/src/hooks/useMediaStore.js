/**
 * useMediaStore — IndexedDB + localStorage + bundled MY/ folder media store
 *
 * Automatically preloads all photos & videos from d:\mahi\birthday-surprise\MY\
 * while persisting user uploads, edits, captions, crops, order, and soft deletes.
 */
import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { SITE_CONFIG } from '../data/content'
import { MY_MEDIA } from '../data/myMedia'

const DB_NAME    = 'birthday-media-db'
const DB_VERSION = 1
const STORE_NAME = 'media-files'
const META_KEY   = 'birthday-media-meta-v2'
const LAYOUT_KEY = 'birthday-section-layouts-v2'
const CLOUD_KEY  = 'birthday-cloud-config'

export const MEDIA_CATEGORIES = [
  'Uncategorized',
  'Funny & Chaotic',
  'Sweet & Soft',
  'Childhood & Old',
  'Fights & Drama',
  'Special Days',
]

// ── IndexedDB helpers ──────────────────────────────────────────────
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = e => {
      if (!e.target.result.objectStoreNames.contains(STORE_NAME)) {
        e.target.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    req.onsuccess = e => resolve(e.target.result)
    req.onerror   = e => reject(e.target.error)
  })
}

async function idbPut(id, blob) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE_NAME, 'readwrite')
    const req = tx.objectStore(STORE_NAME).put({ id, blob })
    req.onsuccess = () => resolve()
    req.onerror   = e => reject(e.target.error)
  })
}

async function idbDelete(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE_NAME, 'readwrite')
    const req = tx.objectStore(STORE_NAME).delete(id)
    req.onsuccess = () => resolve()
    req.onerror   = e => reject(e.target.error)
  })
}

async function idbGetAll() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).getAll()
    req.onsuccess = e => resolve(e.target.result || [])
    req.onerror   = e => reject(e.target.error)
  })
}

// ── Storage helpers ────────────────────────────────────────────────
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      if (key === META_KEY) {
        const legacy = localStorage.getItem('birthday-media-meta')
        if (legacy) return JSON.parse(legacy)
      }
      return fallback
    }
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn('[MediaStore] Storage quota warning:', err)
  }
}

async function uploadToCloudinary(file, config) {
  const cloudName    = config?.cloudName || SITE_CONFIG.cloudinaryCloudName
  const uploadPreset = config?.uploadPreset || SITE_CONFIG.cloudinaryUploadPreset
  if (!cloudName || !uploadPreset) return null

  const form = new FormData()
  form.append('file', file)
  form.append('upload_preset', uploadPreset)

  const resourceType = file.type.startsWith('video') ? 'video' : 'image'
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) throw new Error(`Cloudinary upload failed (${res.status})`)
  const data = await res.json()
  return data.secure_url || null
}

  // ── SHA-256 exact byte hash (catches identical photo files even under different filenames/paths)
async function computeContentHash(url, blob = null) {
  try {
    let buffer
    if (blob && typeof blob.arrayBuffer === 'function') {
      buffer = await blob.arrayBuffer()
    } else if (url) {
      const res = await fetch(url)
      if (!res.ok) return null
      buffer = await res.arrayBuffer()
    } else {
      return null
    }
    if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
      const digest = await crypto.subtle.digest('SHA-256', buffer)
      return Array.from(new Uint8Array(digest))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
    }
    // Pure JS 64-bit byte signature fallback (size + sampled FNV-1a) if crypto.subtle is unavailable
    const bytes = new Uint8Array(buffer)
    let h1 = 0x811c9dc5
    let h2 = 0x9e3779b9
    const step = Math.max(1, Math.floor(bytes.length / 4096))
    for (let i = 0; i < bytes.length; i += step) {
      h1 ^= bytes[i]
      h1 = Math.imul(h1, 0x01000193)
      h2 ^= bytes[bytes.length - 1 - i]
      h2 = Math.imul(h2, 0x85ebca6b)
    }
    return `fnv:${bytes.length}:${(h1 >>> 0).toString(16)}:${(h2 >>> 0).toString(16)}`
  } catch {
    return null
  }
}

function isHeicEntry(item) {
  return Boolean(item?.isHeic || /\.(heic|heif)$/i.test(item?.name || item?.sourcePath || ''))
}

function probeImageDecode(url) {
  if (!url || typeof Image === 'undefined') return Promise.resolve(false)
  return new Promise((resolve) => {
    const img = new Image()
    const timer = setTimeout(() => resolve(false), 1800)
    img.onload = () => {
      clearTimeout(timer)
      resolve((img.naturalWidth || 0) > 0)
    }
    img.onerror = () => {
      clearTimeout(timer)
      resolve(false)
    }
    img.src = url
  })
}

function normalizeMetaItem(id, m = {}, blob = null) {
  const type = m.type || (blob?.type?.startsWith('video') ? 'video' : 'photo')
  const name = m.name || id
  return {
    id,
    type,
    name,
    isHeic:    type === 'photo' && /\.(heic|heif)$/i.test(name),
    title:     m.title     || '',
    caption:   m.caption   || '',
    date:      m.date      || '',
    category:  m.category  || 'Uncategorized',
    section:   m.section   || null,
    layout:    m.layout    || (type === 'video' ? 'video-card' : 'polaroid'),
    crop:       m.crop      || { position: 'center center', fit: 'contain' },
    cropEdited: Boolean(m.cropEdited),
    order:     typeof m.order === 'number' ? m.order : 999,
    remoteUrl: m.remoteUrl || null,
    builtin:   Boolean(m.builtin),
    tint:      m.tint      || undefined,
    tape:      m.tape      || undefined,
  }
}

export function useMediaStore() {
  // Initialize synchronously with MY_MEDIA so hero/gallery render immediately on frame 1!
  const [items, setItems] = useState(() => {
    const meta = loadJSON(META_KEY, {})
    return MY_MEDIA
      .filter(entry => !meta[entry.id]?.deleted)
      .map(entry => ({
        ...entry,
        ...(meta[entry.id] || {}),
        url: entry.url,
        remoteUrl: entry.url,
        isHeic: Boolean(entry.isHeic),
        builtin: true,
      }))
      .sort((a, b) => a.order - b.order)
  })
  const [loading, setLoading]        = useState(true)
  const [decodableHeicIds, setDecodableHeicIds] = useState(() => new Set())
  const [sectionLayouts, setLayouts] = useState(() => loadJSON(LAYOUT_KEY, {
    gallery: 'polaroid',
    videos:  'cards',
  }))
  const [cloudConfig, setCloudConfigState] = useState(() => loadJSON(CLOUD_KEY, {
    cloudName:    SITE_CONFIG.cloudinaryCloudName || '',
    uploadPreset: SITE_CONFIG.cloudinaryUploadPreset || '',
  }))
  const [draggedMediaId, setDraggedMediaId] = useState(null)

  const historyRef = useRef({ past: [], future: [] })
  const [historyState, setHistoryState] = useState({ canUndo: false, canRedo: false })

  const syncHistoryFlags = useCallback(() => {
    setHistoryState({
      canUndo: historyRef.current.past.length > 0,
      canRedo: historyRef.current.future.length > 0,
    })
  }, [])

  const pushSnapshot = useCallback((currentMeta, currentLayouts) => {
    historyRef.current.past.push({
      meta: JSON.parse(JSON.stringify(currentMeta)),
      layouts: JSON.parse(JSON.stringify(currentLayouts)),
    })
    if (historyRef.current.past.length > 30) historyRef.current.past.shift()
    historyRef.current.future = []
    syncHistoryFlags()
  }, [syncHistoryFlags])

  const rebuildMetaFromItems = (list) => {
    const next = loadJSON(META_KEY, {})
    list.forEach(it => {
      next[it.id] = {
        type:            it.type,
        name:            it.name,
        title:           it.title,
        caption:         it.caption,
        date:            it.date,
        category:        it.category,
        section:         it.section,
        userAssigned:    Boolean(it.userAssigned),
        explicitSection: Boolean(it.explicitSection),
        sourcePath:      it.sourcePath || null,
        tint:            it.tint || undefined,
        tape:            it.tape || undefined,
        layout:          it.layout,
        crop:            it.crop,
        cropEdited:      Boolean(it.cropEdited),
        order:           it.order,
        remoteUrl:       it.remoteUrl || null,
        builtin:         Boolean(it.builtin),
      }
    })
    return next
  }

  // Merge MY_MEDIA + IndexedDB uploads + localStorage metadata + optional media-manifest.json
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const blobs   = await idbGetAll()
        const meta    = loadJSON(META_KEY, {})
        const blobMap = new Map()
        blobs.forEach(({ id, blob }) => blobMap.set(id, blob))

        const loaded = []
        const seenIds = new Set()

        // 1. Bundled MY_MEDIA (honoring user edits or soft-delete tombstones)
        MY_MEDIA.forEach(entry => {
          const override = meta[entry.id]
          if (override?.deleted) return
          const hasReplacementBlob = blobMap.has(entry.id)
          const merged = {
            ...entry,
            ...(override || {}),
            // Keep fresh Vite URL unless overridden by replacement blob
            url: hasReplacementBlob ? URL.createObjectURL(blobMap.get(entry.id)) : entry.url,
            remoteUrl: hasReplacementBlob ? (override?.remoteUrl || null) : entry.url,
            blob: blobMap.get(entry.id) || null,
            isHeic: hasReplacementBlob ? /\.(heic|heif)$/i.test(override?.name || '') : Boolean(entry.isHeic),
            builtin: true,
          }
          seenIds.add(entry.id)
          loaded.push(merged)
        })

        // 2. IndexedDB user uploads
        blobs.forEach(({ id, blob }) => {
          if (seenIds.has(id)) return
          const url = URL.createObjectURL(blob)
          seenIds.add(id)
          loaded.push({
            ...normalizeMetaItem(id, meta[id], blob),
            url,
            blob,
          })
        })

        // 3. Remote-only items (Cloudinary or manifest)
        Object.entries(meta).forEach(([id, m]) => {
          if (!seenIds.has(id) && !m?.deleted && m?.remoteUrl && !id.startsWith('my-')) {
            seenIds.add(id)
            loaded.push({
              ...normalizeMetaItem(id, m),
              url: m.remoteUrl,
              blob: null,
            })
          }
        })

        // 4. Optional static manifest in public/memories/media-manifest.json
        // Guard content-type because SPA /* -> /index.html redirects return 200 HTML for missing JSON
        try {
          const res = await fetch('/memories/media-manifest.json', { cache: 'no-cache' })
          const contentType = res.headers.get('content-type') || ''
          if (res.ok && contentType.includes('application/json')) {
            const manifest = await res.json()
            if (Array.isArray(manifest?.items)) {
              manifest.items.forEach(entry => {
                if (entry?.id && entry?.remoteUrl && !seenIds.has(entry.id) && !meta[entry.id]?.deleted) {
                  seenIds.add(entry.id)
                  loaded.push({
                    ...normalizeMetaItem(entry.id, entry),
                    url: entry.remoteUrl,
                    blob: null,
                  })
                }
              })
            }
          }
        } catch {
          // No static manifest file present
        }

        loaded.sort((a, b) => a.order - b.order)
        if (active) setItems(loaded)

        // Probe un-twinned .HEIC/.HEIF entries individually so Safari HEICs AND
        // JPEG-encoded files saved with a .HEIC extension both render cleanly.
        const stripExt = (n = '') => String(n).replace(/\.[^/.]+$/, '').trim().toLowerCase()
        const webStems = new Set(
          loaded
            .filter(it => it.type === 'photo' && !isHeicEntry(it))
            .map(it => stripExt(it.name || it.sourcePath || ''))
            .filter(Boolean)
        )
        const untwinnedHeics = loaded.filter(it => {
          if (it.type !== 'photo' || !isHeicEntry(it) || !(it.blob || it.url)) return false
          const stem = stripExt(it.name || it.sourcePath || '')
          return !stem || !webStems.has(stem)
        })
        const heicOkIds = new Set()
        await Promise.all(
          untwinnedHeics.map(async (it) => {
            if (await probeImageDecode(it.url)) heicOkIds.add(it.id)
          })
        )
        if (active) setDecodableHeicIds(heicOkIds)

        // Compute exact SHA-256 content hashes for decodable photos so identical files never repeat
        const hashable = loaded.filter(it =>
          it.type === 'photo' &&
          (it.blob || it.url) &&
          (!isHeicEntry(it) || heicOkIds.has(it.id))
        )
        const hashUpdates = new Map()
        for (let i = 0; i < hashable.length; i += 4) {
          if (!active) break
          const chunk = hashable.slice(i, i + 4)
          await Promise.all(
            chunk.map(async (it) => {
              const hash = await computeContentHash(it.url, it.blob)
              if (hash) hashUpdates.set(it.id, hash)
            })
          )
        }
        if (active && hashUpdates.size > 0) {
          setItems(prev => prev.map(it => (
            hashUpdates.has(it.id) ? { ...it, contentHash: hashUpdates.get(it.id) } : it
          )))
        }
      } catch (err) {
        console.error('[MediaStore] Load error:', err)
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => { active = false }
  }, [])

  const addFiles = useCallback(async (fileList, targetSection = null, defaultCategory = 'Uncategorized') => {
    const files = Array.from(fileList || [])
    if (!files.length) return []

    const meta = loadJSON(META_KEY, {})
    pushSnapshot(meta, sectionLayouts)

    const newItems = []
    let baseOrder = Date.now()

    for (const file of files) {
      if (!file.type?.match(/^(image|video)\//)) continue
      const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const localUrl = URL.createObjectURL(file)
      await idbPut(id, file)

      let remoteUrl = null
      try {
        remoteUrl = await uploadToCloudinary(file, cloudConfig)
      } catch (err) {
        console.warn('[MediaStore] Cloud sync skipped:', err.message)
      }

      const type = file.type.startsWith('video') ? 'video' : 'photo'
      const contentHash = type === 'photo' ? await computeContentHash(localUrl, file) : null
      const record = normalizeMetaItem(id, {
        type,
        name: file.name,
        title: '',
        caption: '',
        date: '',
        category: defaultCategory,
        section: targetSection,
        userAssigned: Boolean(targetSection),
        layout: type === 'video' ? 'video-card' : 'polaroid',
        crop: { position: 'center center', fit: 'contain' },
        order: baseOrder++,
        remoteUrl,
      }, file)

      meta[id] = record
      if (remoteUrl) URL.revokeObjectURL(localUrl)
      newItems.push({ ...record, url: remoteUrl || localUrl, blob: file, contentHash })
    }

    saveJSON(META_KEY, meta)
    setItems(prev => [...prev, ...newItems])
    return newItems
  }, [cloudConfig, pushSnapshot, sectionLayouts])

  const replaceItem = useCallback(async (id, newFile) => {
    if (!newFile || !newFile.type?.match(/^(image|video)\//)) return
    const localUrl = URL.createObjectURL(newFile)
    await idbPut(id, newFile)

    let remoteUrl = null
    try {
      remoteUrl = await uploadToCloudinary(newFile, cloudConfig)
    } catch {
      // Keep local blob replacement
    }

    const type = newFile.type.startsWith('video') ? 'video' : 'photo'
    const contentHash = type === 'photo' ? await computeContentHash(localUrl, newFile) : null
    if (remoteUrl) URL.revokeObjectURL(localUrl)

    const meta = loadJSON(META_KEY, {})
    meta[id] = {
      ...(meta[id] || {}),
      type,
      name: newFile.name,
      remoteUrl: remoteUrl || null,
    }
    saveJSON(META_KEY, meta)

    setItems(prev => prev.map(it => {
      if (it.id !== id) return it
      if (it.url && it.url.startsWith('blob:')) URL.revokeObjectURL(it.url)
      return {
        ...it,
        type,
        name: newFile.name,
        isHeic: isHeicEntry({ name: newFile.name }),
        url: remoteUrl || localUrl,
        remoteUrl: remoteUrl || null,
        blob: newFile,
        contentHash,
      }
    }))
  }, [cloudConfig])

  const updateItem = useCallback((id, changes) => {
    const meta = loadJSON(META_KEY, {})
    pushSnapshot(meta, sectionLayouts)
    meta[id] = { ...(meta[id] || {}), ...changes }
    saveJSON(META_KEY, meta)
    setItems(prev => prev.map(it => (it.id === id ? { ...it, ...changes } : it)))
  }, [pushSnapshot, sectionLayouts])

  const assignToSection = useCallback((id, section) => {
    updateItem(id, { section, userAssigned: Boolean(section) })
  }, [updateItem])

  const unassignFromSection = useCallback((id) => {
    updateItem(id, { section: null, userAssigned: false })
  }, [updateItem])

  const removeItem = useCallback(async (id) => {
    const isBuiltin = id.startsWith('my-')
    if (!isBuiltin) await idbDelete(id)

    const meta = loadJSON(META_KEY, {})
    pushSnapshot(meta, sectionLayouts)

    if (isBuiltin) {
      meta[id] = { ...(meta[id] || {}), deleted: true }
    } else {
      delete meta[id]
    }
    saveJSON(META_KEY, meta)

    setItems(prev => {
      const target = prev.find(i => i.id === id)
      if (target?.url && target.url.startsWith('blob:')) URL.revokeObjectURL(target.url)
      return prev.filter(i => i.id !== id)
    })
  }, [pushSnapshot, sectionLayouts])

  const reorder = useCallback((section, fromIdx, toIdx) => {
    if (fromIdx === toIdx) return
    setItems(prev => {
      const currentMeta = rebuildMetaFromItems(prev)
      pushSnapshot(currentMeta, sectionLayouts)

      const sectionItems = prev
        .filter(i => i.section === section)
        .sort((a, b) => a.order - b.order)

      if (fromIdx < 0 || toIdx < 0 || fromIdx >= sectionItems.length || toIdx >= sectionItems.length) {
        return prev
      }

      const [moved] = sectionItems.splice(fromIdx, 1)
      sectionItems.splice(toIdx, 0, moved)

      const meta = loadJSON(META_KEY, currentMeta)
      sectionItems.forEach((item, idx) => {
        item.order = idx
        meta[item.id] = { ...(meta[item.id] || {}), order: idx }
      })
      saveJSON(META_KEY, meta)

      return prev.map(it => {
        const updated = sectionItems.find(s => s.id === it.id)
        return updated ? { ...it, order: updated.order } : it
      })
    })
  }, [pushSnapshot, sectionLayouts])

  const moveItemOrder = useCallback((section, id, direction) => {
    const ordered = items
      .filter(i => i.section === section)
      .sort((a, b) => a.order - b.order)
    const idx = ordered.findIndex(i => i.id === id)
    if (idx === -1) return
    const nextIdx = direction === 'up' ? idx - 1 : idx + 1
    if (nextIdx < 0 || nextIdx >= ordered.length) return
    reorder(section, idx, nextIdx)
  }, [items, reorder])

  const setSectionLayout = useCallback((section, layout) => {
    const meta = loadJSON(META_KEY, {})
    pushSnapshot(meta, sectionLayouts)
    setLayouts(prev => {
      const next = { ...prev, [section]: layout }
      saveJSON(LAYOUT_KEY, next)
      return next
    })
  }, [pushSnapshot, sectionLayouts])

  const updateCloudConfig = useCallback((nextCfg) => {
    setCloudConfigState(nextCfg)
    saveJSON(CLOUD_KEY, nextCfg)
  }, [])

  const undo = useCallback(() => {
    const last = historyRef.current.past.pop()
    if (!last) return
    const currentMeta = loadJSON(META_KEY, {})
    historyRef.current.future.push({
      meta: JSON.parse(JSON.stringify(currentMeta)),
      layouts: JSON.parse(JSON.stringify(sectionLayouts)),
    })
    saveJSON(META_KEY, last.meta)
    saveJSON(LAYOUT_KEY, last.layouts)
    setLayouts(last.layouts)
    setItems(prev => {
      const byId = new Map(prev.map(i => [i.id, i]))
      MY_MEDIA.forEach(m => {
        if (!last.meta[m.id]?.deleted && !byId.has(m.id)) {
          byId.set(m.id, { ...m, ...(last.meta[m.id] || {}) })
        }
      })
      return Array.from(byId.values())
        .filter(it => !last.meta[it.id]?.deleted)
        .map(it => (last.meta[it.id] ? { ...it, ...last.meta[it.id] } : it))
        .sort((a, b) => a.order - b.order)
    })
    syncHistoryFlags()
  }, [sectionLayouts, syncHistoryFlags])

  const redo = useCallback(() => {
    const next = historyRef.current.future.pop()
    if (!next) return
    const currentMeta = loadJSON(META_KEY, {})
    historyRef.current.past.push({
      meta: JSON.parse(JSON.stringify(currentMeta)),
      layouts: JSON.parse(JSON.stringify(sectionLayouts)),
    })
    saveJSON(META_KEY, next.meta)
    saveJSON(LAYOUT_KEY, next.layouts)
    setLayouts(next.layouts)
    setItems(prev =>
      prev
        .filter(it => !next.meta[it.id]?.deleted)
        .map(it => (next.meta[it.id] ? { ...it, ...next.meta[it.id] } : it))
        .sort((a, b) => a.order - b.order)
    )
    syncHistoryFlags()
  }, [sectionLayouts, syncHistoryFlags])

  const exportManifest = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      sectionLayouts,
      items: items.map(({ blob, url, ...rest }) => ({
        ...rest,
        remoteUrl: rest.remoteUrl || (url && !url.startsWith('blob:') ? url : null),
      })),
    }
    return JSON.stringify(payload, null, 2)
  }, [items, sectionLayouts])

  const importManifest = useCallback((jsonText) => {
    const parsed = JSON.parse(jsonText)
    const meta = loadJSON(META_KEY, {})
    pushSnapshot(meta, sectionLayouts)

    if (parsed?.sectionLayouts) {
      setLayouts(parsed.sectionLayouts)
      saveJSON(LAYOUT_KEY, parsed.sectionLayouts)
    }

    if (Array.isArray(parsed?.items)) {
      parsed.items.forEach(entry => {
        if (!entry?.id) return
        meta[entry.id] = { ...(meta[entry.id] || {}), ...entry }
      })
      saveJSON(META_KEY, meta)
      setItems(prev => {
        const next = prev.map(it => (meta[it.id] ? { ...it, ...meta[it.id] } : it))
        parsed.items.forEach(entry => {
          if (entry?.id && entry?.remoteUrl && !next.some(x => x.id === entry.id)) {
            next.push({
              ...normalizeMetaItem(entry.id, entry),
              url: entry.remoteUrl,
              blob: null,
            })
          }
        })
        return next.sort((a, b) => a.order - b.order)
      })
    }
  }, [pushSnapshot, sectionLayouts])

  // Canonical deduplication key so identical files never repeat across or within sections
  const getCanonicalKey = (item) => {
    if (item?.contentHash) return `hash:${item.contentHash}`
    if (item?.url && !String(item.url).startsWith('blob:')) return `url:${item.url}`
    if (item?.remoteUrl && !String(item.remoteUrl).startsWith('blob:')) return `url:${item.remoteUrl}`
    if (item?.blob?.name) return `blob:${item.blob.name.toLowerCase()}::${item.blob.size || 0}`
    if (item?.sourcePath) return `path:${item.sourcePath.replace(/\\/g, '/').toLowerCase()}`
    return `id:${item?.id}`
  }

  // Exclude unsupported .HEIC files and avoid duplicating a .HEIC alongside a converted .jpg/.png/.webp twin
  const usableItems = useMemo(() => {
    const stripExt = (n = '') => String(n).replace(/\.[^/.]+$/, '').trim().toLowerCase()
    const webStems = new Set(
      items
        .filter(it => it.type === 'photo' && !isHeicEntry(it))
        .map(it => stripExt(it.name || it.sourcePath || ''))
        .filter(Boolean)
    )
    return items.filter(it => {
      if (it.type !== 'photo' || !isHeicEntry(it)) return true
      const stem = stripExt(it.name || it.sourcePath || '')
      if (stem && webStems.has(stem)) return false
      return decodableHeicIds.has(it.id)
    })
  }, [items, decodableHeicIds])
  const skippedHeicCount = Math.max(
    0,
    items.filter(it => it.type === 'photo' && isHeicEntry(it) && !usableItems.some(u => u.id === it.id)).length
  )

  // Strictly disjoint per-section allocation: zero cross-section photo repetition!
  const allocatedBySection = useMemo(() => {
    const map = {}
    const usedKeys = new Set()
    const sorted = [...usableItems].sort((a, b) => {
      const heicDiff = Number(isHeicEntry(a)) - Number(isHeicEntry(b))
      if (heicDiff !== 0) return heicDiff
      return (a.order ?? 999) - (b.order ?? 999)
    })

    const addUnique = (sectionId, item) => {
      if (!item) return false
      const key = getCanonicalKey(item)
      if (usedKeys.has(key)) return false
      usedKeys.add(key)
      if (!map[sectionId]) map[sectionId] = []
      map[sectionId].push(item)
      return true
    }

    // 1. Honor explicit subfolder (MY/<section>/...) and manual user assignments first,
    //    prioritizing subfolder items over manual/unstructured overrides if identical.
    sorted
      .filter(item => {
        const movedFromDefault = Boolean(item.section && item.section !== 'gallery' && item.section !== 'videos')
        return Boolean(item.section && (!item.builtin || item.explicitSection || item.userAssigned || movedFromDefault))
      })
      .sort((a, b) => Number(Boolean(b.explicitSection)) - Number(Boolean(a.explicitSection)))
      .forEach(item => {
        addUnique(item.section, item)
      })

    // 2. Remaining unassigned pooled photos (root MY/ items & unassigned library photos)
    const unassignedPhotos = sorted.filter(it => it.type === 'photo' && !usedKeys.has(getCanonicalKey(it)))
    const unassignedVideos = sorted.filter(it => it.type === 'video' && !usedKeys.has(getCanonicalKey(it)))

    // Shared helper to top up [sectionId, targetCount] pairs without duplicating across sections
    const fillSectionTargets = (targets) => {
      targets.forEach(([sec, target]) => {
        while ((map[sec]?.length || 0) < target && unassignedPhotos.length > 0) {
          const next = unassignedPhotos.shift()
          addUnique(sec, next)
        }
      })
    }

    // Wave A: Guarantee 1 unique photo to all 15 photo sections first (so zero sections are left empty)
    const primaryShowcase = [
      'hero', 'gallery', 'our-memories', 'story', 'memories', 'wishes', 'birthday',
      'tom-and-jerry', 'fights', 'sibling-chaos', 'bond', 'rishta', 'teddy', 'letter', 'brother-songs',
    ]
    fillSectionTargets(primaryShowcase.map(sec => [sec, 1]))

    // Wave B: Balanced primary counts matching 33 web-native photos with zero cross-section repeats
    fillSectionTargets([
      ['hero', 5],
      ['gallery', 6],
      ['our-memories', 4],
      ['memories', 3],
      ['wishes', 3],
      ['story', 2],
      ['birthday', 2],
    ])

    // Wave C: When >33 decodable photos exist (e.g., converted JPGs or Safari HEIC), fill all chapters & secondary slots
    fillSectionTargets([
      ['c1', 1], ['c2', 1], ['c3', 1], ['c4', 1], ['c5', 1],
      ['c6', 1], ['c7', 1], ['c8', 1], ['c9', 1], ['c10', 1],
      ['hero', 7],
      ['wishes', 8],
      ['story', 7],
      ['memories', 8],
      ['gallery', 12],
      ['our-memories', 8],
      ['birthday', 6],
      ['brother-songs', 3],
      ['fights', 3],
      ['bond', 3],
      ['tom-and-jerry', 2],
      ['sibling-chaos', 2],
      ['rishta', 2],
      ['teddy', 2],
      ['letter', 2],
      ['c1', 2], ['c2', 2], ['c3', 2], ['c4', 2], ['c5', 2],
      ['c6', 2], ['c7', 2], ['c8', 2], ['c9', 2], ['c10', 2],
    ])

    // Any surplus root photos beyond Wave C go round-robin into gallery & our-memories
    let spillIdx = 0
    while (unassignedPhotos.length > 0) {
      const targetSec = spillIdx % 2 === 0 ? 'gallery' : 'our-memories'
      addUnique(targetSec, unassignedPhotos.shift())
      spillIdx++
    }

    // Distribute pooled videos strictly into videos first
    while (unassignedVideos.length > 0) {
      addUnique('videos', unassignedVideos.shift())
    }

    return map
  }, [usableItems])

  // Explicitly assigned items for Manage Memories list view
  const getSection = useCallback((section) =>
    usableItems
      .filter(i => i.section === section)
      .sort((a, b) => a.order - b.order),
    [usableItems]
  )

  // Non-overlapping section photo/video accessor (NEVER repeats another section's photos!)
  const getSectionOrFallback = useCallback((section, count = 12, _offset = 0, typeFilter = null) => {
    const list = allocatedBySection[section] || []
    const filtered = typeFilter ? list.filter(i => i.type === typeFilter) : list
    return filtered.slice(0, count)
  }, [allocatedBySection])

  return {
    items: usableItems,
    skippedHeicCount,
    loading,
    sectionLayouts,
    cloudConfig,
    draggedMediaId,
    setDraggedMediaId,
    canUndo: historyState.canUndo,
    canRedo: historyState.canRedo,
    addFiles,
    replaceItem,
    updateItem,
    assignToSection,
    unassignFromSection,
    removeItem,
    reorder,
    moveItemOrder,
    setSectionLayout,
    updateCloudConfig,
    undo,
    redo,
    exportManifest,
    importManifest,
    getSection,
    getSectionOrFallback,
    allocatedBySection,
  }
}
