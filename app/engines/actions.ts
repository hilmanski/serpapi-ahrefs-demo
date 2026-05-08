'use server'

function getApiKey(): string | null {
  const key = process.env.SERPAPI_KEY
  return !key || key === 'your_api_key_here' ? null : key
}

async function serpFetch(params: Record<string, string>) {
  const apiKey = getApiKey()
  if (!apiKey) throw new Error('SERPAPI_KEY is not configured in .env.local')
  const p = new URLSearchParams({ ...params, api_key: apiKey })
  const res = await fetch(`https://serpapi.com/search?${p}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`SerpApi error: ${res.statusText}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data
}

// ── Google ────────────────────────────────────────────────────────────────────

export interface GoogleResult {
  title: string
  link: string
  snippet?: string
  displayed_link?: string
  favicon?: string
}

export interface GoogleResponse {
  results: GoogleResult[]
}

export async function searchGoogle(query: string): Promise<GoogleResponse> {
  const data = await serpFetch({ engine: 'google', q: query })
  return {
    results: (data.organic_results ?? []).map((r: any) => ({
      title: r.title,
      link: r.link,
      snippet: r.snippet,
      displayed_link: r.displayed_link,
      favicon: r.favicon,
    })),
  }
}

// ── Google News ───────────────────────────────────────────────────────────────

export interface NewsArticle {
  title: string
  link: string
  source?: string
  date?: string
  thumbnail?: string
  snippet?: string
}

export interface NewsResponse {
  articles: NewsArticle[]
}

export async function searchNews(query: string): Promise<NewsResponse> {
  const data = await serpFetch({ engine: 'google_news', q: query })
  return {
    articles: (data.news_results ?? []).map((r: any) => ({
      title: r.title,
      link: r.link,
      source: r.source?.name ?? r.source,
      date: r.date,
      thumbnail: r.thumbnail,
      snippet: r.snippet,
    })),
  }
}

// ── YouTube ───────────────────────────────────────────────────────────────────

export interface YoutubeVideo {
  title: string
  link: string
  video_id?: string
  channel?: string
  published_date?: string
  views?: string
  length?: string
  description?: string
  thumbnail?: string
}

export interface YoutubeResponse {
  videos: YoutubeVideo[]
}

export async function searchYoutube(query: string): Promise<YoutubeResponse> {
  const data = await serpFetch({ engine: 'youtube', search_query: query })
  return {
    videos: (data.video_results ?? []).map((r: any) => ({
      title: r.title,
      link: r.link,
      video_id: r.video_id,
      channel: r.channel?.name ?? r.channel,
      published_date: r.published_date,
      views: r.views,
      length: r.length,
      description: r.description?.snippet ?? r.description,
      thumbnail: r.thumbnail?.static ?? r.thumbnail,
    })),
  }
}

// ── Google Trends ─────────────────────────────────────────────────────────────

export interface TrendsPoint {
  date: string
  value: number
}

export interface RelatedQuery {
  query: string
  value: string
  link?: string
}

export interface TrendsResponse {
  query: string
  timeline: TrendsPoint[]
  top_queries: RelatedQuery[]
  rising_queries: RelatedQuery[]
}

export async function searchTrends(query: string): Promise<TrendsResponse> {
  const [timelineData, relatedData] = await Promise.all([
    serpFetch({ engine: 'google_trends', q: query, data_type: 'TIMESERIES', date: 'today 3-m' }),
    serpFetch({ engine: 'google_trends', q: query, data_type: 'RELATED_QUERIES' }),
  ])

  const timeline: TrendsPoint[] = (timelineData.interest_over_time?.timeline_data ?? []).map((p: any) => {
    const v = p.values?.[0]
    const value = v?.extracted_value ?? Number(v?.value) ?? 0
    return { date: p.date, value: isNaN(value) ? 0 : value }
  })

  const topQueries = relatedData.related_queries?.top ?? []
  const risingQueries = relatedData.related_queries?.rising ?? []

  return {
    query,
    timeline,
    top_queries: topQueries.map((q: any) => ({ query: q.query, value: q.value, link: q.link })),
    rising_queries: risingQueries.map((q: any) => ({ query: q.query, value: q.value, link: q.link })),
  }
}

// ── All engines at once ───────────────────────────────────────────────────────

export interface AllEnginesResponse {
  query: string
  google?: GoogleResponse
  googleError?: string
  news?: NewsResponse
  newsError?: string
  youtube?: YoutubeResponse
  youtubeError?: string
  trends?: TrendsResponse
  trendsError?: string
}

export async function searchAll(query: string): Promise<AllEnginesResponse> {
  const [google, news, youtube, trends] = await Promise.allSettled([
    searchGoogle(query),
    searchNews(query),
    searchYoutube(query),
    searchTrends(query),
  ])

  return {
    query,
    google: google.status === 'fulfilled' ? google.value : undefined,
    googleError: google.status === 'rejected' ? google.reason?.message : undefined,
    news: news.status === 'fulfilled' ? news.value : undefined,
    newsError: news.status === 'rejected' ? news.reason?.message : undefined,
    youtube: youtube.status === 'fulfilled' ? youtube.value : undefined,
    youtubeError: youtube.status === 'rejected' ? youtube.reason?.message : undefined,
    trends: trends.status === 'fulfilled' ? trends.value : undefined,
    trendsError: trends.status === 'rejected' ? trends.reason?.message : undefined,
  }
}
