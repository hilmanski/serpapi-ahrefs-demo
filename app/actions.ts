'use server'

export interface SearchResult {
  title: string
  link: string
  snippet: string
  displayed_link?: string
  favicon?: string
}

export interface InlineVideo {
  title: string
  link: string
  thumbnail?: string
  duration?: string
  date?: string
  snippet?: string
  displayed_link?: string
}

export interface RelatedQuestion {
  question: string
  snippet?: string
  title?: string
  link?: string
  displayed_link?: string
}

export interface SearchResponse {
  query: string
  results: SearchResult[]
  inline_videos: InlineVideo[]
  related_questions: RelatedQuestion[]
  error?: string
}

export async function googleSearch(formData: FormData): Promise<SearchResponse> {
  const query = formData.get('query') as string
  const empty: SearchResponse = { query: '', results: [], inline_videos: [], related_questions: [] }

  if (!query?.trim()) {
    return { ...empty, error: 'Please enter a search query.' }
  }

  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return { ...empty, query, error: 'SERPAPI_KEY is not configured in .env.local' }
  }

  const params = new URLSearchParams({ engine: 'google', q: query, api_key: apiKey })
  const response = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })

  if (!response.ok) {
    return { ...empty, query, error: `SerpApi error: ${response.statusText}` }
  }

  const data = await response.json()

  if (data.error) {
    return { ...empty, query, error: data.error }
  }

  const results: SearchResult[] = (data.organic_results ?? []).map((r: any) => ({
    title: r.title,
    link: r.link,
    snippet: r.snippet,
    displayed_link: r.displayed_link,
    favicon: r.favicon,
  }))

  const inline_videos: InlineVideo[] = (data.inline_videos ?? []).map((v: any) => ({
    title: v.title,
    link: v.link,
    thumbnail: v.thumbnail,
    duration: v.duration,
    date: v.date,
    snippet: v.snippet,
    displayed_link: v.displayed_link,
  }))

  const related_questions: RelatedQuestion[] = (data.related_questions ?? []).map((q: any) => ({
    question: q.question,
    snippet: q.snippet,
    title: q.title,
    link: q.link,
    displayed_link: q.displayed_link,
  }))

  return { query, results, inline_videos, related_questions }
}
