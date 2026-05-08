import type { TrendsResponse } from '../actions'

export default function TrendsResults({ data }: { data: TrendsResponse }) {
  const max = Math.max(...data.timeline.map((p) => p.value), 1)
  const top = data.top_queries.slice(0, 5)
  const rising = data.rising_queries.slice(0, 5)

  const first = data.timeline[0]?.date
  const last = data.timeline[data.timeline.length - 1]?.date

  return (
    <div className="space-y-4">
      {data.timeline.length > 0 && (
        <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
          <p className="mb-2 text-xs font-medium text-zinc-400 uppercase tracking-wide">
            Interest over time
          </p>

          <div className="relative flex gap-px h-20">
            {data.timeline.map((point, i) => (
              <div
                key={i}
                className="group flex-1 h-full flex flex-col justify-end cursor-default"
              >
                {/* Tooltip */}
                <div className="pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 z-10 hidden group-hover:flex flex-col items-center"
                  style={{ left: `${(i / data.timeline.length) * 100}%` }}
                >
                  <div className="rounded bg-zinc-900 px-2 py-1 text-center shadow-lg dark:bg-zinc-700 whitespace-nowrap">
                    <p className="text-xs font-semibold text-white">{point.value}</p>
                    <p className="text-[10px] text-zinc-400 leading-tight">{point.date}</p>
                  </div>
                  <div className="h-1.5 w-px bg-zinc-900 dark:bg-zinc-700" />
                </div>

                <div
                  className="w-full rounded-t bg-blue-500 opacity-70 transition-all group-hover:opacity-100 group-hover:bg-blue-600 dark:bg-blue-400 dark:group-hover:bg-blue-300"
                  style={{ height: `${(point.value / max) * 100}%` }}
                />
              </div>
            ))}
          </div>

          {/* Date range labels */}
          <div className="mt-1.5 flex justify-between text-[10px] text-zinc-400">
            <span>{first}</span>
            <span>{last}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {top.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium text-zinc-400 uppercase tracking-wide">Top queries</p>
            <ol className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-700">
              {top.map((q, i) => (
                <li key={i} className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate">{q.query}</span>
                  <span className="shrink-0 text-xs text-zinc-400">{q.value}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {rising.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium text-zinc-400 uppercase tracking-wide">Rising</p>
            <ol className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-700">
              {rising.map((q, i) => (
                <li key={i} className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate">{q.query}</span>
                  <span className="shrink-0 text-xs text-green-600 dark:text-green-400">{q.value}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
