'use server'

export interface AIModeReference {
  title: string
  url: string
  snippet?: string
}

export interface CompetitorMatch {
  term: string
  foundInText: boolean
  foundInSources: boolean
}

export interface AIModeTurn {
  query: string
  markdown: string
  references: AIModeReference[]
  related_questions: string[]
  competitors: CompetitorMatch[]
  next_token?: string
  inspectUrl?: string
  error?: string
}

function checkCompetitors(
  terms: string[],
  markdown: string,
  references: AIModeReference[]
): CompetitorMatch[] {
  return terms.map((term) => {
    const t = term.toLowerCase()
    const foundInText = markdown.toLowerCase().includes(t)
    const foundInSources = references.some(
      (r) => r.url?.toLowerCase().includes(t) || r.title?.toLowerCase().includes(t)
    )
    return { term, foundInText, foundInSources }
  })
}

export async function fetchAIMode(
  query: string,
  token?: string,
  competitorInput?: string,
  _run?: number
): Promise<AIModeTurn> {
  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return { query, markdown: '', references: [], related_questions: [], competitors: [], error: 'SERPAPI_KEY is not configured in .env.local' }
  }

  const competitors = (competitorInput ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const params: Record<string, string> = {
    engine: 'google_ai_mode',
    q: query,
    no_cache: 'true',
    continuable: 'true',
    api_key: apiKey,
  }
  if (token) params.subsequent_request_token = token
  if (_run !== undefined) params._run = String(_run)

  const res = await fetch(`https://serpapi.com/search?${new URLSearchParams(params)}`, { cache: 'no-store' })

  if (!res.ok) {
    return { query, markdown: '', references: [], related_questions: [], competitors: [], error: `SerpApi error: ${res.status} ${res.statusText}` }
  }

  const data = await res.json()

  if (data.error) {
    return { query, markdown: '', references: [], related_questions: [], competitors: [], error: data.error }
  }

  const markdown: string = data.reconstructed_markdown ?? ''
  const references: AIModeReference[] = (data.references ?? []).map((r: any) => ({
    title: r.title ?? r.url,
    url: r.url ?? r.link,
    snippet: r.snippet,
  }))
  const related_questions: string[] = (data.related_questions ?? []).map((q: any) =>
    typeof q === 'string' ? q : q.question ?? q.text ?? ''
  ).filter(Boolean)

  const searchId: string | undefined = data.search_metadata?.id
  return {
    query,
    markdown,
    references,
    related_questions,
    competitors: checkCompetitors(competitors, markdown, references),
    next_token: data.subsequent_request_token,
    inspectUrl: searchId ? `https://serpapi.com/searches/${searchId}/inspect` : undefined,
  }
}
