import { MetadataRoute } from 'next'
import { slug } from 'github-slugger'
import { allBlogs } from 'contentlayer/generated'
import siteMetadata from '@/data/siteMetadata'
import tagData from 'app/tag-data.json'

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = siteMetadata.siteUrl
  const posts = allBlogs.filter((post) => !post.draft)

  // The date of the most recent change among some posts.
  const lastChange = (list: typeof posts) =>
    list
      .map((post) => post.lastmod || post.date)
      .sort()
      .pop()

  const blogRoutes = posts.map((post) => ({
    url: `${siteUrl}/${post.path}`,
    lastModified: post.lastmod || post.date,
  }))

  // Pages that list posts change when a post does.
  const listRoutes = ['', 'blog', 'tags'].map((route) => ({
    url: `${siteUrl}/${route}`,
    lastModified: lastChange(posts),
  }))

  const tagRoutes = Object.keys(tagData).map((tag) => ({
    url: `${siteUrl}/tags/${tag}`,
    lastModified: lastChange(posts.filter((post) => post.tags?.some((t) => slug(t) === tag))),
  }))

  // Nothing records when these pages last changed, so no date is given.
  const otherRoutes = ['about', 'contact'].map((route) => ({ url: `${siteUrl}/${route}` }))

  return [...listRoutes, ...otherRoutes, ...blogRoutes, ...tagRoutes]
}
