import { existsSync } from 'fs'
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
