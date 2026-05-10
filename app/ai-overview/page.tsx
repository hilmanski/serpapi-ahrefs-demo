import { fetchAIOverview, type Reference, type TextBlock } from './actions'
import AISearchForm from './search-form'
import TextBlocks from './text-blocks'
import { MultiHighlighted } from './highlight'

function normalizeUrl(raw: string): string {
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
}

function urlMatches(refLink: string, target: string): boolean {
  const normalizedTarget = normalizeUrl(target)
  try {
    const refHost = new URL(refLink).hostname.replace(/^www\./, '')
    const targetHost = new URL(normalizedTarget).hostname.replace(/^www\./, '')
    return refHost === targetHost || refLink.includes(target)
  } catch {
    return refLink.includes(target)
  }
}

function termInContent(blocks: TextBlock[], refs: Reference[], term: string): boolean {
  const t = term.toLowerCase()
  const searchBlocks = (blocks: TextBlock[]): boolean =>
    blocks.some((bl: any) => {
      if (bl.snippet?.toLowerCase().includes(t)) return true
      if (bl.title?.toLowerCase().includes(t)) return true
      if (bl.list?.some((item: any) => item.snippet?.toLowerCase().includes(t) || item.title?.toLowerCase().includes(t))) return true
      if (bl.text_blocks) return searchBlocks(bl.text_blocks)
      if (bl.product_labels?.some((l: string) => l.toLowerCase().includes(t))) return true
      return false
    })
  return (
    searchBlocks(blocks) ||
    refs.some((r) => r.title?.toLowerCase().includes(t) || r.source?.toLowerCase().includes(t) || r.snippet?.toLowerCase().includes(t))
  )
}

function VerdictRow({ term, blocks, refs }: { term: string; blocks: TextBlock[]; refs: Reference[] }) {
  const foundInText = termInContent(blocks, refs, term)
  const foundInSources = refs.some((r) => urlMatches(r.link, term))
  const found = foundInText || foundInSources

  return (
    <div className={`flex items-center gap-3 rounded-lg border px-4 py-2.5 ${
      found
        ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30'
        : 'border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900'
    }`}>
      <span className={`font-semibold ${found ? 'text-green-700 dark:text-green-300' : 'text-zinc-400 dark:text-zinc-500'}`}>
        {found ? '✓' : '✗'}
      </span>
      <span className={`text-sm font-medium truncate ${found ? 'text-green-800 dark:text-green-200' : 'text-zinc-500 dark:text-zinc-400'}`}>
        {term}
      </span>
      {found && (
        <span className="ml-auto shrink-0 text-xs text-green-600 dark:text-green-400">
          {foundInText && foundInSources ? 'text & sources' : foundInText ? 'in text' : 'in sources'}
        </span>
      )}
    </div>
  )
}

export default async function AIOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; competitors?: string }>
}) {
  const { q, competitors: competitorInput } = await searchParams

  const terms = (competitorInput ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const result = q?.trim() ? await fetchAIOverview(q.trim()) : null
  const blocks = result?.ai_overview?.text_blocks ?? []
  const refs = result?.ai_overview?.references ?? []

  const highlightTerms = terms.filter((t) => termInContent(blocks, refs, t))

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-900/40 dark:text-violet-300 mb-4">
            ✦ AI Overview
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            AIO API Demo
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Powered by{' '}
            <a href="https://serpapi.com?utm_source=ahrefs_evolve" target="_blank" rel="noopener noreferrer"
              className="font-medium text-violet-600 hover:underline dark:text-violet-400">
              SerpApi
            </a>
          </p>
        </header>

        <AISearchForm defaultQuery={q} defaultCompetitors={competitorInput} />

        {!result && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Ask a question to see Google&apos;s AI-generated overview.
          </p>
        )}

        {result?.error && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
            {result.error}
          </div>
        )}

        {result && !result.error && !result.found && (
          <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 px-6 py-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-2xl mb-2">🤷</p>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">No AI Overview for this query</p>
            <p className="mt-1 text-xs text-zinc-400">AI Overview doesn&apos;t appear for all searches. Try a different question.</p>
          </div>
        )}

        {result?.found && result.ai_overview && (
          <div className="mt-8 space-y-6">

            {terms.length > 0 && (
              <div className="space-y-2">
                {terms.map((term, i) => (
                  <VerdictRow key={i} term={term} blocks={blocks} refs={refs} />
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-6 dark:border-violet-900 dark:bg-violet-950/20">
              <div className="flex items-start gap-3">
                {result.ai_overview.thumbnail && (
                  <img src={result.ai_overview.thumbnail} alt=""
                    className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                )}
                <div className="flex-1 min-w-0">
                  <TextBlocks blocks={blocks} refs={refs} brands={highlightTerms} />
                </div>
              </div>
            </div>

            {refs.length > 0 && (
              <div>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  Sources
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {refs.map((ref, i) => {
                    const matchedTerm = terms.find((t) => urlMatches(ref.link, t))
                    return (
                      <a key={i} href={ref.link} target="_blank" rel="noopener noreferrer"
                        className={`group flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                          matchedTerm
                            ? 'border-green-300 bg-green-50/60 dark:border-green-700 dark:bg-green-950/30'
                            : 'border-zinc-200 hover:border-violet-300 hover:bg-violet-50/50 dark:border-zinc-800 dark:hover:border-violet-800 dark:hover:bg-violet-950/20'
                        }`}
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                          matchedTerm
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                            : 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300'
                        }`}>
                          {ref.index}
                        </span>
                        <div className="min-w-0">
                          <p className={`text-xs font-medium line-clamp-2 ${
                            matchedTerm
                              ? 'text-green-800 dark:text-green-200'
                              : 'text-zinc-900 group-hover:text-violet-700 dark:text-zinc-100 dark:group-hover:text-violet-400'
                          }`}>
                            <MultiHighlighted text={ref.title ?? ''} terms={highlightTerms} />
                          </p>
                          <p className="mt-0.5 text-[10px] text-zinc-400 truncate">{ref.link}</p>
                          {matchedTerm && (
                            <span className="mt-1 inline-block text-[10px] font-semibold text-green-600 dark:text-green-400">
                              ✓ {matchedTerm}
                            </span>
                          )}
                        </div>
                      </a>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
