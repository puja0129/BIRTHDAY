import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_DIR = path.resolve(__dirname, '..')
const MY_DIR = path.join(PROJECT_DIR, 'MY')
const OUT_DIR = path.join(MY_DIR, 'converted')

const WEB_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.bmp', '.jfif'])
const HEIC_EXTS = new Set(['.heic'])

function isValidJpeg(filePath) {
  try {
    const stat = fs.statSync(filePath)
    if (!stat.isFile() || stat.size < 1024) return false
    const fd = fs.openSync(filePath, 'r')
    try {
      const buf = Buffer.alloc(3)
      const bytesRead = fs.readSync(fd, buf, 0, 3, 0)
      return bytesRead === 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
    } finally {
      fs.closeSync(fd)
    }
  } catch {
    return false
  }
}

function isNonEmptyFile(filePath) {
  try {
    const stat = fs.statSync(filePath)
    return stat.isFile() && stat.size > 1024
  } catch {
    return false
  }
}

function walkFiles(dir, skipDir) {
  const results = []
  if (!fs.existsSync(dir)) return results
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (skipDir && path.resolve(fullPath) === path.resolve(skipDir)) continue
      results.push(...walkFiles(fullPath, skipDir))
    } else if (entry.isFile()) {
      results.push(fullPath)
    }
  }
  return results
}

function findExecutableInDirs(exeNames, extraDirs) {
  const pathDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean)
  const candidates = [...pathDirs, ...extraDirs]
  for (const dir of candidates) {
    if (!dir) continue
    for (const exe of exeNames) {
      const candidate = path.join(dir, exe)
      try {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return candidate
        }
      } catch {
        // Ignore unreadable directories
      }
    }
  }
  return null
}

function findMatchingSubdirs(baseDir, prefix) {
  const matches = []
  try {
    if (!fs.existsSync(baseDir)) return matches
    for (const entry of fs.readdirSync(baseDir, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.toLowerCase().startsWith(prefix.toLowerCase())) {
        matches.push(path.join(baseDir, entry.name))
      }
    }
  } catch {
    // Ignore
  }
  return matches
}

function findMagick() {
  const localAppData = process.env.LOCALAPPDATA || ''
  const programFiles = process.env.ProgramFiles || 'C:\\Program Files'
  const userProfile = process.env.USERPROFILE || ''
  const extraDirs = [
    ...findMatchingSubdirs(programFiles, 'ImageMagick'),
    path.join(userProfile, 'scoop', 'apps', 'imagemagick', 'current'),
    'C:\\ProgramData\\chocolatey\\bin',
  ]
  const wingetPkgDir = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages')
  for (const pkg of findMatchingSubdirs(wingetPkgDir, 'ImageMagick')) {
    extraDirs.push(pkg)
    extraDirs.push(...findMatchingSubdirs(pkg, 'ImageMagick'))
  }
  return findExecutableInDirs(['magick.exe', 'magick'], extraDirs)
}

function findPowerShellExe() {
  const sysRoot = process.env.SystemRoot || 'C:\\Windows'
  const explicit = path.join(sysRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  if (fs.existsSync(explicit)) return explicit
  return findExecutableInDirs(['powershell.exe', 'pwsh.exe'], [])
}

function findPythonExe() {
  const localAppData = process.env.LOCALAPPDATA || ''
  const pyRoot = path.join(localAppData, 'Programs', 'Python')
  const extraDirs = [...findMatchingSubdirs(pyRoot, 'Python')]
  return findExecutableInDirs(['python.exe', 'py.exe', 'python3', 'python'], extraDirs)
}

function convertWithMagick(magickExe, pending) {
  let converted = 0
  let failed = 0
  for (let i = 0; i < pending.length; i++) {
    const item = pending[i]
    try {
      execFileSync(magickExe, [item.src, '-auto-orient', '-quality', '94', item.dest], {
        stdio: 'pipe',
        windowsHide: true,
      })
      if (isValidJpeg(item.dest)) {
        converted++
        console.log(`[${i + 1}/${pending.length}] [ImageMagick] ${item.relSrc} -> converted/${item.destName}`)
      } else {
        try { fs.unlinkSync(item.dest) } catch {}
        failed++
      }
    } catch (err) {
      try { fs.unlinkSync(item.dest) } catch {}
      failed++
      if (i >= 10 && converted === 0) {
        console.warn(`ImageMagick could not decode any test HEIC (${item.relSrc}): ${err.message}`)
        break
      }
    }
  }
  return { converted, failed }
}

function convertWithPython(pythonExe, pending) {
  const check = spawnSync(
    pythonExe,
    ['-c', 'import pillow_heif, PIL; print("OK")'],
    { encoding: 'utf8', windowsHide: true }
  )
  if (check.status !== 0 || !(check.stdout || '').includes('OK')) {
    return { converted: 0, failed: pending.length }
  }

  const pyLines = [
    'import json, sys',
    'from PIL import Image, ImageOps',
    'import pillow_heif',
    'pillow_heif.register_heif_opener()',
    'jobs = json.load(open(sys.argv[1], "r", encoding="utf-8"))',
    'for idx, job in enumerate(jobs, 1):',
    '  try:',
    '    rel_src = job["relSrc"]',
    '    dest_name = job["destName"]',
    '    with Image.open(job["src"]) as im:',
    '      im = ImageOps.exif_transpose(im).convert("RGB")',
    '      im.save(job["dest"], "JPEG", quality=94, optimize=True)',
    '    print(f"[{idx}/{len(jobs)}] [Python] {rel_src} -> converted/{dest_name}", flush=True)',
    '  except Exception as exc:',
    '    rel_src = job.get("relSrc", "")',
    '    print(f"WARN:{rel_src}:{exc}", flush=True)',
  ]

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bday-py-heic-'))
  try {
    const jobsFile = path.join(tempDir, 'jobs.json')
    const pyFile = path.join(tempDir, 'convert.py')
    fs.writeFileSync(jobsFile, JSON.stringify(pending), 'utf8')
    fs.writeFileSync(pyFile, pyLines.join('\n'), 'utf8')
    spawnSync(pythonExe, [pyFile, jobsFile], { stdio: 'inherit', windowsHide: true })
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }

  let converted = 0
  let failed = 0
  for (const item of pending) {
    if (isValidJpeg(item.dest)) {
      converted++
    } else {
      try { fs.unlinkSync(item.dest) } catch {}
      failed++
    }
  }
  return { converted, failed }
}

function convertWithWinRT(psExe, pending) {
  const psLines = [
    'param([string]$JobsJsonPath)',
    "$ErrorActionPreference = 'Stop'",
    'Add-Type -AssemblyName System.Runtime.WindowsRuntime',
    '$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]',
    '$null = [Windows.Storage.StorageFolder, Windows.Storage, ContentType=WindowsRuntime]',
    '$null = [Windows.Storage.CreationCollisionOption, Windows.Storage, ContentType=WindowsRuntime]',
    '$null = [Windows.Storage.FileAccessMode, Windows.Storage, ContentType=WindowsRuntime]',
    '$null = [Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapEncoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapPixelFormat, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapAlphaMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapTransform, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.ExifOrientationMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.ColorManagementMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapPropertySet, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Graphics.Imaging.BitmapTypedValue, Windows.Graphics.Imaging, ContentType=WindowsRuntime]',
    '$null = [Windows.Foundation.PropertyType, Windows.Foundation, ContentType=WindowsRuntime]',
    '$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {',
    "  $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'",
    '})[0]',
    '$asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {',
    "  $_.Name -eq 'AsTask' -and -not $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'",
    '})[0]',
    'function Await($op, [Type]$t) {',
    '  if ($null -ne $t) {',
    '    $m = $asTaskGeneric.MakeGenericMethod($t)',
    '    $task = $m.Invoke($null, @($op))',
    '    $task.Wait()',
    '    return $task.Result',
    '  } else {',
    '    $task = $asTaskAction.Invoke($null, @($op))',
    '    $task.Wait()',
    '  }',
    '}',
    'function Decode-Safe($decoder) {',
    '  $xform = New-Object Windows.Graphics.Imaging.BitmapTransform',
    '  try {',
    '    return Await ($decoder.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied, $xform, [Windows.Graphics.Imaging.ExifOrientationMode]::RespectExifOrientation, [Windows.Graphics.Imaging.ColorManagementMode]::ColorManageToSRgb)) ([Windows.Graphics.Imaging.SoftwareBitmap])',
    '  } catch {',
    '    try {',
    '      return Await ($decoder.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Ignore, $xform, [Windows.Graphics.Imaging.ExifOrientationMode]::RespectExifOrientation, [Windows.Graphics.Imaging.ColorManagementMode]::DoNotColorManage)) ([Windows.Graphics.Imaging.SoftwareBitmap])',
    '    } catch {',
    '      $raw = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])',
    '      if ($raw.BitmapPixelFormat -ne [Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8) {',
    '        $conv = [Windows.Graphics.Imaging.SoftwareBitmap]::Convert($raw, [Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied)',
    '        $raw.Dispose()',
    '        return $conv',
    '      }',
    '      return $raw',
    '    }',
    '  }',
    '}',
    '$jobs = Get-Content -LiteralPath $JobsJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json',
    'if ($jobs -isnot [System.Array]) { $jobs = @($jobs) }',
    '$okCount = 0',
    'for ($i = 0; $i -lt $jobs.Count; $i++) {',
    '  $job = $jobs[$i]',
    '  $inStream = $null; $outStream = $null; $softBmp = $null',
    '  try {',
    '    $srcFile = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($job.src)) ([Windows.Storage.StorageFile])',
    '    $inStream = Await ($srcFile.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])',
    '    $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($inStream)) ([Windows.Graphics.Imaging.BitmapDecoder])',
    '    $softBmp = Decode-Safe $decoder',
    '    $destDir = [System.IO.Path]::GetDirectoryName($job.dest)',
    '    $destLeaf = [System.IO.Path]::GetFileName($job.dest)',
    '    $outFolder = Await ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($destDir)) ([Windows.Storage.StorageFolder])',
    '    $outFile = Await ($outFolder.CreateFileAsync($destLeaf, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])',
    '    $outStream = Await ($outFile.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])',
    '    $props = New-Object Windows.Graphics.Imaging.BitmapPropertySet',
    '    $qVal = New-Object Windows.Graphics.Imaging.BitmapTypedValue(0.94, [Windows.Foundation.PropertyType]::Single)',
    '    $props.Add("ImageQuality", $qVal)',
    '    $encoder = Await ([Windows.Graphics.Imaging.BitmapEncoder]::CreateAsync([Windows.Graphics.Imaging.BitmapEncoder]::JpegEncoderId, $outStream, $props)) ([Windows.Graphics.Imaging.BitmapEncoder])',
    '    $encoder.SetSoftwareBitmap($softBmp)',
    '    Await ($encoder.FlushAsync()) $null',
    '    $okCount++',
    '    Write-Host ("[{0}/{1}] [Windows HEIF] {2} -> converted/{3}" -f ($i + 1), $jobs.Count, $job.relSrc, $job.destName)',
    '  } catch {',
    '    $msg = if ($_.Exception.InnerException) { $_.Exception.InnerException.Message } else { $_.Exception.Message }',
    '    Write-Warning ("Windows HEIF codec skipped {0}: {1}" -f $job.relSrc, $msg)',
    '    if ($okCount -eq 0 -and $i -ge 10) { break }',
    '  } finally {',
    '    if ($softBmp) { $softBmp.Dispose() }',
    '    if ($inStream) { $inStream.Dispose() }',
    '    if ($outStream) { $outStream.Dispose() }',
    '  }',
    '}',
  ]

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bday-winrt-heic-'))
  try {
    const jobsFile = path.join(tempDir, 'jobs.json')
    const psFile = path.join(tempDir, 'convert.ps1')
    fs.writeFileSync(jobsFile, JSON.stringify(pending), 'utf8')
    fs.writeFileSync(psFile, psLines.join('\r\n'), 'utf8')
    spawnSync(
      psExe,
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', psFile, jobsFile],
      { stdio: 'inherit', windowsHide: true }
    )
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }

  let converted = 0
  let failed = 0
  for (const item of pending) {
    if (isValidJpeg(item.dest)) {
      converted++
    } else {
      try { fs.unlinkSync(item.dest) } catch {}
      failed++
    }
  }
  return { converted, failed }
}

function findNpmCliJs() {
  if (process.env.npm_execpath && fs.existsSync(process.env.npm_execpath)) {
    return process.env.npm_execpath
  }
  const sibling = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
  if (fs.existsSync(sibling)) return sibling
  return null
}

function installHeicConvertInTemp(toolDir) {
  const pkgPath = path.join(toolDir, 'node_modules', 'heic-convert', 'package.json')
  if (fs.existsSync(pkgPath)) return true

  fs.mkdirSync(toolDir, { recursive: true })
  console.log('Windows HEIF codec / ImageMagick not found; installing pure-JS WASM converter in temp folder (zero changes to project package.json)...')

  const args = ['install', '--prefix', toolDir, '--no-save', '--no-package-lock', '--no-audit', '--no-fund', 'heic-convert']
  const npmCli = findNpmCliJs()
  let res
  if (npmCli) {
    res = spawnSync(process.execPath, [npmCli, ...args], { stdio: 'inherit' })
  } else {
    res = spawnSync('npm', args, { stdio: 'inherit', shell: true })
  }
  return res.status === 0 && fs.existsSync(pkgPath)
}

async function convertWithNodeHeicConvert(pending) {
  const toolDir = path.join(os.tmpdir(), 'bday-heic-convert-tool')
  if (!installHeicConvertInTemp(toolDir)) {
    console.error('Could not install temporary heic-convert tool in temp directory.')
    return { converted: 0, failed: pending.length }
  }

  const req = createRequire(import.meta.url)
  const convert = req(path.join(toolDir, 'node_modules', 'heic-convert'))

  let converted = 0
  let failed = 0
  for (let i = 0; i < pending.length; i++) {
    const item = pending[i]
    try {
      const inputBuffer = await fs.promises.readFile(item.src)
      let outputBuffer
      try {
        outputBuffer = await convert({
          buffer: inputBuffer,
          format: 'JPEG',
          quality: 0.94,
        })
      } catch (primaryErr) {
        const images = await convert.all({ buffer: inputBuffer, format: 'JPEG' })
        if (images && images.length > 0) {
          outputBuffer = await images[0].convert()
        } else {
          throw primaryErr
        }
      }
      await fs.promises.writeFile(item.dest, outputBuffer)
      if (isValidJpeg(item.dest)) {
        converted++
        console.log(`[${i + 1}/${pending.length}] [heic-convert] ${item.relSrc} -> converted/${item.destName}`)
      } else {
        try { await fs.promises.unlink(item.dest) } catch {}
        failed++
        console.warn(`WARN: Output invalid for ${item.relSrc}`)
      }
    } catch (err) {
      try { await fs.promises.unlink(item.dest) } catch {}
      failed++
      console.warn(`WARN: Failed converting ${item.relSrc}: ${err.message}`)
    }
  }
  return { converted, failed }
}

async function main() {
  if (!fs.existsSync(MY_DIR)) {
    console.error(`MY folder not found at ${MY_DIR}`)
    process.exit(1)
  }
  fs.mkdirSync(OUT_DIR, { recursive: true })

  // Remove any empty/corrupt stub files inside converted/ from previous aborted runs
  for (const file of walkFiles(OUT_DIR, null)) {
    const ext = path.extname(file).toLowerCase()
    if (ext === '.jpg' || ext === '.jpeg') {
      if (!isValidJpeg(file)) {
        try { fs.unlinkSync(file) } catch {}
      }
    }
  }

  const originalFiles = walkFiles(MY_DIR, OUT_DIR)
  const existingWebStems = new Set()

  for (const file of originalFiles) {
    const ext = path.extname(file).toLowerCase()
    if (WEB_IMAGE_EXTS.has(ext) && isNonEmptyFile(file)) {
      existingWebStems.add(path.basename(file, path.extname(file)).toLowerCase())
    }
  }

  for (const file of walkFiles(OUT_DIR, null)) {
    const ext = path.extname(file).toLowerCase()
    if (WEB_IMAGE_EXTS.has(ext) && isNonEmptyFile(file)) {
      existingWebStems.add(path.basename(file, path.extname(file)).toLowerCase())
    }
  }

  const heicFiles = originalFiles
    .filter((f) => HEIC_EXTS.has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b))

  if (heicFiles.length === 0) {
    console.log('No .heic/.HEIC files found in MY/.')
    return
  }

  const usedDestNames = new Set(
    fs.readdirSync(OUT_DIR).map((n) => n.toLowerCase())
  )

  const pending = []
  let alreadyConverted = 0

  for (const src of heicFiles) {
    const stem = path.basename(src, path.extname(src))
    if (existingWebStems.has(stem.toLowerCase())) {
      alreadyConverted++
      continue
    }
    let destName = `${stem}.jpg`
    if (usedDestNames.has(destName.toLowerCase())) {
      const relSlug = path
        .relative(MY_DIR, src)
        .replace(/\.[^/.]+$/, '')
        .replace(/[\\/]+/g, '-')
      destName = `${relSlug}.jpg`
    }
    usedDestNames.add(destName.toLowerCase())
    pending.push({
      src,
      relSrc: path.relative(MY_DIR, src),
      dest: path.join(OUT_DIR, destName),
      destName,
    })
  }

  console.log(`Found ${heicFiles.length} HEIC files (${alreadyConverted} already converted, ${pending.length} to convert).`)

  if (pending.length === 0) {
    console.log('All HEIC photos are already ready in MY/converted/.')
    return
  }

  let remaining = pending

  // Copy any JPEG-encoded photos that happen to carry a .heic/.HEIC extension
  const jfifDisguised = remaining.filter((item) => isValidJpeg(item.src))
  for (const item of jfifDisguised) {
    try {
      fs.copyFileSync(item.src, item.dest)
      if (isValidJpeg(item.dest)) {
        console.log(`[JPEG copy] ${item.relSrc} -> converted/${item.destName}`)
      }
    } catch {}
  }
  remaining = remaining.filter((item) => !isValidJpeg(item.dest))

  const magickExe = findMagick()
  if (magickExe && remaining.length > 0) {
    console.log(`Trying ImageMagick (${magickExe})...`)
    convertWithMagick(magickExe, remaining)
    remaining = remaining.filter((item) => !isValidJpeg(item.dest))
  }

  const psExe = findPowerShellExe()
  if (psExe && remaining.length > 0) {
    console.log('Trying local Windows HEIF codec...')
    convertWithWinRT(psExe, remaining)
    remaining = remaining.filter((item) => !isValidJpeg(item.dest))
  }

  const pythonExe = findPythonExe()
  if (pythonExe && remaining.length > 0) {
    console.log('Trying Python pillow-heif...')
    convertWithPython(pythonExe, remaining)
    remaining = remaining.filter((item) => !isValidJpeg(item.dest))
  }

  if (remaining.length > 0) {
    console.log(`Converting ${remaining.length} remaining HEIC files with pure-JS WASM heic-convert...`)
    await convertWithNodeHeicConvert(remaining)
    remaining = remaining.filter((item) => !isValidJpeg(item.dest))
  }

  const totalJpgsOut = walkFiles(OUT_DIR, null).filter((f) => isValidJpeg(f)).length
  console.log(`\nDone. ${totalJpgsOut} valid JPG files are in MY/converted/.`)
  if (remaining.length > 0) {
    console.error(`${remaining.length} HEIC file(s) could not be converted:`)
    for (const r of remaining) console.error(` - ${r.relSrc}`)
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
