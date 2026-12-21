import { existsSync, readFileSync } from 'fs'
import path from 'path'

/**
 * scripts/optimize-images.mjs writes a smaller WebP copy of each content image before the
 * build. Returns the copy's URL when there is one and the original's otherwise.
 *
 * Reads the file system, so it can only be called from server components.
 */
export function optimizedImage(src: string): string {
  if (!src || !src.startsWith('/static/')) {
    return src
  }
  const copy = '/static/optimized/' + src.slice('/static/'.length) + '.webp'
  return existsSync(path.join(process.cwd(), 'public', copy)) ? copy : src
}

let cards: Record<string, string> | undefined

/**
 * The social card scripts/optimize-images.mjs made from a blog post's lead image, if it
 * made one: a 1200x630 JPEG to use as the post's og:image.
 */
export function postCard(slug: string): string | undefined {
  if (!cards) {
    try {
      const file = path.join(process.cwd(), 'public', 'static', 'optimized', 'cards.json')
      cards = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>
    } catch {
      cards = {}
    }
  }
  return cards[slug]
}
