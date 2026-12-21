import { ImgHTMLAttributes } from 'react'
import { optimizedImage } from 'lib/images'

type PostImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  // Set for an image that is already inside a link, which keeps its own destination.
  noZoom?: boolean
}

/**
 * Renders the <img> tags written in blog posts (contentlayer.config.ts renames them to
 * PostImage). The page shows a smaller copy of the image and links it to the original file,
 * so a click opens the full resolution.
 */
export default function PostImage({ src, alt, noZoom, ...rest }: PostImageProps) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src ? optimizedImage(src) : src}
      alt={alt}
      loading="lazy"
      decoding="async"
      {...rest}
    />
  )

  if (!src || noZoom) {
    return image
  }

  return (
    <a
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      className="zoom no-underline"
      aria-label={alt ? `${alt} (view full size)` : 'View full-size image'}
    >
      {image}
    </a>
  )
}
