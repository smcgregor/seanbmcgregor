/* eslint-disable jsx-a11y/anchor-is-valid */
'use client'

import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import { ReactIconInline } from '@/components/Icons'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/tag-data.json'

interface ListLayoutProps {
  posts: CoreContent<Blog>[]
  title: string
}

// Posts, already sorted newest first, split into one group per year.
function byYear(posts: CoreContent<Blog>[]) {
  const groups: { year: string; posts: CoreContent<Blog>[] }[] = []
  for (const post of posts) {
    const year = String(new Date(post.date).getUTCFullYear())
    const group = groups[groups.length - 1]
    if (group && group.year === year) {
      group.posts.push(post)
    } else {
      groups.push({ year, posts: [post] })
    }
  }
  return groups
}

// "May 18": the year is the group's heading.
function dayOfYear(date: string) {
  return new Date(date).toLocaleDateString(siteMetadata.locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export default function ListLayoutWithTags({ posts, title }: ListLayoutProps) {
  const pathname = usePathname()
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])

  return (
    <>
      <div>
        <div className="pb-6 pt-6">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:hidden sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            {title}
          </h1>
        </div>
        <div className="flex sm:space-x-24">
          <div className="sticky top-4 hidden max-h-[calc(100vh-2rem)] min-w-[280px] max-w-[280px] flex-wrap self-start overflow-auto rounded bg-gray-50 pt-5 shadow-md dark:bg-gray-900/70 dark:shadow-gray-800/40 sm:flex">
            <div className="px-6 py-4">
              {pathname.startsWith('/blog') ? (
                <h3 className="font-bold uppercase text-primary-500">All Posts</h3>
              ) : (
                <Link
                  href={`/blog`}
                  className="font-bold uppercase text-gray-700 hover:text-primary-500 dark:text-gray-300 dark:hover:text-primary-500"
                >
                  All Posts
                </Link>
              )}
              <ul>
                {sortedTags.map((t) => {
                  return (
                    <li key={t} className="my-3">
                      {pathname.split('/tags/')[1] === slug(t) ? (
                        <h3 className="inline px-3 py-2 text-sm font-bold uppercase text-primary-500">
                          {`${t} (${tagCounts[t]})`}
                        </h3>
                      ) : (
                        <Link
                          href={`/tags/${slug(t)}`}
                          className="px-3 py-2 text-sm font-medium uppercase text-gray-500 hover:text-primary-500 dark:text-gray-300 dark:hover:text-primary-500"
                          aria-label={`View posts tagged ${t}`}
                        >
                          {`${t} (${tagCounts[t]})`}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            {byYear(posts).map((group) => (
              <section
                key={group.year}
                aria-labelledby={`year-${group.year}`}
                className="border-t border-gray-200 py-6 first:border-t-0 first:pt-0 dark:border-gray-800 sm:flex sm:gap-x-6"
              >
                <h2
                  id={`year-${group.year}`}
                  className="pb-3 text-base font-medium tabular-nums text-gray-500 dark:text-gray-400 sm:w-12 sm:shrink-0 sm:pb-0 sm:pt-0.5"
                >
                  {group.year}
                </h2>
                <ul className="min-w-0 flex-1 space-y-6">
                  {group.posts.map((post) => {
                    const { path, date, title, summary, tags, icon } = post
                    return (
                      <li key={path}>
                        <article>
                          <h3 className="text-xl font-bold leading-7 tracking-tight">
                            <Link
                              href={`/${path}`}
                              className="text-gray-900 hover:text-primary-500 dark:text-gray-100 dark:hover:text-primary-400"
                            >
                              {icon ? <ReactIconInline i={icon} /> : ''}
                              {title}
                            </Link>
                          </h3>
                          <div className="mt-1 flex flex-wrap items-baseline">
                            <time
                              dateTime={date}
                              className="mr-3 text-sm text-gray-500 dark:text-gray-400"
                            >
                              {dayOfYear(date)}
                            </time>
                            {tags?.map((tag) => <Tag key={tag} text={tag} />)}
                          </div>
                          {summary ? (
                            <p className="mt-2 line-clamp-2 text-gray-500 dark:text-gray-400">
                              {summary}
                            </p>
                          ) : null}
                        </article>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
