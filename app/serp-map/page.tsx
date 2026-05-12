import { fetchSerpMap } from './actions'
import SerpMapForm from './search-form'
import SerpCanvas from './serp-canvas'

export default async function SerpMapPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; domain?: string }>
}) {
  const { q, domain } = await searchParams
  const response = q?.trim() ? await fetchSerpMap(q.trim()) : null

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 mb-4">
            ✦ Pixel Position
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            SERP Real Estate Map
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            See where every element lands on the page — powered by{' '}
            <a href="https://serpapi.com?utm_source=ahrefs_evolve" target="_blank" rel="noopener noreferrer"
              className="font-medium text-emerald-600 hover:underline dark:text-emerald-400">
              SerpApi
            </a>
          </p>
        </header>

        <SerpMapForm defaultQuery={q} defaultDomain={domain} />

        {!response && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Enter a query to visualize the SERP layout and pixel positions.
          </p>
        )}

        {response?.error && (
          <div className="mt-8 space-y-3">
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
              {response.error}
            </div>
            {response.debug && (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-900 space-y-2">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">Debug info</p>
                <p><span className="text-zinc-400">Step:</span> <span className="text-zinc-700 dark:text-zinc-300">{response.debug.step}</span></p>
                {response.debug.status && <p><span className="text-zinc-400">Status:</span> <span className="text-zinc-700 dark:text-zinc-300">{response.debug.status}</span></p>}
                {response.debug.url && (
                  <p className="break-all">
                    <span className="text-zinc-400">URL:</span>{' '}
                    <span className="font-mono text-zinc-700 dark:text-zinc-300">{response.debug.url}</span>
                  </p>
                )}
                {response.debug.body && (
                  <details>
                    <summary className="cursor-pointer text-zinc-400 hover:text-zinc-600">Response body</summary>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded bg-zinc-100 p-3 font-mono text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {response.debug.body}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </div>
        )}

        {response?.data && (
          <div className="mt-8">
            <SerpCanvas key={response.data.query} data={response.data} domain={domain} />
          </div>
        )}
      </div>
    </div>
  )
}
