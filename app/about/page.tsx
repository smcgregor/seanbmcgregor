import { Authors, allAuthors, allCVs } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import AuthorLayout from '@/layouts/AuthorLayout'
import { coreContent } from 'pliny/utils/contentlayer'
import { genPageMetadata } from 'app/seo'
import { mdxIcons } from '@/components/Icons'

export const metadata = genPageMetadata({ title: 'About/CV' })

export default function Page() {
  const author = allAuthors.find((p) => p.slug === 'default') as Authors
  const mainContent = coreContent(author)

  return (
    <>
      <AuthorLayout content={mainContent} cv={allCVs}>
        <MDXLayoutRenderer code={author.body.code} components={mdxIcons} />
      </AuthorLayout>
    </>
  )
}
