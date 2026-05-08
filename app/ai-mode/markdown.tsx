import React from 'react'

function highlightTerms(text: string, terms: string[]): React.ReactNode {
  const active = terms.filter(Boolean)
  if (!active.length) return text
  const escaped = active.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="rounded bg-yellow-200 px-0.5 text-yellow-900 dark:bg-yellow-400/30 dark:text-yellow-200">
        {part}
      </mark>
    ) : part
  )
}

function renderInline(text: string, terms: string[]): React.ReactNode {
  // Split on bold (**text**), inline code (`text`), and links ([text](url))
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{highlightTerms(part.slice(2, -2), terms)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="rounded bg-zinc-100 px-1 py-0.5 text-xs font-mono text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">{part.slice(1, -1)}</code>
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline dark:text-blue-400">{highlightTerms(link[1], terms)}</a>
    }
    return <React.Fragment key={i}>{highlightTerms(part, terms)}</React.Fragment>
  })
}

function renderBlock(block: string, key: number, terms: string[]): React.ReactNode {
  const lines = block.split('\n').filter(l => l.trim())
  if (!lines.length) return null

  const first = lines[0]

  const heading = first.match(/^(#{1,3})\s+(.+)/)
  if (heading) {
    const level = heading[1].length
    const cls = level === 1
      ? 'text-base font-bold text-zinc-900 dark:text-zinc-50 mt-4 mb-1'
      : level === 2
      ? 'text-sm font-semibold text-zinc-800 dark:text-zinc-100 mt-3 mb-1'
      : 'text-sm font-medium text-zinc-700 dark:text-zinc-200 mt-2 mb-0.5'
    return <p key={key} className={cls}>{renderInline(heading[2], terms)}</p>
  }

  if (first.startsWith('```')) {
    const code = lines.slice(1).join('\n').replace(/```$/, '')
    return (
      <pre key={key} className="my-2 overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100 dark:bg-zinc-800">
        <code>{code}</code>
      </pre>
    )
  }

  if (lines.every(l => /^[-*]\s/.test(l.trimStart()))) {
    return (
      <ul key={key} className="my-1.5 space-y-1 pl-4">
        {lines.map((l, i) => (
          <li key={i} className="flex gap-2 text-sm text-zinc-700 dark:text-zinc-300">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400" />
            <span>{renderInline(l.replace(/^[-*]\s+/, ''), terms)}</span>
          </li>
        ))}
      </ul>
    )
  }

  if (lines.every(l => /^\d+\.\s/.test(l.trimStart()))) {
    return (
      <ol key={key} className="my-1.5 space-y-1 pl-4 list-decimal">
        {lines.map((l, i) => (
          <li key={i} className="text-sm text-zinc-700 dark:text-zinc-300 ml-4">
            {renderInline(l.replace(/^\d+\.\s+/, ''), terms)}
          </li>
        ))}
      </ol>
    )
  }

  if (/^---+$/.test(first)) return <hr key={key} className="my-3 border-zinc-200 dark:border-zinc-700" />

  return (
    <p key={key} className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
      {renderInline(lines.join(' '), terms)}
    </p>
  )
}

export default function Markdown({ content, highlightTerms: terms = [] }: { content: string; highlightTerms?: string[] }) {
  if (!content) return null

  const blocks: string[] = []
  let current = ''
  let inCode = false
  for (const line of content.split('\n')) {
    if (line.startsWith('```')) inCode = !inCode
    if (!inCode && line.trim() === '' && current.trim()) {
      blocks.push(current.trimEnd())
      current = ''
    } else {
      current += (current ? '\n' : '') + line
    }
  }
  if (current.trim()) blocks.push(current.trimEnd())

  return (
    <div className="space-y-2">
      {blocks.map((block, i) => renderBlock(block, i, terms))}
    </div>
  )
}
