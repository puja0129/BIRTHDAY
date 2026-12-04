import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_DIR = path.resolve(__dirname, '..')
const MY_DIR = path.join(PROJECT_DIR, 'MY')
const OPT_DIR = path.join(PROJECT_DIR, 'src', 'assets', 'optimized')
const POSTER_DIR = path.join(OPT_DIR, 'posters')
const MANIFEST_PATH = path.join(PROJECT_DIR, 'src', 'data', 'optimizedManifest.json')

const WEB_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.bmp', '.jfif'])
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v'])
const TARGET_WIDTHS = [
  { w: 480, quality: 0.82 },
  { w: 960, quality: 0.84 },
  { w: 1440, quality: 0.86 },
]

function walkAllFiles(dir) {
  const results = []
  if (!fs.existsSync(dir)) return results
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) results.push(...walkAllFiles(full))
    else if (entry.isFile()) results.push(full)
  }
  return results
}

function findChromeExe() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean)
  return candidates.find((p) => fs.existsSync(p)) || null
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'media'
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256')
  hash.update(fs.readFileSync(filePath))
  return hash.digest('hex')
}

function mimeForExt(ext) {
  switch (ext.toLowerCase()) {
    case '.jpg':
    case '.jpeg':
    case '.jfif':
      return 'image/jpeg'
    case '.png':
      return 'image/png'
    case '.webp':
      return 'image/webp'
    case '.gif':
      return 'image/gif'
    case '.mp4':
    case '.m4v':
      return 'video/mp4'
    case '.webm':
      return 'video/webm'
    case '.mov':
      return 'video/quicktime'
    default:
      return 'application/octet-stream'
  }
}

async function run() {
  const chromeExe = findChromeExe()
  if (!chromeExe) {
    throw new Error('Could not find Chrome or Edge binary to run WebP media optimization.')
  }

  const allFiles = walkAllFiles(MY_DIR)
  const rawPhotos = []
  const rawVideos = []

  for (const full of allFiles) {
    const ext = path.extname(full).toLowerCase()
    const rel = '/MY/' + path.relative(MY_DIR, full).replace(/\\/g, '/')
    if (WEB_IMAGE_EXTS.has(ext)) rawPhotos.push({ full, rel, ext })
    else if (VIDEO_EXTS.has(ext)) rawVideos.push({ full, rel, ext })
  }

  rawPhotos.sort((a, b) => a.rel.localeCompare(b.rel, undefined, { numeric: true, sensitivity: 'base' }))
  rawVideos.sort((a, b) => a.rel.localeCompare(b.rel, undefined, { numeric: true, sensitivity: 'base' }))

  console.log(`Found ${rawPhotos.length} photos and ${rawVideos.length} videos in MY/`)

  fs.rmSync(OPT_DIR, { recursive: true, force: true })
  fs.mkdirSync(POSTER_DIR, { recursive: true })

  const photoItems = rawPhotos.map((p, idx) => {
    const stem = slugify(path.basename(p.full, p.ext))
    const prefix = `p${String(idx + 1).padStart(3, '0')}-${stem}`
    return {
      idx,
      rel: p.rel,
      full: p.full,
      ext: p.ext,
      prefix,
      size: fs.statSync(p.full).size,
      contentHash: sha256File(p.full),
      variants: {},
    }
  })

  const videoItems = rawVideos.map((v, idx) => {
    const stem = slugify(path.basename(v.full, v.ext))
    const prefix = `v${String(idx + 1).padStart(2, '0')}-${stem}`
    return {
      idx,
      rel: v.rel,
      full: v.full,
      ext: v.ext,
      prefix,
      size: fs.statSync(v.full).size,
      poster: null,
    }
  })

  let finishResolve
  let finishReject
  const donePromise = new Promise((res, rej) => {
    finishResolve = res
    finishReject = rej
  })

  const workerHtml = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body>
<script>
const PHOTOS = ${JSON.stringify(photoItems.map(p => ({ idx: p.idx, rel: p.rel })))};
const VIDEOS = ${JSON.stringify(videoItems.map(v => ({ idx: v.idx, rel: v.rel })))};
const WIDTHS = ${JSON.stringify(TARGET_WIDTHS)};

async function processPhoto(item) {
  const res = await fetch('/raw?idx=' + item.idx);
  const blob = await res.blob();
  const baseBitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const nw = baseBitmap.width;
  const nh = baseBitmap.height;
  baseBitmap.close();

  const widthsDone = [];
  for (const cfg of WIDTHS) {
    const w = Math.min(cfg.w, nw);
    const h = Math.max(1, Math.round((nh / nw) * w));
    const resized = await createImageBitmap(blob, {
      imageOrientation: 'from-image',
      resizeWidth: w,
      resizeHeight: h,
      resizeQuality: 'high',
    });
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(resized, 0, 0, w, h);
    resized.close();
    const webpBlob = await canvas.convertToBlob({ type: 'image/webp', quality: cfg.quality });
    const ab = await webpBlob.arrayBuffer();
    await fetch('/save?idx=' + item.idx + '&tier=' + cfg.w, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: ab,
    });
    widthsDone.push({ tier: cfg.w, w, h, bytes: ab.byteLength });
  }
  return { idx: item.idx, nw, nh, widthsDone };
}

async function processVideo(item) {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    let finished = false;
    const finish = async (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      v.removeAttribute('src');
      v.load();
      resolve(result);
    };
    const timer = setTimeout(() => finish({ idx: item.idx, decodable: false, reason: 'timeout' }), 6000);
    v.onerror = () => finish({ idx: item.idx, decodable: false, reason: 'error' });
    v.onloadedmetadata = () => {
      if (!v.videoWidth || !v.videoHeight) {
        finish({ idx: item.idx, decodable: false, vw: 0, vh: 0 });
        return;
      }
      const seekTarget = v.duration && v.duration > 0.25 ? 0.2 : 0.05;
      v.currentTime = seekTarget;
    };
    v.onseeked = async () => {
      try {
        if (!v.videoWidth || !v.videoHeight) {
          finish({ idx: item.idx, decodable: false, vw: 0, vh: 0 });
          return;
        }
        const targetW = Math.min(480, v.videoWidth);
        const targetH = Math.max(1, Math.round((v.videoHeight / v.videoWidth) * targetW));
        const canvas = new OffscreenCanvas(targetW, targetH);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(v, 0, 0, targetW, targetH);
        const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.80 });
        const ab = await blob.arrayBuffer();
        await fetch('/save-poster?idx=' + item.idx, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: ab,
        });
        finish({ idx: item.idx, decodable: true, vw: v.videoWidth, vh: v.videoHeight, bytes: ab.byteLength });
      } catch (e) {
        finish({ idx: item.idx, decodable: false, reason: String(e) });
      }
    };
    v.src = '/raw-video?idx=' + item.idx;
  });
}

(async () => {
  const photoResults = [];
  for (let i = 0; i < PHOTOS.length; i += 4) {
    const batch = PHOTOS.slice(i, i + 4);
    const res = await Promise.all(batch.map(processPhoto));
    photoResults.push(...res);
  }
  const videoResults = [];
  for (const vid of VIDEOS) {
    videoResults.push(await processVideo(vid));
  }
  await fetch('/done', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ photoResults, videoResults }),
  });
})();
</script>
</body>
</html>`

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(workerHtml)
      return
    }
    if (req.method === 'GET' && url.pathname === '/raw') {
      const idx = Number(url.searchParams.get('idx'))
      const item = photoItems[idx]
      if (!item) { res.writeHead(404); res.end(); return }
      res.writeHead(200, { 'Content-Type': mimeForExt(item.ext) })
      fs.createReadStream(item.full).pipe(res)
      return
    }
    if (req.method === 'GET' && url.pathname === '/raw-video') {
      const idx = Number(url.searchParams.get('idx'))
      const item = videoItems[idx]
      if (!item) { res.writeHead(404); res.end(); return }
      const stat = fs.statSync(item.full)
      const range = req.headers.range
      if (range) {
        const parts = range.replace(/bytes=/, '').split('-')
        const start = parseInt(parts[0], 10)
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': mimeForExt(item.ext),
        })
        fs.createReadStream(item.full, { start, end }).pipe(res)
      } else {
        res.writeHead(200, {
          'Content-Length': stat.size,
          'Accept-Ranges': 'bytes',
          'Content-Type': mimeForExt(item.ext),
        })
        fs.createReadStream(item.full).pipe(res)
      }
      return
    }
    if (req.method === 'POST' && (url.pathname === '/save' || url.pathname === '/save-poster' || url.pathname === '/done')) {
      const chunks = []
      req.on('data', (c) => chunks.push(c))
      req.on('end', () => {
        const buf = Buffer.concat(chunks)
        if (url.pathname === '/save') {
          const idx = Number(url.searchParams.get('idx'))
          const tier = url.searchParams.get('tier')
          const item = photoItems[idx]
          const outName = `${item.prefix}-${tier}.webp`
          const outPath = path.join(OPT_DIR, outName)
          fs.writeFileSync(outPath, buf)
          item.variants[tier] = `../assets/optimized/${outName}`
          res.writeHead(200)
          res.end('ok')
          return
        }
        if (url.pathname === '/save-poster') {
          const idx = Number(url.searchParams.get('idx'))
          const item = videoItems[idx]
          const outName = `${item.prefix}-480.webp`
          const outPath = path.join(POSTER_DIR, outName)
          fs.writeFileSync(outPath, buf)
          item.poster = `../assets/optimized/posters/${outName}`
          res.writeHead(200)
          res.end('ok')
          return
        }
        if (url.pathname === '/done') {
          res.writeHead(200)
          res.end('ok')
          try {
            finishResolve(JSON.parse(buf.toString('utf8')))
          } catch (e) {
            finishReject(e)
          }
          return
        }
      })
      return
    }
    res.writeHead(404)
    res.end()
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'opt-media-'))
  let chrome = null

  try {
    chrome = spawn(
      chromeExe,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--autoplay-policy=no-user-gesture-required',
        `--user-data-dir=${tempProfile}`,
        `http://127.0.0.1:${port}/`,
      ],
      { stdio: 'ignore' }
    )
    const result = await donePromise

    const photosManifest = {}
    let totalOptBytes = 0
    for (const r of result.photoResults) {
      const item = photoItems[r.idx]
      totalOptBytes += r.widthsDone.reduce((s, d) => s + d.bytes, 0)
      photosManifest[item.rel] = {
        p: item.prefix,
        w: r.nw,
        h: r.nh,
        c: item.contentHash.slice(0, 16),
      }
    }

    const videosManifest = {}
    for (const vr of result.videoResults) {
      const item = videoItems[vr.idx]
      videosManifest[item.rel] = {
        decodable: vr.decodable,
        w: vr.vw || 0,
        h: vr.vh || 0,
        poster: item.poster ? path.basename(item.poster) : null,
      }
    }

    const manifestOut = {
      photos: photosManifest,
      videos: videosManifest,
    }
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifestOut))

    const rawMB = (photoItems.reduce((s, p) => s + p.size, 0) / 1048576).toFixed(2)
    const optMB = (totalOptBytes / 1048576).toFixed(2)
    console.log(`Optimized ${photoItems.length} photos: raw JPG=${rawMB} MB -> all 3 WebP tiers=${optMB} MB`)
    console.log(`Extracted ${result.videoResults.filter((v) => v.decodable).length}/${videoItems.length} video posters`)
  } finally {
    if (chrome) {
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 1500)
        chrome.once('exit', () => { clearTimeout(t); resolve() })
        chrome.kill()
      })
    }
    server.close()
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 })
    } catch {
      // Ignore locked temp Crashpad files on Windows
    }
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
