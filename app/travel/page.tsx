import { searchTravel, type TravelResults, type SectionDebug } from './actions'
import TravelForm from './search-form'

function DebugPanel({ debug, claudeOutput }: { debug?: SectionDebug; claudeOutput?: string }) {
  const hasInfo = debug || claudeOutput
  if (!hasInfo) return null
  return (
    <details className="mt-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs dark:border-zinc-800 dark:bg-zinc-900">
      <summary className="cursor-pointer px-3 py-2 font-medium text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
        Debug info
      </summary>
      <div className="space-y-2 px-3 pb-3">
        {claudeOutput && (
          <div>
            <p className="text-zinc-400 mb-1">Claude raw output:</p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-zinc-100 p-2 font-mono text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {claudeOutput}
            </pre>
          </div>
        )}
        {debug?.url && (
          <div>
            <p className="text-zinc-400 mb-1">Request URL:</p>
            <p className="break-all font-mono text-zinc-600 dark:text-zinc-400">{debug.url}</p>
          </div>
        )}
        {debug?.status && <p className="text-zinc-400">Status: <span className="text-zinc-600 dark:text-zinc-300">{debug.status}</span></p>}
        {debug?.body && (
          <div>
            <p className="text-zinc-400 mb-1">Response body:</p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-zinc-100 p-2 font-mono text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {debug.body}
            </pre>
          </div>
        )}
      </div>
    </details>
  )
}

function InspectLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
      Inspect
    </a>
  )
}

function SectionHeader({ title, icon, inspectUrl }: { title: string; icon: string; inspectUrl?: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
        <span>{icon}</span>{title}
      </h2>
      {inspectUrl && <InspectLink href={inspectUrl} />}
    </div>
  )
}

function FlightsSection({ data }: { data: TravelResults['flights'] }) {
  if (!data) return null
  return (
    <div>
      <SectionHeader title="Flights" icon="✈️" inspectUrl={data.inspectUrl} />
      {data.error ? (
        <div>
          <p className="text-sm text-red-500">{data.error}</p>
          <DebugPanel debug={data.debug} />
        </div>
      ) : data.results.length === 0 ? (
        <p className="text-sm text-zinc-400">No flights found.</p>
      ) : (
        <div className="space-y-2">
          {data.results.map((f, i) => (
            <div key={i} className="rounded-xl border border-zinc-100 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              {/* Airline + price row */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{f.airline ?? 'Flight'}</span>
                {f.price && <span className="text-base font-bold text-sky-600 dark:text-sky-400">{f.price}</span>}
              </div>

              {/* Route */}
              <div className="flex items-center gap-2">
                {/* Departure */}
                <div className="text-center w-12 shrink-0">
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{f.departure_time ?? '—'}</p>
                  <p className="text-[11px] font-semibold text-zinc-400">{f.departure}</p>
                </div>

                {/* Line */}
                <div className="flex flex-1 flex-col items-center gap-0.5 min-w-0">
                  <p className="text-[10px] text-zinc-400">{f.duration}</p>
                  <div className="flex w-full items-center gap-1">
                    <div className="h-px flex-1 bg-zinc-300 dark:bg-zinc-700" />
                    <svg className="h-3 w-3 shrink-0 text-sky-400" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0011.5 2a1.5 1.5 0 00-1.5 1.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                    </svg>
                    <div className="h-px flex-1 bg-zinc-300 dark:bg-zinc-700" />
                  </div>
                  <p className="text-[10px] text-zinc-400">
                    {(f.stops ?? 0) === 0 ? 'Nonstop' : `${f.stops} stop${(f.stops ?? 0) > 1 ? 's' : ''}`}
                  </p>
                </div>

                {/* Arrival */}
                <div className="text-center w-12 shrink-0">
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{f.arrival_time ?? '—'}</p>
                  <p className="text-[11px] font-semibold text-zinc-400">{f.arrival}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function HotelsSection({ data }: { data: TravelResults['hotels'] }) {
  if (!data) return null
  return (
    <div>
      <SectionHeader title="Hotels" icon="🏨" inspectUrl={data.inspectUrl} />
      {data.error ? (
        <div>
          <p className="text-sm text-red-500">{data.error}</p>
          <DebugPanel debug={data.debug} />
        </div>
      ) : data.results.length === 0 ? (
        <p className="text-sm text-zinc-400">No hotels found.</p>
      ) : (
        <div className="space-y-2">
          {data.results.map((h, i) => (
            <a key={i} href={h.link ?? '#'} target="_blank" rel="noopener noreferrer"
              className="group flex gap-3 rounded-xl border border-zinc-100 bg-white p-3 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
              {h.thumbnail ? (
                <img src={h.thumbnail} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="h-16 w-16 shrink-0 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-800 group-hover:text-sky-600 dark:text-zinc-100">{h.name}</p>
                {h.price && <p className="text-sm font-semibold text-sky-600 dark:text-sky-400">{h.price}<span className="text-xs font-normal text-zinc-400"> /night</span></p>}
                {h.rating != null && (
                  <p className="text-xs text-zinc-400">★ {h.rating.toFixed(1)}{h.reviews != null && ` · ${h.reviews.toLocaleString()} reviews`}</p>
                )}
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function PlacesSection({ data }: { data: TravelResults['places'] }) {
  if (!data) return null
  return (
    <div>
      <SectionHeader title="Places & Attractions" icon="📍" inspectUrl={data.inspectUrl} />
      {data.error ? (
        <div>
          <p className="text-sm text-red-500">{data.error}</p>
          <DebugPanel debug={data.debug} />
        </div>
      ) : data.results.length === 0 ? (
        <p className="text-sm text-zinc-400">No places found.</p>
      ) : (
        <div className="space-y-2">
          {data.results.map((p, i) => (
            <a key={i} href={p.link ?? '#'} target="_blank" rel="noopener noreferrer"
              className="group flex gap-3 rounded-xl border border-zinc-100 bg-white p-3 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
              {p.thumbnail ? (
                <img src={p.thumbnail} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="h-16 w-16 shrink-0 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-800 group-hover:text-sky-600 dark:text-zinc-100">{p.name}</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0">
                  {p.category && <p className="text-xs text-zinc-400 capitalize">{p.category.toLowerCase().replace('_', ' ')}</p>}
                  {p.location && <p className="text-xs text-zinc-400">{p.location}</p>}
                </div>
                {p.rating != null && (
                  <p className="text-xs text-zinc-400">★ {p.rating.toFixed(1)}{p.reviews != null && ` · ${p.reviews.toLocaleString()}`}</p>
                )}
                {(p.highlightedReview ?? p.description) && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-zinc-500 italic">
                    "{p.highlightedReview ?? p.description}"
                  </p>
                )}
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

export default async function TravelPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; budget?: string }>
}) {
  const { q, budget } = await searchParams
  const budgetNum = budget ? Number(budget) : undefined
  const result = q?.trim() ? await searchTravel(q.trim(), budgetNum) : null

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 mb-4">
            ✦ Travel Research
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            AI Travel Planner
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Describe your trip in plain English — powered by{' '}
            <a href="https://serpapi.com?utm_source=ahrefs_evolve" target="_blank" rel="noopener noreferrer"
              className="font-medium text-sky-600 hover:underline dark:text-sky-400">SerpApi
            </a>
            {' '}+{' '}
            <a href="https://anthropic.com" target="_blank" rel="noopener noreferrer"
              className="font-medium text-sky-600 hover:underline dark:text-sky-400">Claude
            </a>
          </p>
        </header>

        <TravelForm defaultQuery={q} defaultBudget={budget} />

        {!result && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Describe your trip above and we&apos;ll find flights, hotels, and places to visit.
          </p>
        )}

        {result?.parseError && (
          <div className="mt-8 space-y-2">
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
              {result.parseError}
            </div>
            {result.rawClaudeOutput && (
              <DebugPanel claudeOutput={result.rawClaudeOutput} />
            )}
          </div>
        )}

        {result && !result.parseError && (
          <div className="mt-8 space-y-8">
            {/* Parsed summary */}
            <div className="rounded-2xl border border-sky-100 bg-sky-50/50 px-5 py-4 dark:border-sky-900 dark:bg-sky-950/20">
              <p className="text-xs font-semibold uppercase tracking-wide text-sky-500 mb-1">Understood as</p>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{result.parsed.summary}</p>
              {result.parsed.flight && (
                <p className="mt-1 text-xs text-zinc-400">
                  ✈️ {result.parsed.flight.departure_id} → {result.parsed.flight.arrival_id}
                  {' · '}{result.parsed.flight.outbound_date}
                  {result.parsed.flight.return_date && ` → ${result.parsed.flight.return_date}`}
                </p>
              )}
              {result.parsed.hotel && (
                <p className="text-xs text-zinc-400">
                  🏨 {result.parsed.hotel.q} · {result.parsed.hotel.check_in_date} → {result.parsed.hotel.check_out_date}
                </p>
              )}
            </div>

            {result.recommendation && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 dark:border-amber-800 dark:bg-amber-950/20">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-1">
                  AI Recommendation · Budget ${budgetNum?.toLocaleString()}
                </p>
                <p className="text-sm text-zinc-700 dark:text-zinc-300">{result.recommendation}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <FlightsSection data={result.flights} />
              <HotelsSection data={result.hotels} />
              <PlacesSection data={result.places} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
