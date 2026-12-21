// Checks the built site in out/ and fails when it finds a problem. Run it after `yarn build`.
//
//   Size     no page over PAGE_LIMIT and no image a page displays over IMAGE_LIMIT
//   Links    every link, script, stylesheet and image inside the site leads to a file
//   Sitemap  every address the sitemap lists has a page
//   Feed     feed.xml exists and lists posts
//   Drafts   no draft post has a page

import { existsSync, readFileSync, readdirSync, statSync } from 'fs'
import path from 'path'
import siteMetadata from '../data/siteMetadata.js'

const OUT = 'out'
const POSTS = path.join('data', 'blog')

// The About page, the heaviest, is about 0.8 MB. It was 26 MB before its icons were fixed.
const PAGE_LIMIT = 1_000_000
// The heaviest image a page displays is an animation of about 1.4 MB. Posts used to display
// originals of up to 10 MB. An original that a page only links to is not counted.
const IMAGE_LIMIT = 2_000_000

// Next gives the not-found page this address in its own markup. No page is served there.
const NOT_PAGES = new Set(['/_not-found'])

const problems = []
const mb = (bytes) => `${(bytes / 1e6).toFixed(2)} MB`

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? filesUnder(full) : [full]
  })
}

// The file a site address is served from, the way GitHub Pages resolves it, or null.
function fileFor(address) {
  let pathname
  try {
    pathname = decodeURIComponent(address.split(/[?#]/)[0])
  } catch {
    return null
  }
  const base = path.join(OUT, pathname)
  const candidates = [base, `${base.replace(/\/$/, '')}.html`, path.join(base, 'index.html')]
  return candidates.find((file) => existsSync(file) && statSync(file).isFile()) ?? null
}

// A link as an address inside the site ("/blog/flaws"), or null when it leads elsewhere.
function localAddress(link, page) {
  const target = link.replaceAll('&amp;', '&').trim()
  if (!target || /^(#|mailto:|tel:|data:|javascript:)/i.test(target)) {
    return null
  }
  const pageUrl = new URL(page, `${siteMetadata.siteUrl}/`)
  let url
  try {
    url = new URL(target, pageUrl)
  } catch {
    return null
  }
  return url.origin === pageUrl.origin ? url.pathname : null
}

function attributes(html, pattern) {
  return [...html.matchAll(pattern)].map((match) => match[1])
}

if (!existsSync(OUT)) {
  console.error(`There is no ${OUT}/ folder. Run \`yarn build\` first.`)
  process.exit(1)
}

const pages = filesUnder(OUT).filter((file) => file.endsWith('.html'))
const displayed = new Set()
const missing = new Map()
let links = 0

for (const file of pages) {
  const page = '/' + path.relative(OUT, file).split(path.sep).join('/')
  const html = readFileSync(file, 'utf8')

  const size = statSync(file).size
  if (size > PAGE_LIMIT) {
    problems.push(`Page over ${mb(PAGE_LIMIT)}: ${page} is ${mb(size)}`)
  }

  const images = [
    ...attributes(html, /<img\b[^>]*?\ssrc="([^"]*)"/g),
    ...attributes(html, /<meta\b[^>]*?(?:og:image|twitter:image)"[^>]*?\scontent="([^"]*)"/g),
  ]
  for (const image of images) {
    const address = localAddress(image, page)
    if (address && fileFor(address)) {
      displayed.add(fileFor(address))
    }
  }

  for (const link of attributes(html, /\s(?:href|src)="([^"]*)"/g)) {
    const address = localAddress(link, page)
    if (!address) {
      continue
    }
    links += 1
    if (!fileFor(address) && !NOT_PAGES.has(address)) {
      missing.set(address, [...(missing.get(address) ?? []), page])
    }
  }
}

for (const file of displayed) {
  const size = statSync(file).size
  if (size > IMAGE_LIMIT) {
    problems.push(`Displayed image over ${mb(IMAGE_LIMIT)}: ${file} is ${mb(size)}`)
  }
}

for (const [address, from] of missing) {
  const others = from.length > 1 ? ` and ${from.length - 1} more` : ''
  problems.push(`Broken link: ${address} (linked from ${from[0]}${others})`)
}

let listed = 0
const sitemap = path.join(OUT, 'sitemap.xml')
if (!existsSync(sitemap)) {
  problems.push('There is no sitemap.xml')
} else {
  for (const [, address] of readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    listed += 1
    const local = localAddress(address, '/sitemap.xml')
    if (!local || !fileFor(local)) {
      problems.push(`The sitemap lists an address with no page: ${address}`)
    }
  }
}

const feed = path.join(OUT, 'feed.xml')
if (!existsSync(feed)) {
  problems.push('There is no feed.xml')
} else if (!readFileSync(feed, 'utf8').includes('<item>')) {
  problems.push('feed.xml lists no posts')
}

for (const file of filesUnder(POSTS).filter((each) => /\.mdx?$/.test(each))) {
  const frontmatter = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
  const slug = path
    .relative(POSTS, file)
    .replace(/\.mdx?$/, '')
    .split(path.sep)
    .join('/')
  if (/^draft:\s*true\s*$/m.test(frontmatter) && fileFor(`/blog/${slug}`)) {
    problems.push(`A draft post has a page: /blog/${slug}`)
  }
}

console.log(
  `Checked ${pages.length} pages, ${links} links inside the site, ${displayed.size} displayed images and ${listed} sitemap addresses.`
)
if (problems.length > 0) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}:`)
  for (const problem of problems) {
    console.error(`  ${problem}`)
  }
  process.exit(1)
}
console.log('No problems found.')
