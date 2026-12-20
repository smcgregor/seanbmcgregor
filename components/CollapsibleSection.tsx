'use client'

import { ReactNode, useEffect, useState } from 'react'

interface Props {
  id: string
  title: string
  children: ReactNode
}

/**
 * A page section that starts collapsed. It opens when its heading is clicked,
 * or when the URL's anchor (e.g. /contact#students) names its id.
 * Built on <details>/<summary> so it still opens by click without JavaScript.
 */
const CollapsibleSection = ({ id, title, children }: Props) => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const openIfTargeted = () => {
      let target = window.location.hash.slice(1)
      try {
        target = decodeURIComponent(target)
      } catch {
        // Keep the raw hash if it is not valid percent-encoding.
      }
      if (target === id) {
        setOpen(true)
      }
    }

    openIfTargeted()
    window.addEventListener('hashchange', openIfTargeted)
    return () => window.removeEventListener('hashchange', openIfTargeted)
  }, [id])

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="border-b border-gray-200 py-2 dark:border-gray-700"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-5 w-5 flex-none text-gray-500 transition-transform dark:text-gray-400 ${
            open ? 'rotate-90' : ''
          }`}
        >
          <path d="M7.3 4.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4-1.4L11.6 10 7.3 5.7a1 1 0 0 1 0-1.4z" />
        </svg>
        <h2 id={id} className="!my-0">
          {title}
        </h2>
      </summary>
      <div className="pb-2">{children}</div>
    </details>
  )
}

export default CollapsibleSection
