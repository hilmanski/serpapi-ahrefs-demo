import { fetchBrandVisibility, type BrandVisibilityResult } from './actions'
import BrandVisibilityForm from './search-form'

function ScoreRing({ score, max }: { score: number; max: number }) {
  const pct = Math.round((score / max) * 100)
  const color = pct >= 70 ? 'text-green-600' : pct >= 40 ? 'text-amber-500' : 'text-red-500'
  const ringColor = pct >= 70 ? 'stroke-green-500' : pct >= 40 ? 'stroke-amber-400' : 'stroke-red-400'
  const r = 40
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-zinc-100 dark:text-zinc-800" />
          <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`} className={ringColor} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${color}`}>{score}</span>
          <span className="text-xs text-zinc-400">/ {max}</span>
        </div>
      </div>
      <p className={`text-sm font-semibold ${color}`}>
        {pct >= 70 ? 'Strong presence' : pct >= 40 ? 'Partial presence' : pct > 0 ? 'Weak presence' : 'Not found'}
      </p>
    </div>
  )
}

function SurfaceCard({
  title,
  badge,
  presence,
}: {
  title: string
  badge: string
  presence: { checked: boolean; hasFeature: boolean; inText: boolean; inSources: boolean; error?: string }
}) {
  if (!presence.checked) return null

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">{title}</span>
        <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-500 dark:bg-zinc-700 dark:text-zinc-400">
          {badge}
        </span>
      </div>

      {presence.error ? (
        <p className="text-xs text-red-500">{presence.error}</p>
      ) : !presence.hasFeature ? (
        <p className="text-xs text-zinc-400">No {title} for this query</p>
      ) : (
        <div className="space-y-2">
          <StatusRow label="Mentioned in answer" active={presence.inText} />
          <StatusRow label="Appears in sources" active={presence.inSources} />
        </div>
      )}
    </div>
  )
}

function StatusRow({ label, active }: { label: string; active: boolean }) {
  return (
    <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
      active
        ? 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-300'
        : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500'
    }`}>
      <span className="text-base">{active ? '✓' : '✗'}</span>
      {label}
    </div>
  )
}

function InspectLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
    >
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
      {label}
    </a>
  )
}

function ResultCard({ result }: { result: BrandVisibilityResult }) {
  return (
    <div className="mt-8 space-y-6">
      {(result.organic.inspectUrl || result.aiModeInspectUrl) && (
        <div className="flex flex-wrap justify-end gap-3">
          {result.organic.inspectUrl && (
            <InspectLink href={result.organic.inspectUrl} label="Inspect Google Search" />
          )}
          {result.aiModeInspectUrl && (
            <InspectLink href={result.aiModeInspectUrl} label="Inspect AI Mode" />
          )}
        </div>
      )}

      {/* Score + organic side by side */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <ScoreRing score={result.score} max={result.maxScore} />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">Organic Search</span>
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
              SERP
            </span>
          </div>
          <div className="space-y-2">
            {result.organic.ranking ? (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 dark:bg-green-950/30">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700 dark:bg-green-900/50 dark:text-green-300">
                  #{result.organic.position}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-green-800 dark:text-green-200">
                    {result.organic.title}
                  </p>
                  <p className="truncate text-[10px] text-green-600 dark:text-green-400">
                    {result.organic.link}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
                <span className="text-base text-zinc-400">✗</span>
                <span className="text-sm text-zinc-400">Domain not ranking</span>
              </div>
            )}
            <StatusRow label="Mentioned in snippets" active={result.organic.mentionedInSnippet} />
            <StatusRow label="In ads" active={result.organic.inAds} />
            <StatusRow label="In People Also Ask" active={result.organic.inRelatedQuestions} />
            <StatusRow label="In inline videos" active={result.organic.inInlineVideos} />
          </div>
        </div>
      </div>

      {/* AI surfaces */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SurfaceCard title="AI Overview" badge="AIO" presence={result.aiOverview} />
        <SurfaceCard title="AI Mode" badge="AI" presence={result.aiMode} />
      </div>

      {/* Score breakdown */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
          Score breakdown
        </p>
        <div className="space-y-1.5 text-sm">
          <BreakdownRow label="Domain ranking in organic" points={35} earned={result.organic.ranking ? 35 : 0} />
          <BreakdownRow label="Mentioned in organic snippets" points={5} earned={result.organic.mentionedInSnippet ? 5 : 0} />
          <BreakdownRow label="In ads" points={5} earned={result.organic.inAds ? 5 : 0} />
          <BreakdownRow label="In People Also Ask" points={5} earned={result.organic.inRelatedQuestions ? 5 : 0} />
          <BreakdownRow label="In inline videos" points={5} earned={result.organic.inInlineVideos ? 5 : 0} />
          <BreakdownRow label="AI Overview — in answer" points={20} earned={result.aiOverview.inText ? 20 : 0} />
          <BreakdownRow label="AI Overview — in sources" points={5} earned={result.aiOverview.inSources ? 5 : 0} />
          <BreakdownRow label="AI Mode — in answer" points={15} earned={result.aiMode.inText ? 15 : 0} />
          <BreakdownRow label="AI Mode — in sources" points={5} earned={result.aiMode.inSources ? 5 : 0} />
        </div>
      </div>

    </div>
  )
}

function BreakdownRow({ label, points, earned }: { label: string; points: number; earned: number }) {
  const active = earned > 0
  return (
    <div className={`flex items-center justify-between rounded-lg px-3 py-1.5 ${
      active ? 'bg-green-50 dark:bg-green-950/20' : 'bg-zinc-100 dark:bg-zinc-800'
    }`}>
      <span className={active ? 'text-green-700 dark:text-green-300' : 'text-zinc-400'}>{label}</span>
      <span className={`font-semibold tabular-nums ${active ? 'text-green-700 dark:text-green-300' : 'text-zinc-300 dark:text-zinc-600'}`}>
        {earned}/{points}
      </span>
    </div>
  )
}

export default async function BrandVisibilityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; brand?: string }>
}) {
  const { q, brand } = await searchParams
  const result = q?.trim() && brand?.trim()
    ? await fetchBrandVisibility(q.trim(), brand.trim())
    : null

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 mb-4">
            ✦ Brand Visibility
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Brand Visibility Score
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            See where your brand ranks across organic, AI Overview, and AI Mode — powered by{' '}
            <a href="https://serpapi.com?utm_source=ahrefs_evolve" target="_blank" rel="noopener noreferrer"
              className="font-medium text-emerald-600 hover:underline dark:text-emerald-400">
              SerpApi
            </a>
          </p>
        </header>

        <BrandVisibilityForm defaultQuery={q} defaultBrand={brand} />

        {!result && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Enter a query and your brand to see your visibility score across Google surfaces.
          </p>
        )}

        {result && <ResultCard result={result} />}
      </div>
    </div>
  )
}
