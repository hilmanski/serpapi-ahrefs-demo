import { googleSearch, type SearchResponse } from './actions'
import SearchForm from './search-form'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  let sr: SearchResponse | null = null

  if (q?.trim()) {
    const formData = new FormData()
    formData.set('query', q)
    sr = await googleSearch(formData)
  }

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Google Search Demo
          </h1>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            Powered by{' '}
            <a
              href="https://serpapi.com?utm_source=ahrefs_evolve"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              SerpApi
            </a>
          </p>
        </header>

        <SearchForm defaultQuery={q} />

        {sr?.error && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
            {sr.error}
          </div>
        )}

        {sr && !sr.error && (
          <div className="mt-8 space-y-10">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Results for{' '}
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                &ldquo;{sr.query}&rdquo;
              </span>
            </p>

            {/* Inline Videos */}
            {sr.inline_videos.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Videos
                </h2>
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {sr.inline_videos.map((video, i) => (
                    <a
                      key={i}
                      href={video.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex-shrink-0 w-48"
                    >
                      {video.thumbnail && (
                        <div className="relative mb-2 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="h-28 w-48 object-cover"
                          />
                          {video.duration && (
                            <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-0.5 text-xs text-white">
                              {video.duration}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="text-sm font-medium leading-snug text-zinc-900 group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400 line-clamp-2">
                        {video.title}
                      </p>
                      {video.date && (
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{video.date}</p>
                      )}
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* People Also Ask */}
            {sr.related_questions.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  People also ask
                </h2>
                <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                  {sr.related_questions.map((rq, i) => (
                    <details key={i} className="group px-4 py-3">
                      <summary className="cursor-pointer list-none text-sm font-medium text-zinc-900 dark:text-zinc-100 flex items-center justify-between gap-2">
                        {rq.question}
                        <span className="shrink-0 text-zinc-400 transition-transform group-open:rotate-180">▾</span>
                      </summary>
                      {(rq.snippet || rq.title) && (
                        <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                          {rq.snippet && <p>{rq.snippet}</p>}
                          {rq.link && (
                            <a
                              href={rq.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-block text-xs text-blue-600 hover:underline dark:text-blue-400"
                            >
                              {rq.displayed_link ?? rq.title ?? rq.link}
                            </a>
                          )}
                        </div>
                      )}
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Organic Results */}
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Web results
              </h2>
              {sr.results.length === 0 ? (
                <p className="text-zinc-500 dark:text-zinc-400">No results found.</p>
              ) : (
                <ol className="space-y-6">
                  {sr.results.map((result, i) => (
                    <li key={i} className="group">
                      <div className="flex items-center gap-2 mb-1">
                        {result.favicon && (
                          <img
                            src={result.favicon}
                            alt=""
                            width={16}
                            height={16}
                            className="h-4 w-4 rounded-sm"
                          />
                        )}
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          {result.displayed_link ?? result.link}
                        </span>
                      </div>
                      <a
                        href={result.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lg font-medium text-blue-700 group-hover:underline dark:text-blue-400"
                      >
                        {result.title}
                      </a>
                      {result.snippet && (
                        <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {result.snippet}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
