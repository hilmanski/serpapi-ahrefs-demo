export function Highlighted({ text, term }: { text: string; term: string }) {
  if (!term || !text) return <>{text}</>
  const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="rounded bg-yellow-200 px-0.5 text-yellow-900 dark:bg-yellow-400/30 dark:text-yellow-200">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  )
}

export function MultiHighlighted({ text, terms }: { text: string; terms: string[] }) {
  const active = terms.filter(Boolean)
  if (!active.length || !text) return <>{text}</>

  // Build a single regex alternating all terms
  const escaped = active.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="rounded bg-yellow-200 px-0.5 text-yellow-900 dark:bg-yellow-400/30 dark:text-yellow-200">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  )
}
