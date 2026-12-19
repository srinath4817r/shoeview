import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(process.cwd())
const PUBLIC_DIR = path.join(ROOT, 'public')
const SOURCE = path.join(ROOT, 'raw-assets', 'logo-3d-source.jpg')

/**
 * Removes the exterior pure-black background using a border-seeded flood-fill
 * so ALL dark obsidian accents inside the sneaker stay 100% solid and opaque.
 */
async function extractTransparentLogo(srcPath) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height, channels } = info
  const visited = new Uint8Array(width * height)
  const queue = new Int32Array(width * height)
  let head = 0
  let tail = 0

  const isBg = (idx) => {
    const o = idx * channels
    const r = data[o]
    const g = data[o + 1]
    const b = data[o + 2]
    // Exterior backdrop is pure pitch black; allow tiny JPEG compression variance
    return r <= 20 && g <= 20 && b <= 20
  }

  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const idx = y * width + x
    if (visited[idx]) return
    if (!isBg(idx)) return
    visited[idx] = 1
    queue[tail++] = idx
  }

  for (let x = 0; x < width; x++) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    push(0, y)
    push(width - 1, y)
  }

  while (head < tail) {
    const idx = queue[head++]
    const x = idx % width
    const y = (idx - x) / width
    push(x + 1, y)
    push(x - 1, y)
    push(x, y + 1)
    push(x, y - 1)
  }

  // Clear exterior background and softly feather a 1px halo against dark fringe
  for (let i = 0; i < width * height; i++) {
    const o = i * channels
    if (visited[i]) {
      data[o + 3] = 0
      continue
    }
    const x = i % width
    const y = (i - x) / width
    let touchesBg = false
    if (
      (x > 0 && visited[i - 1]) ||
      (x < width - 1 && visited[i + 1]) ||
      (y > 0 && visited[i - width]) ||
      (y < height - 1 && visited[i + width])
    ) {
      touchesBg = true
    }
    if (touchesBg) {
      const lum = Math.max(data[o], data[o + 1], data[o + 2])
      if (lum < 48) {
        data[o + 3] = Math.round((lum / 48) * 210)
      }
    }
  }

  return sharp(data, { raw: { width, height, channels } })
    .trim({ threshold: 10 })
    .png()
    .toBuffer()
}

async function generate() {
  const transparentBuf = await extractTransparentLogo(SOURCE)

  // Save crisp transparent 3D logo mark for navbar / web UI
  await sharp(transparentBuf)
    .resize(512, null, { fit: 'inside' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUBLIC_DIR, 'logo-3d.png'))
  console.log('Generated logo-3d.png')

  await sharp(transparentBuf)
    .resize(480, 256, { fit: 'inside' })
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUBLIC_DIR, 'logo-mark.png'))
  console.log('Generated logo-mark.png')

  // Create luxury rounded dark-glass 3D squircle app icon at 512px
  const appIconBg = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="icon-bg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#17171f" />
        <stop offset="100%" stop-color="#07070a" />
      </linearGradient>
      <radialGradient id="icon-glow" cx="256" cy="272" r="200" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FF2A5F" stop-opacity="0.34" />
        <stop offset="60%" stop-color="#FF6B2B" stop-opacity="0.1" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="512" height="512" rx="112" fill="url(#icon-bg)" />
    <rect x="2" y="2" width="508" height="508" rx="110" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" />
    <circle cx="256" cy="272" r="200" fill="url(#icon-glow)" />
  </svg>`)

  const sneakerIcon = await sharp(transparentBuf)
    .resize(412, 320, { fit: 'inside' })
    .png()
    .toBuffer()

  const icon512Buf = await sharp(appIconBg)
    .composite([{ input: sneakerIcon, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer()

  const targets = [
    { file: 'favicon-16x16.png', size: 16 },
    { file: 'favicon-32x32.png', size: 32 },
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
  ]

  for (const t of targets) {
    await sharp(icon512Buf)
      .resize(t.size, t.size)
      .png({ compressionLevel: 9 })
      .toFile(path.join(PUBLIC_DIR, t.file))
    console.log(`Generated ${t.file}`)
  }

  // Embed crisp small 3D PNG inside SVG favicon & logo-mark so SVG contexts match 100%
  const favSmallBase64 = (
    await sharp(icon512Buf).resize(128, 128).png({ compressionLevel: 9 }).toBuffer()
  ).toString('base64')
  await fs.writeFile(
    path.join(PUBLIC_DIR, 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <image href="data:image/png;base64,${favSmallBase64}" width="128" height="128" />
</svg>\n`,
  )
  console.log('Updated favicon.svg')

  const logoSmallBase64 = (
    await sharp(transparentBuf).resize(256, null, { fit: 'inside' }).png({ compressionLevel: 9 }).toBuffer()
  ).toString('base64')
  const logoMeta = await sharp(Buffer.from(logoSmallBase64, 'base64')).metadata()
  await fs.writeFile(
    path.join(PUBLIC_DIR, 'logo-mark.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${logoMeta.width}" height="${logoMeta.height}" viewBox="0 0 ${logoMeta.width} ${logoMeta.height}">
  <image href="data:image/png;base64,${logoSmallBase64}" width="${logoMeta.width}" height="${logoMeta.height}" />
</svg>\n`,
  )
  console.log('Updated logo-mark.svg')

  // Generate refreshed 1200x630 Open Graph cover with Cardinal 3D render + updated subtitle
  const ogBgSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#09090D" />
        <stop offset="52%" stop-color="#220514" />
        <stop offset="100%" stop-color="#0B0F1E" />
      </linearGradient>
      <radialGradient id="halo" cx="870" cy="315" r="260" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FF2A85" stop-opacity="0.98" />
        <stop offset="60%" stop-color="#E11D48" stop-opacity="0.52" />
        <stop offset="100%" stop-color="#FF2A5F" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)" />
    <circle cx="870" cy="315" r="260" fill="url(#halo)" />
    <circle cx="870" cy="315" r="212" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2" />
    <circle cx="870" cy="315" r="248" fill="none" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1.5" />
    <text x="76" y="200" fill="#FF2A85" font-family="Arial, sans-serif" font-weight="700" font-size="20" letter-spacing="8">3D INTERACTIVE STUDIO</text>
    <text x="72" y="334" fill="#FFFFFF" font-family="Impact, Arial Black, sans-serif" font-size="136" letter-spacing="1">SHOESVIEW</text>
    <text x="78" y="394" fill="#E4E4E7" font-family="Arial, sans-serif" font-size="23" letter-spacing="0.5">3D VFX Drops · Autonomous Walk · Studio Racks · Physics Vault</text>
    <rect x="78" y="446" width="234" height="54" rx="27" fill="#FF2A85" />
    <text x="195" y="481" fill="#FFFFFF" font-family="Arial, sans-serif" font-weight="700" font-size="19" text-anchor="middle" letter-spacing="1.5">EXPLORE DROP</text>
    <text x="78" y="568" fill="#A1A1AA" font-family="Arial, sans-serif" font-size="17">Designed &amp; Crafted by Srinath</text>
  </svg>`

  const cardinalPath = path.join(PUBLIC_DIR, 'shoes', 'cardinal.png')
  const shoeOverlay = await sharp(cardinalPath)
    .rotate(-14, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(470, 350, { fit: 'inside' })
    .png()
    .toBuffer()

  await sharp(Buffer.from(ogBgSvg))
    .composite([{ input: shoeOverlay, left: 682, top: 144 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUBLIC_DIR, 'og-cover.png'))
  console.log('Generated og-cover.png')
}

generate().catch((err) => {
  console.error(err)
  process.exit(1)
})
