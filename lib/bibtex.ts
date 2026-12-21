// Fields a reference manager adds for its own use, such as the path of a PDF on its owner's disk.
const PRIVATE_FIELDS = new Set(['file', 'mendeley-groups'])

/**
 * Lay out a BibTeX record written on one line with one field per line, without the fields
 * that only meant something to the reference manager that exported it. A record that
 * cannot be read is returned as it is.
 */
export function formatBibtex(record: string): string {
  const text = record.trim()
  const head = text.match(/^@(\w+)\s*\{\s*([^,\s]+)\s*,/)
  if (!head || !text.endsWith('}')) {
    return text
  }

  // Split the fields at the commas that are not inside braces or quotes.
  const fields: string[] = []
  let depth = 0
  let quoted = false
  let field = ''
  for (const char of text.slice(head[0].length, -1)) {
    if (char === '{') {
      depth += 1
    } else if (char === '}') {
      depth -= 1
    } else if (char === '"' && depth === 0) {
      quoted = !quoted
    }
    if (char === ',' && depth === 0 && !quoted) {
      fields.push(field)
      field = ''
    } else {
      field += char
    }
  }
  fields.push(field)
  if (depth !== 0 || quoted) {
    return text
  }

  const lines: string[] = []
  for (const each of fields) {
    if (!each.trim()) {
      continue
    }
    const parts = each.trim().match(/^([\w-]+)\s*=\s*([\s\S]+)$/)
    if (!parts) {
      return text
    }
    if (!PRIVATE_FIELDS.has(parts[1].toLowerCase())) {
      lines.push(`  ${parts[1]} = ${parts[2].trim()}`)
    }
  }
  return `@${head[1]}{${head[2]},\n${lines.join(',\n')}\n}`
}
