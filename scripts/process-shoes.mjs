import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(process.cwd())
const RAW_DIR = path.join(ROOT, 'raw-assets')
const OUT_DIR = path.join(ROOT, 'public', 'shoes')
const ANATOMY_DIR = path.join(OUT_DIR, 'anatomy')

const TARGET_W = 920
const TARGET_H = 600
const PAD_X = 48
const PAD_Y = 44

/**
 * Flood-fill near-white background connected to the outer border.
 * Keeps crisp interior white midsoles, laces, and specular highlights 100% opaque!
 */
function removeBackgroundFloodFill(data, width, height, channels) {
  const visited = new Uint8Array(width * height)
  const isBg = new Uint8Array(width * height)
  const queue = new Int32Array(width * height)
  let head = 0
  let tail = 0

  const sampleLuminance = (idx) => {
    const o = idx * channels
    const r = data[o]
    const g = data[o + 1]
    const b = data[o + 2]
    return { r, g, b, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b, sat: Math.max(r, g, b) - Math.min(r, g, b) }
  }

  const isBgPixel = (idx) => {
    const { lum, sat } = sampleLuminance(idx)
    // Aggressive on clean pure/near-white shadowless background, conservative on light grey midsoles
    return lum >= 238 && sat <= 20
  }

  const enqueue = (x, y) => {
    const idx = y * width + x
    if (visited[idx]) return
    visited[idx] = 1
    if (isBgPixel(idx)) {
      isBg[idx] = 1
      queue[tail++] = idx
    }
  }

  // Seed all 4 outer edges
  for (let x = 0; x < width; x++) {
    enqueue(x, 0)
    enqueue(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y)
    enqueue(width - 1, y)
  }

  // BFS flood fill (4-neighbor + safe check)
  while (head < tail) {
    const idx = queue[head++]
    const x = idx % width
    const y = (idx - x) / width
    if (x > 0) enqueue(x - 1, y)
    if (x + 1 < width) enqueue(x + 1, y)
    if (y > 0) enqueue(x, y - 1)
    if (y + 1 < height) enqueue(x, y + 1)
  }

  // Clear background pixels & apply 2-pixel soft edge feathering + slight despill
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x
      const o = idx * channels
      if (isBg[idx]) {
        data[o + 3] = 0
        continue
      }
      // Check if touching background
      let touching = 0
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue
          if (isBg[ny * width + nx]) touching++
        }
      }
      if (touching > 0) {
        const { lum, sat } = sampleLuminance(idx)
        // Soften bright fringe halo pixels cleanly
        if (lum >= 218 && sat <= 24) {
          const factor = Math.max(0, Math.min(1, (242 - lum) / 26))
          data[o + 3] = Math.round(data[o + 3] * factor)
        } else if (touching >= 6) {
          data[o + 3] = Math.round(data[o + 3] * 0.85)
        }
      }
    }
  }
}

/**
 * Tight bounding box of non-transparent pixels.
 */
function findBounds(data, width, height, channels) {
  let minX = width
  let minY = height
  let maxX = 0
  let maxY = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * channels + 3]
      if (a > 24) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (minX >= maxX || minY >= maxY) {
    return { left: 0, top: 0, width, height }
  }
  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  }
}

/**
 * Process a base JPG into a razor-sharp transparent centered PNG on a uniform canvas.
 */
async function processBaseShoe(name) {
  const inputPath = path.join(RAW_DIR, `${name}.jpg`)
  const outPath = path.join(OUT_DIR, `${name}.png`)

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  removeBackgroundFloodFill(data, info.width, info.height, info.channels)
  const bounds = findBounds(data, info.width, info.height, info.channels)

  const trimmed = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: info.channels },
  })
    .extract(bounds)
    .resize(TARGET_W - PAD_X * 2, TARGET_H - PAD_Y * 2, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer()

  await sharp({
    create: {
      width: TARGET_W,
      height: TARGET_H,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: trimmed, gravity: 'center' }])
    .png({ compressionLevel: 8 })
    .toFile(outPath)

  console.log(`Processed base shoe -> ${name}.png (${bounds.width}x${bounds.height} cropped)`)
  return outPath
}

/**
 * RGB <-> HSL helpers for crisp selective colorway modulation (only shifting colored materials,
 * preserving white midsoles, dark blacks, and neutral shadows!).
 */
function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return [h * 360, s, l]
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360
  h /= 360
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ]
}

async function makeVariant(baseName, outName, { hueShift = 0, satMul = 1.08, lightShift = 0, minSat = 0.14 }) {
  const srcPath = path.join(OUT_DIR, `${baseName}.png`)
  const outPath = path.join(OUT_DIR, `${outName}.png`)
  const { data, info } = await sharp(srcPath).raw().toBuffer({ resolveWithObject: true })

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]
    if (a < 10) continue
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2])
    if (s >= minSat && l > 0.08 && l < 0.92) {
      const weight = Math.min(1, (s - minSat) / 0.18)
      const nh = (h + hueShift * weight + 360) % 360
      const ns = Math.min(0.95, s * (1 + (satMul - 1) * weight))
      const nl = Math.max(0.05, Math.min(0.95, l + lightShift * weight))
      const [nr, ng, nb] = hslToRgb(nh, ns, nl)
      data[i] = nr
      data[i + 1] = ng
      data[i + 2] = nb
    }
  }

  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 8 })
    .toFile(outPath)

  console.log(`Generated variant -> ${outName}.png (from ${baseName})`)
}

/**
 * Slice a shoe PNG cleanly into Upper shell and Sculpted Outsole for dynamic 3D Exploded Anatomy.
 * Uses a natural slightly-curved sole contour line separating midsole from upper!
 */
async function sliceAnatomy(name, splitRatio = 0.72) {
  const srcPath = path.join(OUT_DIR, `${name}.png`)
  const { data, info } = await sharp(srcPath).raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info

  // Find actual opaque vertical span
  const bounds = findBounds(data, width, height, 4)
  const splitYBase = bounds.top + bounds.height * splitRatio

  const upperBuf = Buffer.from(data)
  const soleBuf = Buffer.from(data)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Gentle rocker contour matching realistic sneaker sole line
      const nx = (x - bounds.left) / Math.max(1, bounds.width)
      const curve = Math.sin(nx * Math.PI) * 14 - nx * 10
      const cutY = splitYBase + curve
      const idx = (y * width + x) * 4
      if (y > cutY + 3) {
        upperBuf[idx + 3] = 0
      } else if (y > cutY - 3) {
        const f = 1 - (y - (cutY - 3)) / 6
        upperBuf[idx + 3] = Math.round(upperBuf[idx + 3] * f)
      }

      if (y < cutY - 3) {
        soleBuf[idx + 3] = 0
      } else if (y < cutY + 3) {
        const f = (y - (cutY - 3)) / 6
        soleBuf[idx + 3] = Math.round(soleBuf[idx + 3] * f)
      }
    }
  }

  await sharp(upperBuf, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 8 })
    .toFile(path.join(ANATOMY_DIR, `${name}-upper.png`))

  await sharp(soleBuf, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 8 })
    .toFile(path.join(ANATOMY_DIR, `${name}-sole.png`))

  console.log(`Sliced anatomy layers -> ${name}-upper.png & ${name}-sole.png`)
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true })
  await fs.mkdir(ANATOMY_DIR, { recursive: true })

  // 1. Process all 10 genuine photorealistic generated renders
  const bases = [
    'stryker',
    'cardinal',
    'obsidian',
    'jackdaw',
    'starling',
    'flamingo',
    'voltx',
    'solaris',
    'glacier',
    'terracotta',
  ]
  for (const b of bases) {
    await processBaseShoe(b)
  }

  // 2. Generate 2 flagship sibling models (Nebula & Vortex) from clean studio bases
  await makeVariant('glacier', 'nebula', { hueShift: 112, satMul: 1.55, lightShift: -0.04, minSat: 0.08 })
  await makeVariant('voltx', 'vortex', { hueShift: 138, satMul: 1.25, lightShift: 0.0, minSat: 0.14 })

  // 3. Generate 16 crisp colorway variants for a dense 28-shoe Radial Gallery & Physics Vault
  const variants = [
    ['stryker', 'stryker-jade', { hueShift: 132, satMul: 1.15, lightShift: -0.02 }],
    ['cardinal', 'cardinal-cobalt', { hueShift: 222, satMul: 1.12, lightShift: 0.02 }],
    ['cardinal', 'cardinal-emerald', { hueShift: 148, satMul: 1.05, lightShift: -0.04 }],
    ['cardinal', 'cardinal-plum', { hueShift: 286, satMul: 1.08, lightShift: -0.02 }],
    ['jackdaw', 'jackdaw-crimson', { hueShift: 145, satMul: 1.45, lightShift: 0.04, minSat: 0.1 }],
    ['jackdaw', 'jackdaw-sage', { hueShift: -115, satMul: 1.05, lightShift: 0.02, minSat: 0.1 }],
    ['starling', 'starling-aqua', { hueShift: -88, satMul: 1.15, lightShift: 0.02 }],
    ['starling', 'starling-rose', { hueShift: 62, satMul: 1.18, lightShift: 0.02 }],
    ['flamingo', 'flamingo-sunset', { hueShift: 28, satMul: 1.15, lightShift: -0.02 }],
    ['flamingo', 'flamingo-iris', { hueShift: -68, satMul: 1.12, lightShift: -0.02 }],
    ['voltx', 'voltx-cyan', { hueShift: 112, satMul: 1.22, lightShift: 0.0 }],
    ['voltx', 'voltx-amber', { hueShift: -44, satMul: 1.18, lightShift: 0.0 }],
    ['vortex', 'vortex-crimson', { hueShift: 148, satMul: 1.15, lightShift: 0.0 }],
    ['vortex', 'vortex-mint', { hueShift: -52, satMul: 1.1, lightShift: 0.0 }],
    ['terracotta', 'terracotta-ocean', { hueShift: 185, satMul: 1.15, lightShift: -0.02 }],
    ['terracotta', 'terracotta-berry', { hueShift: -28, satMul: 1.22, lightShift: -0.03 }],
  ]
  for (const [base, out, opts] of variants) {
    await makeVariant(base, out, opts)
  }

  // 4. Slice upper & sole anatomy PNGs for the 6 explodable flagship models
  const explodable = [
    ['stryker', 0.72],
    ['cardinal', 0.74],
    ['obsidian', 0.71],
    ['jackdaw', 0.74],
    ['starling', 0.69],
    ['flamingo', 0.67],
  ]
  for (const [name, ratio] of explodable) {
    await sliceAnatomy(name, ratio)
  }

  console.log('\n✅ All 28 transparent studio sneakers + 12 anatomy slices generated!')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
