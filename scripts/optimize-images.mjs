// Writes smaller copies of the images that pages display. Runs before `next build`.
//
// For every image under public/static/images that the content in data/ refers to:
//
//   public/static/images/blog/content/photo.jpg
//     the original, which pages link to for the full-resolution view
//   public/static/optimized/images/blog/content/photo.jpg.webp
//     the copy pages display, at most MAX_WIDTH pixels wide
//
// It also writes a social card for each blog post that has a usable image: a 1200x630 JPEG
// of the post's lead image, which becomes the post's og:image. public/static/optimized/cards.json
// maps each post's slug to its card.
//
// lib/images.ts looks these files up and falls back to the originals when they are missing,
// so the site still works when this script has not run (`next dev`).

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'fs'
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

const POSTS_DIR = path.join(CONTENT_DIR, 'blog')
const CARD = { width: 1200, height: 630 }
// An image found in a post's body must be at least this wide to stand in as its card.
const CARD_MIN_WIDTH = 600
const IMAGE_PATTERN = /\/static\/images\/[^\s"'`()<>[\]]+?\.(?:png|jpe?g|gif)/gi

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
    for (const match of text.matchAll(IMAGE_PATTERN)) {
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

// The image that represents a post: the first one named in its `images` frontmatter,
// otherwise the first image in its body that is large enough.
async function leadImage(file) {
  const text = readFileSync(file, 'utf8')
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  const listed = frontmatter.match(/^images:.*$/m)?.[0].match(IMAGE_PATTERN)?.[0]
  if (listed && existsSync(path.join(PUBLIC_DIR, listed))) {
    return listed
  }
  for (const [src] of text.slice(frontmatter.length).matchAll(IMAGE_PATTERN)) {
    const input = path.join(PUBLIC_DIR, src)
    if (existsSync(input) && (await sharp(input).metadata()).width >= CARD_MIN_WIDTH) {
      return src
    }
  }
  return null
}

// The whole image, centred on a blurred, darkened copy of itself that fills the card.
async function writeCard(src, output) {
  const input = path.join(PUBLIC_DIR, src)
  const { data, info } = await sharp(input).rotate().toBuffer({ resolveWithObject: true })
  // Small images are enlarged, but no more than twofold.
  const scale = Math.min(CARD.width / info.width, CARD.height / info.height, 2)
  const foreground = await sharp(data)
    .resize({ width: Math.round(info.width * scale), height: Math.round(info.height * scale) })
    .toBuffer()
  const background = await sharp(data)
    .resize({ ...CARD, fit: 'cover' })
    .blur(30)
    .modulate({ brightness: 0.45 })
    .toBuffer()
  mkdirSync(path.dirname(output), { recursive: true })
  await sharp(background)
    .composite([{ input: foreground, gravity: 'centre' }])
    .flatten({ background: '#030712' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(output)
}

async function writeCards() {
  const cards = {}
  for (const file of filesUnder(POSTS_DIR).sort()) {
    if (!/\.mdx?$/.test(file)) continue
    const src = await leadImage(file)
    if (!src) continue
    const card = OUTPUT_PREFIX + src.slice('/static/'.length) + '.card.jpg'
    const output = path.join(PUBLIC_DIR, card)
    const input = path.join(PUBLIC_DIR, src)
    if (!existsSync(output) || statSync(output).mtimeMs < statSync(input).mtimeMs) {
      await writeCard(src, output)
    }
    const slug = path
      .relative(POSTS_DIR, file)
      .replace(/\.mdx?$/, '')
      .split(path.sep)
      .join('/')
    cards[slug] = card
  }
  mkdirSync(path.join(PUBLIC_DIR, OUTPUT_PREFIX), { recursive: true })
  writeFileSync(path.join(PUBLIC_DIR, OUTPUT_PREFIX, 'cards.json'), JSON.stringify(cards, null, 2))
  console.log(`Wrote social cards for ${Object.keys(cards).length} posts`)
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
  await writeCards()
}

await main()
