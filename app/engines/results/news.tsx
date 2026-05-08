import type { NewsResponse } from '../actions'

export default function NewsResults({ data }: { data: NewsResponse }) {
  const articles = data.articles.slice(0, 5)
  if (articles.length === 0) return <p className="text-sm text-zinc-400">No articles.</p>

  return (
    <ol className="space-y-3">
      {articles.map((a, i) => (
        <li key={i}>
          <a
            href={a.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3"
          >
            {a.thumbnail && (
              <img src={a.thumbnail} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-900 group-hover:text-blue-700 dark:text-zinc-100 dark:group-hover:text-blue-400 line-clamp-2">
                {a.title}
              </p>
              <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                {a.source && <span>{a.source}</span>}
                {a.source && a.date && <span>·</span>}
                {a.date && <span>{a.date}</span>}
              </div>
            </div>
          </a>
        </li>
      ))}
    </ol>
  )
}
