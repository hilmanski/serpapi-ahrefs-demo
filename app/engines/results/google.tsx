import type { GoogleResponse } from '../actions'

export default function GoogleResults({ data }: { data: GoogleResponse }) {
  const results = data.results.slice(0, 5)
  if (results.length === 0) return <p className="text-sm text-zinc-400">No results.</p>

  return (
    <ol className="space-y-3">
      {results.map((r, i) => (
        <li key={i} className="group">
          <div className="flex items-center gap-1.5 mb-0.5">
            {r.favicon && <img src={r.favicon} alt="" width={12} height={12} className="h-3 w-3 rounded-sm" />}
            <span className="text-xs text-zinc-400 truncate">{r.displayed_link ?? r.link}</span>
          </div>
          <a
            href={r.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-blue-700 group-hover:underline dark:text-blue-400 line-clamp-1"
          >
            {r.title}
          </a>
          {r.snippet && (
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400 line-clamp-2">{r.snippet}</p>
          )}
        </li>
      ))}
    </ol>
  )
}
