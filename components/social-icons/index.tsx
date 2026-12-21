import {
  Mail,
  Github,
  Facebook,
  Youtube,
  Linkedin,
  Twitter,
  X,
  Mastodon,
  Threads,
  Instagram,
  Scholar,
  Rss,
} from './icons'
import Link from '@/components/Link'

const components = {
  mail: Mail,
  github: Github,
  facebook: Facebook,
  youtube: Youtube,
  linkedin: Linkedin,
  twitter: Twitter,
  x: X,
  mastodon: Mastodon,
  threads: Threads,
  instagram: Instagram,
  scholar: Scholar,
  rss: Rss,
}

type SocialIconProps = {
  kind: keyof typeof components
  href: string | undefined
  size?: number
}

const SocialIcon = ({ kind, href, size = 8 }: SocialIconProps) => {
  // The mail icon may point at an internal page (e.g. /contact) instead of a mailto: address.
  const isInternal = !!href && href.startsWith('/')
  if (
    !href ||
    (kind === 'mail' &&
      !isInternal &&
      !/^mailto:\w+([.-]?\w+)@\w+([.-]?\w+)(.\w{2,3})+$/.test(href))
  )
    return null

  const SocialSvg = components[kind]

  // Link opens external and mailto: links in a new tab and routes internal links in place.
  return (
    <Link className="text-sm text-gray-500 transition hover:text-gray-600" href={href}>
      <span className="sr-only">{kind}</span>
      <SocialSvg
        className={`fill-current text-gray-700 hover:text-primary-500 dark:text-gray-200 dark:hover:text-primary-400 h-${size} w-${size}`}
      />
    </Link>
  )
}

export default SocialIcon
