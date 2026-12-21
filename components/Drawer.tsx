'use client'

import { useEffect, useRef, useState } from 'react'
import { Dialog } from '@headlessui/react'
import { ReactIconInline, mdxIcons } from 'components/Icons'
import { MDXLayoutRenderer } from 'pliny/mdx-components'

function renderActionIcons(entry) {
  const { demo, bibtex, paper, poster, slides, video, podcast } = entry

  if (!(demo || bibtex || paper || poster || slides || video || podcast)) {
    return false
  }

  const activeColor = 'black'

  return (
    <div className="space-y-4 xl:col-span-4">
      <div className="prose flex max-w-none justify-between text-gray-500 dark:text-gray-400">
        {demo ? (
          <a href={demo}>
            <ReactIconInline i="LuMousePointerClick" color={activeColor}>
              Demo
            </ReactIconInline>
          </a>
        ) : (
          ''
        )}
        {video ? (
          <a href={video}>
            <ReactIconInline i="MdOutlineOndemandVideo" color={activeColor}>
              Video
            </ReactIconInline>
          </a>
        ) : (
          ''
        )}
        {podcast ? (
          <a href={podcast}>
            <ReactIconInline i="MdPodcasts" color={activeColor}>
              Listen
            </ReactIconInline>
          </a>
        ) : (
          ''
        )}
        {slides ? (
          <a href={slides}>
            <ReactIconInline i="HiOutlinePresentationChartBar" color={activeColor}>
              Slides
            </ReactIconInline>
          </a>
        ) : (
          ''
        )}
        {poster ? (
          <a href={poster}>
            <ReactIconInline i="PiVideoConferenceLight" color={activeColor}>
              Poster
            </ReactIconInline>
          </a>
        ) : (
          ''
        )}
        {paper ? (
          <a href={paper}>
            <ReactIconInline i="SiArxiv" color={'black'}>
              Paper
            </ReactIconInline>
          </a>
        ) : (
          ''
        )}
        {/* {bibtex ? <ReactIconInline i="PiMapPinSimpleAreaLight" color={activeColor}>Bibtex</ReactIconInline> : ""} */}
      </div>
    </div>
  )
}

function tableRow(title, val) {
  if (!val) {
    return <></>
  }

  return (
    <div className="sm:flex sm:px-6 sm:py-5">
      <dt className="text-sm font-medium text-gray-500 sm:w-40 sm:flex-shrink-0 lg:w-48">
        {title}
      </dt>
      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:ml-6 sm:mt-0">{val}</dd>
    </div>
  )
}

// The URL anchor for a CV entry, derived from its file path:
// data/cv/Papers/NeurIPS25BenchRisk.mdx -> "papers-neurips25benchrisk"
function entryAnchor(entry) {
  const source = entry.slug || entry.path || entry.title || ''
  return source
    .replace(/^cv\//, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function currentAnchor() {
  const raw = window.location.hash.slice(1)
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export default function Entry({ entry, service = false }) {
  const [open, setOpen] = useState(false)
  // True when the anchor's history entry was added by clicking this item,
  // so that closing the drawer can simply step back to the entry before it.
  const pushedAnchor = useRef(false)
  const anchor = entryAnchor(entry)

  // Open the drawer whenever the URL anchor names this entry: on page load,
  // and when the anchor changes (in-page links, back/forward navigation).
  useEffect(() => {
    const syncWithAnchor = () => {
      const targeted = currentAnchor() === anchor
      setOpen(targeted)
      if (!targeted) {
        pushedAnchor.current = false
      }
    }

    syncWithAnchor()
    window.addEventListener('hashchange', syncWithAnchor)
    window.addEventListener('popstate', syncWithAnchor)
    return () => {
      window.removeEventListener('hashchange', syncWithAnchor)
      window.removeEventListener('popstate', syncWithAnchor)
    }
  }, [anchor])

  const { title, citation, venue, draft, year, authors, highlight } = entry

  if (draft) {
    return <></>
  }

  const openEntry = () => {
    if (currentAnchor() !== anchor) {
      // pushState sets the anchor without scrolling the page.
      window.history.pushState(null, '', `#${anchor}`)
      pushedAnchor.current = true
    }
    setOpen(true)
  }

  const closeEntry = () => {
    setOpen(false)
    if (currentAnchor() !== anchor) {
      return
    }
    if (pushedAnchor.current) {
      pushedAnchor.current = false
      window.history.back()
    } else {
      // Arrived by a direct link: clear the anchor in place.
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }

  const cite = service ? year + ':  ' + title : citation

  return (
    <li id={anchor} className="w-full">
      <button
        onClick={openEntry}
        className="zoom flex w-full rounded bg-transparent px-4 py-2 text-left font-bold text-pink-500 hover:bg-gray-500 hover:bg-opacity-20 hover:text-pink-400"
      >
        {highlight ? <ReactIconInline size={25} i="FaStar" /> : <></>}
        {cite}
      </button>
      <Dialog open={open} onClose={closeEntry} className="relative z-10">
        <div className="fixed inset-0" />

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
              <div className="fixed inset-0" />
              <div className="fixed inset-0 overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
                    <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl transform transition duration-500 ease-in-out data-[closed]:translate-x-full sm:duration-700">
                      <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                        <div className="px-4 py-6 sm:px-6">
                          <div className="flex items-start justify-between">
                            <Dialog.Title className="text-base font-semibold leading-6 text-gray-900">
                              {title}
                            </Dialog.Title>
                            <div className="ml-3 flex h-7 items-center">
                              <button
                                type="button"
                                onClick={closeEntry}
                                className="relative rounded-md bg-white text-gray-400 hover:text-gray-500 focus:ring-2 focus:ring-indigo-500"
                              >
                                <span className="absolute -inset-2.5" />
                                <span className="sr-only">Close panel</span>
                                <ReactIconInline i="MdClose" color={'black'}>
                                  Close
                                </ReactIconInline>
                              </button>
                            </div>
                          </div>
                        </div>
                        {/* Main */}
                        <div className="divide-y divide-gray-200">
                          <div className="px-4 py-5 sm:px-0 sm:py-0">
                            <dl className="space-y-8 sm:space-y-0 sm:divide-y sm:divide-gray-200">
                              {tableRow('People', entry.authors)}
                              {tableRow('Venue', entry.venue)}
                              {tableRow('Year', entry.year)}
                              {tableRow('Links', renderActionIcons(entry))}
                              <div className="sm:flex sm:px-6 sm:py-5">
                                <dt className="text-sm font-medium text-gray-500 sm:w-40 sm:flex-shrink-0 lg:w-48">
                                  Description
                                </dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:ml-6 sm:mt-0">
                                  <div className="prose space-y-4 xl:col-span-4">
                                    <MDXLayoutRenderer
                                      code={entry.body.code}
                                      components={mdxIcons}
                                    />
                                  </div>
                                </dd>
                              </div>
                              {tableRow('Citation', entry.citation)}
                            </dl>
                          </div>
                        </div>
                      </div>
                    </Dialog.Panel>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Dialog>
    </li>
  )
}
