'use client'

import { useMemo, useState } from 'react'
import type { CV } from 'contentlayer/generated'
import Entry from '@/components/Drawer'

interface Section {
  title: string
  entries: CV[]
  service?: boolean
}

// The filters offered. Each names a tag from an entry's `hide_tags` field, without its
// "cv-tag-" prefix.
const FILTERS: { name: string; options: [tag: string, label: string][] }[] = [
  {
    name: 'Topic',
    options: [
      ['safety', 'Safety'],
      ['ethics', 'Ethics'],
      ['application', 'Applications'],
      ['compsust', 'Computational sustainability'],
      ['ml', 'Machine learning'],
      ['dl', 'Deep learning'],
      ['rl', 'Reinforcement learning'],
      ['visualization', 'Visualization'],
      ['privacy', 'Privacy'],
      ['competition', 'Competitions'],
    ],
  },
  {
    name: 'Type',
    options: [
      ['peer-reviewed', 'Peer reviewed'],
      ['invited', 'Invited'],
      ['conference', 'Conference'],
      ['workshop', 'Workshop'],
      ['journal', 'Journal'],
      ['arxiv', 'arXiv'],
    ],
  },
]

function tagsOf(entry: CV): Set<string> {
  return new Set(
    (entry.hide_tags || '')
      .split(/\s+/)
      .filter(Boolean)
      .map((tag) => tag.replace(/^cv-tag-/, ''))
  )
}

// The CV's sections, with filters above them. An entry is listed when it carries every
// selected tag.
export default function CVSections({ sections }: { sections: Section[] }) {
  const [selected, setSelected] = useState<string[]>([])

  const entries = useMemo(
    () => sections.flatMap((section) => section.entries.filter((entry) => !entry.draft)),
    [sections]
  )
  const tags = useMemo(
    () => new Map(entries.map((entry) => [entry.path, tagsOf(entry)])),
    [entries]
  )

  const matches = (entry: CV, wanted: string[]) =>
    wanted.every((tag) => tags.get(entry.path)?.has(tag))
  const count = (wanted: string[]) => entries.filter((entry) => matches(entry, wanted)).length
  const shown = count(selected)

  const toggle = (tag: string) =>
    setSelected(
      selected.includes(tag) ? selected.filter((each) => each !== tag) : [...selected, tag]
    )

  return (
    <>
      <div className="not-prose my-6 space-y-2 text-sm">
        {FILTERS.map((group) => (
          <div key={group.name} className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="w-12 shrink-0 text-gray-500 dark:text-gray-400">{group.name}</span>
            {group.options.map(([tag, label]) => {
              const active = selected.includes(tag)
              // How many entries would be listed with this filter added.
              const remaining = active ? shown : count([...selected, tag])
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  disabled={!active && remaining === 0}
                  onClick={() => toggle(tag)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-default disabled:opacity-40 ${
                    active
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : 'border-gray-300 text-gray-700 enabled:hover:border-primary-500 enabled:hover:text-primary-500 dark:border-gray-700 dark:text-gray-300'
                  }`}
                >
                  {label} <span className={active ? 'opacity-80' : 'opacity-60'}>{remaining}</span>
                </button>
              )
            })}
          </div>
        ))}
        <p className="pt-1 text-gray-500 dark:text-gray-400" aria-live="polite">
          {selected.length === 0
            ? `${entries.length} entries`
            : `Showing ${shown} of ${entries.length} entries`}
          {selected.length > 0 ? (
            <button
              type="button"
              onClick={() => setSelected([])}
              className="ml-3 font-medium text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
            >
              Clear filters
            </button>
          ) : null}
        </p>
      </div>
      {sections.map((section) => {
        const listed = section.entries.filter((entry) => !entry.draft && matches(entry, selected))
        if (listed.length === 0) {
          return null
        }
        return (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <ul className="not-prose">
              {listed.map((entry, i) => (
                <Entry
                  key={entry.path}
                  entry={entry}
                  service={section.service}
                  // The year is shown once per run of entries that share it.
                  showYear={i === 0 || entry.year !== listed[i - 1].year}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
