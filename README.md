# seanbmcgregor.com

The source of [seanbmcgregor.com](https://seanbmcgregor.com): a blog and a CV, built as a
static site with Next.js and published on GitHub Pages.

## Run it locally

Use Node 20. The build fails on Node 22 and later, because the content library
(contentlayer2 0.4.6) generates import syntax those versions reject.

```sh
yarn              # install; Yarn 4 comes with the repository
yarn dev          # serve the site at http://localhost:3000, drafts included
yarn build        # write the finished site to out/
yarn check        # check out/ after a build
yarn check:links  # check the links to other sites
yarn lint         # lint the code (yarn lint:fix applies the fixes)
```

## Where things are

| To change        | Edit                                                        |
| ---------------- | ----------------------------------------------------------- |
| A blog post      | `data/blog/<name>.mdx`                                      |
| A CV entry       | `data/cv/<Section>/<name>.mdx`                              |
| The profile text | `data/authors/default.mdx`                                  |
| The contact page | `data/pages/contact.mdx`                                    |
| The top menu     | `data/headerNavLinks.ts`                                    |
| Site settings    | `data/siteMetadata.js`                                      |
| Images           | `public/static/images/`                                     |
| Papers and PDFs  | `public/static/papers/`                                     |
| The share card   | `scripts/social-card.html`, which explains how to render it |

### Blog posts

A post is an MDX file whose name becomes its address: `data/blog/flaws.mdx` is served at
`/blog/flaws`. It starts with:

```yaml
---
title: Safety Data Communities and Types
date: 2025-3-25 10:00
tags: ['Machine Learning', 'Safety']
summary: One or two sentences, shown in the blog index and in link previews.
icon: FaBugSlash # optional: an icon name from react-icons, shown beside the title
draft: true # optional: the post is left out of the published site
---
```

Refer to an image by its address under `public`, for example
`/static/images/blog/content/photo.jpg`. The build makes a smaller copy for the page to
display and links the image to the original. The first large image in a post also becomes
the picture shown when the post is shared; `images: ['/static/images/…']` picks another.

### CV entries

Each file under `data/cv/` is one row of the CV on the About page. The folder is the
section: `Papers`, `Chapters`, `Posters`, `Presentations`, `Podcasts` or `Service`.

```yaml
---
title: 'Visualizing High-Dimensional MDPs with Model-Free Monte Carlo'
year: '2017'
authors: McGregor, S., Houtman, R., Montgomery, C., Metoyer, R., & Dietterich, T. G.
venue: The Multi-disciplinary Conference on Reinforcement Learning and Decision Making (RLDM)
citation: 'McGregor, S., Houtman, R., Montgomery, C., Metoyer, R., & Dietterich, T. G. (2017). …'
bibtex: '@inproceedings{…}' # adds a Copy BibTeX button
paper: /static/papers/RLDM.pdf # also: slides, video, podcast, poster, demo
hide_tags: cv-tag-peer-reviewed cv-tag-safety # what the filters match
highlight: true # adds the star
---
```

The text below the front matter is the description in the entry's panel. The filters on
the page match these tags, each written with a `cv-tag-` prefix: `safety`, `ethics`,
`application`, `compsust`, `ml`, `dl`, `rl`, `visualization`, `privacy`, `competition`,
`peer-reviewed`, `invited`, `conference`, `workshop`, `journal` and `arxiv`.

## Publishing

Pushing to the `test-gh-pages-static` branch publishes the site: the workflow in
`.github/workflows/deploy.yml` installs, builds, runs `yarn check` and deploys `out/` to
GitHub Pages. The `main` branch still holds the template the site started from.

Three checks guard the site:

- **`yarn check`** runs in every deploy and stops it if a page is over 1 MB, a displayed
  image is over 2 MB, a link inside the site is broken, the sitemap or feed is wrong, or a
  draft has a page.
- **The Check workflow** builds and checks pull requests and other branches without
  publishing them.
- **The external link check** (`yarn check:links`) runs when content changes. A dead link
  fails that run only, never a deploy. Its weekly schedule starts once the workflow file is
  on the repository's default branch, because GitHub runs schedules only from there.

## Credit

The site began as [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog)
by Timothy Lin, used under the MIT license in `LICENSE`.
