import { runBulkAIMode } from './actions'
import BulkAIModeForm from './search-form'
import ResultCard from './result-card'

export default async function BulkAIModePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; competitors?: string; count?: string }>
}) {
  const { q, competitors = '', count: countParam } = await searchParams
  const count = Math.min(Math.max(parseInt(countParam ?? '5', 10) || 5, 1), 10)

  const runs = q?.trim() ? await runBulkAIMode(q.trim(), competitors, count) : null

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 mb-4">
            ✦ AI Mode ×N
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Bulk AI Mode
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Parallel AI Mode searches powered by{' '}
            <a href="https://serpapi.com?utm_source=ahrefs_evolve" target="_blank" rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              SerpApi
            </a>
          </p>
        </header>

        <BulkAIModeForm defaultQuery={q} defaultCompetitors={competitors} defaultCount={count} />

        {!runs && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Run parallel AI Mode searches and compare results.
          </p>
        )}

        {runs && (
          <div className="mt-8 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3 dark:bg-zinc-900">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-zinc-50">{runs.length}</span> parallel runs
                {competitors && (
                  <span className="ml-2 text-zinc-400">· tracking: {competitors}</span>
                )}
              </span>
            </div>

            {runs.map((run) => (
              <ResultCard key={run.index} run={run} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
