// Checks the links to other sites in the content under data/ and fails when one is dead.
//
// A link counts as dead when its server answers 404 or 410, or when its domain no longer
// exists. Anything else that is not a success (a site that refuses automated requests, a
// timeout, a server error) is reported as unchecked and does not fail the run, because it
// usually works in a browser.
//
// Run it with `yarn check:links`. It needs no build.

import { appendFileSync, readFileSync, readdirSync } from 'fs'
import path from 'path'

const CONTENT_DIR = 'data'

// Links that are known to be dead and are left in the content on purpose. A link is skipped
// when it starts with one of these.
const IGNORED = [
  // The poster session's page was taken down, and its archived copy is an empty shell.
  'https://airtable.com/appW1UxkLiSSRxKHT/shr3lzDA9BqsoUmcs',
]

const TIMEOUT_MS = 25_000
const HOSTS_AT_ONCE = 6
// Requests to one site are made one at a time, this far apart. The Internet Archive turns
// away anything faster than a few requests a minute.
const PAUSE_MS = 500
const SLOW_HOSTS = { 'web.archive.org': 5000 }

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? filesUnder(full) : [full]
  })
}

// Markdown often ends a link with punctuation or a bracket that is not part of it.
function trimLink(link) {
  let url = link
  for (;;) {
    const last = url.at(-1)
    const open = { ')': '(', ']': '[', '}': '{' }[last]
    const unbalanced = open && url.split(last).length > url.split(open).length
    if (unbalanced || '.,;:!?*_\\'.includes(last)) {
      url = url.slice(0, -1)
    } else {
      return url
    }
  }
}

// Every link to another site, with the files it appears in.
function contentLinks() {
  const links = new Map()
  for (const file of filesUnder(CONTENT_DIR).sort()) {
    if (!/\.(mdx?|js|ts)$/.test(file)) continue
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      // A BibTeX record is shown as text, and the addresses in it are not links.
      if (line.startsWith('bibtex:')) continue
      for (const [match] of line.matchAll(/https?:\/\/[^\s"'<>`]+/g)) {
        const url = trimLink(match)
        links.set(url, new Set([...(links.get(url) ?? []), file]))
      }
    }
  }
  return links
}

async function request(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) link-check',
      accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
    },
  })
  await response.body?.cancel()
  return response.status
}

// 'ok', 'dead' or 'unchecked', with the reason for the last two.
async function check(url, pause) {
  let result
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const status = await request(url)
      if (status >= 200 && status < 300) {
        return { state: 'ok' }
      }
      if (status === 404 || status === 410) {
        return { state: 'dead', reason: `answers ${status}` }
      }
      result = { state: 'unchecked', reason: `answers ${status}` }
    } catch (error) {
      const code = error.cause?.code ?? error.name
      result =
        code === 'ENOTFOUND'
          ? { state: 'dead', reason: 'its domain does not exist' }
          : { state: 'unchecked', reason: String(code) }
    }
    // Anything short of a clear answer gets a second try.
    if (attempt === 1) await sleep(Math.max(3000, pause * 2))
  }
  return result
}

async function main() {
  const links = contentLinks()
  const urls = [...links.keys()].filter((url) => !IGNORED.some((skip) => url.startsWith(skip)))

  const byHost = new Map()
  for (const url of urls) {
    const host = new URL(url).host
    byHost.set(host, [...(byHost.get(host) ?? []), url])
  }

  const results = new Map()
  const queue = [...byHost.values()]
  const worker = async () => {
    for (let group = queue.shift(); group; group = queue.shift()) {
      const pause = SLOW_HOSTS[new URL(group[0]).host] ?? PAUSE_MS
      for (const url of group) {
        results.set(url, await check(url, pause))
        await sleep(pause)
      }
    }
  }
  await Promise.all(Array.from({ length: HOSTS_AT_ONCE }, worker))

  const listed = (state) =>
    urls
      .filter((url) => results.get(url).state === state)
      .map((url) => `- ${url}\n  ${results.get(url).reason}, in ${[...links.get(url)].join(', ')}`)
  const dead = listed('dead')
  const unchecked = listed('unchecked')

  const report = [
    `## External links: ${urls.length} checked, ${dead.length} dead, ${unchecked.length} unchecked`,
    dead.length > 0 ? `### Dead\n\n${dead.join('\n')}` : '',
    unchecked.length > 0
      ? `### Unchecked\n\nThese did not answer an automated request. Most work in a browser.\n\n${unchecked.join('\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n')

  console.log(report)
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n')
  }
  process.exit(dead.length > 0 ? 1 : 0)
}

await main()
