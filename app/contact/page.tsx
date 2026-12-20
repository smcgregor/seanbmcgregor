import { Pages, allPages } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import { notFound } from 'next/navigation'
import { components } from '@/components/MDXComponents'
import { genPageMetadata } from 'app/seo'

const page = allPages.find((p) => p.slug === 'contact') as Pages | undefined

export const metadata = genPageMetadata({
  title: page?.title || 'Contact',
  description: page?.summary,
})

export default function Page() {
  if (!page) {
    return notFound()
  }

  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pb-8 pt-6 md:space-y-5">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
          {page.title}
        </h1>
        {page.summary && (
          <p className="text-lg leading-7 text-gray-500 dark:text-gray-400">{page.summary}</p>
        )}
      </div>
      <div className="prose max-w-none pb-8 pt-8 dark:prose-invert">
        <MDXLayoutRenderer code={page.body.code} components={components} />
      </div>
    </div>
  )
}
