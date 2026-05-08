'use server'

export interface ParagraphBlock {
  type: 'paragraph'
  snippet: string
  reference_indexes?: number[]
}

export interface HeadingBlock {
  type: 'heading'
  snippet: string
}

export interface ListItem {
  title?: string
  snippet?: string
  reference_indexes?: number[]
  text_blocks?: TextBlock[]
}

export interface ListBlock {
  type: 'list'
  list: ListItem[]
}

export interface ExpandableBlock {
  type: 'expandable'
  title: string
  text_blocks: TextBlock[]
}

export interface ComparisonBlock {
  type: 'comparison'
  product_labels: string[]
  comparison: { feature: string; values: string[] }[]
}

export type TextBlock =
  | ParagraphBlock
  | HeadingBlock
  | ListBlock
  | ExpandableBlock
  | ComparisonBlock

export interface Reference {
  index: number
  title: string
  link: string
  snippet?: string
  source?: string
}

export interface AIOverview {
  text_blocks: TextBlock[]
  references: Reference[]
  thumbnail?: string
}

export interface AIOverviewResponse {
  query: string
  ai_overview?: AIOverview
  found: boolean
  error?: string
}

export async function fetchAIOverview(query: string, _run?: number): Promise<AIOverviewResponse> {
  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return { query, found: false, error: 'SERPAPI_KEY is not configured in .env.local' }
  }

  const params = new URLSearchParams({ engine: 'google', q: query, no_cache: 'true', api_key: apiKey })
  // _run makes each URL unique so Next.js doesn't deduplicate parallel requests
  if (_run !== undefined) params.set('_run', String(_run))
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })

  if (!res.ok) {
    return { query, found: false, error: `SerpApi error: ${res.statusText}` }
  }

  const data = await res.json()

  if (data.error) {
    return { query, found: false, error: data.error }
  }

  if (!data.ai_overview) {
    return { query, found: false }
  }

  let raw = data.ai_overview
  // Preserve references from the initial response before any follow-up overwrites raw
  let initialRefs: any[] = Array.isArray(raw.references) ? raw.references : []

  // When Google returns only a page_token, follow up with the dedicated engine
  if (!raw.text_blocks && raw.page_token) {
    let followUpError: string | undefined
    try {
      const followUp = await fetch(
        `https://serpapi.com/search?${new URLSearchParams({ engine: 'google_ai_overview', page_token: raw.page_token, api_key: apiKey })}`,
        { cache: 'no-store' }
      )
      if (!followUp.ok) {
        followUpError = `AI Overview follow-up request failed: ${followUp.status} ${followUp.statusText}`
      } else {
        const followData = await followUp.json()
        if (followData.error) {
          followUpError = `AI Overview follow-up error: ${followData.error}`
        } else if (followData.ai_overview?.text_blocks) {
          raw = followData.ai_overview
          // Merge follow-up references with any from the initial response
          const followRefs: any[] = Array.isArray(raw.references) ? raw.references : []
          initialRefs = followRefs.length > 0 ? followRefs : initialRefs
        } else {
          followUpError = 'AI Overview follow-up returned no content. The page_token may have expired (tokens are valid for ~1 minute).'
        }
      }
    } catch (err: any) {
      followUpError = `AI Overview follow-up request failed: ${err.message ?? 'network error'}`
    }

    if (followUpError) {
      return { query, found: false, error: followUpError }
    }
  }

  if (!raw.text_blocks) {
    return { query, found: false }
  }

  const ai_overview: AIOverview = {
    text_blocks: raw.text_blocks ?? [],
    references: initialRefs.map((r: any, i: number) => ({
      index: r.index ?? i + 1,
      title: r.title,
      link: r.link,
      snippet: r.snippet,
      source: r.source,
    })),
    thumbnail: raw.thumbnail,
  }

  return { query, found: true, ai_overview }
}
