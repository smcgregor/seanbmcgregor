// Writes smaller copies of the images that pages display. Runs before `next build`.
//
// For every image under public/static/images that the content in data/ refers to:
//
//   public/static/images/blog/content/photo.jpg
//     the original, which pages link to for the full-resolution view
//   public/static/optimized/images/blog/content/photo.jpg.webp
//     the copy pages display, at most MAX_WIDTH pixels wide
//
// lib/images.ts maps the first path to the second and falls back to the original when
// there is no copy, so the site still works when this script has not run (`next dev`).

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'fs'
import path from 'path'
import sharp from 'sharp'

const PUBLIC_DIR = 'public'
const CONTENT_DIR = 'data'
const OUTPUT_PREFIX = '/static/optimized/'

// The post column is about 770px wide, so this still covers double-density screens.
const MAX_WIDTH = 1600
// Images that are always shown smaller than that.
const WIDTHS = {
  '/static/images/avatar.jpg': 384, // shown at 192px
}

// A copy is kept only if it is at least this much smaller than the original.
const MIN_SAVING = 0.1

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? filesUnder(full) : [full]
  })
}

function referencedImages() {
  const images = new Set()
  for (const file of filesUnder(CONTENT_DIR)) {
    if (!/\.(mdx?|js|ts)$/.test(file)) continue
    const text = readFileSync(file, 'utf8')
    for (const match of text.matchAll(/\/static\/images\/[^\s"'`()<>[\]]+?\.(?:png|jpe?g|gif)/gi)) {
      images.add(match[0])
    }
  }
  return [...images].sort()
}

export function optimizedPath(src) {
  return OUTPUT_PREFIX + src.slice('/static/'.length) + '.webp'
}

async function optimize(src) {
  const input = path.join(PUBLIC_DIR, src)
  if (!existsSync(input)) {
    console.warn(`optimize-images: ${src} is referenced in ${CONTENT_DIR}/ but does not exist`)
    return null
  }
  const output = path.join(PUBLIC_DIR, optimizedPath(src))
  const before = statSync(input).size
  const upToDate = existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs

  if (!upToDate) {
    mkdirSync(path.dirname(output), { recursive: true })
    await sharp(input, { animated: /\.gif$/i.test(src) })
      .rotate() // apply the camera's orientation, which the copy would otherwise lose
      .resize({ width: WIDTHS[src] ?? MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(output)
  }

  const after = statSync(output).size
  if (after > before * (1 - MIN_SAVING)) {
    rmSync(output)
    return { before, after: before }
  }
  return { before, after }
}

async function main() {
  const images = referencedImages()
  let before = 0
  let after = 0
  let copies = 0
  // A few at a time: sharp already uses several threads per image.
  for (let i = 0; i < images.length; i += 4) {
    const results = await Promise.all(images.slice(i, i + 4).map(optimize))
    for (const result of results) {
      if (!result) continue
      before += result.before
      after += result.after
      if (result.after < result.before) copies += 1
    }
  }
  const mb = (bytes) => (bytes / 1e6).toFixed(1)
  console.log(
    `Optimized ${copies} of ${images.length} content images: ${mb(before)} MB -> ${mb(after)} MB`
  )
}

await main()
