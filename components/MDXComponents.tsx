import TOCInline from 'pliny/ui/TOCInline'
import Pre from 'pliny/ui/Pre'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import CustomLink from './Link'
import TableWrapper from './TableWrapper'
import ContactEmail from './ContactEmail'
import CollapsibleSection from './CollapsibleSection'
import { mdxIcons } from './Icons'
import PostImage from './PostImage'

export const components: MDXComponents = {
  ...mdxIcons,
  Image,
  PostImage,
  ContactEmail,
  CollapsibleSection,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
}
