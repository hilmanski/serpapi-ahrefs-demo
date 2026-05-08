'use server'

export interface ProductResult {
  title: string
  price?: string
  rating?: number
  reviews?: number
  link: string
  thumbnail?: string
  source?: string
  condition?: string
  asin?: string
}

export interface PlatformResult {
  platform: 'amazon' | 'ebay' | 'google_shopping'
  label: string
  results: ProductResult[]
  inspectUrl?: string
  error?: string
}

export interface EcommerceSearchResult {
  query: string
  platforms: PlatformResult[]
}

async function searchAmazon(query: string, apiKey: string): Promise<PlatformResult> {
  const params = new URLSearchParams({ engine: 'amazon', k: query, no_cache: 'true', api_key: apiKey })
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  if (!res.ok) return { platform: 'amazon', label: 'Amazon', results: [], error: `${res.status} ${res.statusText}` }
  const data = await res.json()
  if (data.error) return { platform: 'amazon', label: 'Amazon', results: [], error: data.error }

  const raw: any[] = data.organic_results ?? data.results ?? []
  const inspectUrl = data.search_metadata?.id ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect` : undefined

  return {
    platform: 'amazon',
    label: 'Amazon',
    inspectUrl,
    results: raw.slice(0, 6).map((r: any) => ({
      title: r.title ?? '',
      price: r.price ?? r.price_string,
      rating: r.rating,
      reviews: r.reviews,
      link: r.link ?? r.url ?? '',
      thumbnail: r.thumbnail ?? r.image,
      source: r.seller_name,
      asin: r.asin,
    })),
  }
}

async function searchEbay(query: string, apiKey: string): Promise<PlatformResult> {
  const params = new URLSearchParams({ engine: 'ebay', _nkw: query, no_cache: 'true', api_key: apiKey })
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  if (!res.ok) return { platform: 'ebay', label: 'eBay', results: [], error: `${res.status} ${res.statusText}` }
  const data = await res.json()
  if (data.error) return { platform: 'ebay', label: 'eBay', results: [], error: data.error }

  const raw: any[] = data.organic_results ?? data.results ?? []
  const inspectUrl = data.search_metadata?.id ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect` : undefined

  return {
    platform: 'ebay',
    label: 'eBay',
    inspectUrl,
    results: raw.slice(0, 6).map((r: any) => ({
      title: r.title ?? '',
      price: (() => {
        const p = r.price
        if (!p) return r.price_string
        if (typeof p === 'string') return p
        if (p.from || p.to) return `${p.from?.raw ?? ''} – ${p.to?.raw ?? ''}`.trim()
        return p.raw ?? r.price_string
      })(),
      rating: r.rating,
      reviews: r.reviews,
      link: r.link ?? r.url ?? '',
      thumbnail: r.thumbnail ?? r.image,
      condition: r.condition,
      source: r.seller_name,
    })),
  }
}

async function searchGoogleShopping(query: string, apiKey: string): Promise<PlatformResult> {
  const params = new URLSearchParams({ engine: 'google_shopping', q: query, no_cache: 'true', api_key: apiKey })
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  if (!res.ok) return { platform: 'google_shopping', label: 'Google Shopping', results: [], error: `${res.status} ${res.statusText}` }
  const data = await res.json()
  if (data.error) return { platform: 'google_shopping', label: 'Google Shopping', results: [], error: data.error }

  const raw: any[] = data.shopping_results ?? data.organic_results ?? []
  const inspectUrl = data.search_metadata?.id ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect` : undefined

  return {
    platform: 'google_shopping',
    label: 'Google Shopping',
    inspectUrl,
    results: raw.slice(0, 6).map((r: any) => ({
      title: r.title ?? '',
      price: r.price ?? r.extracted_price != null ? (r.price ?? `$${r.extracted_price}`) : undefined,
      rating: r.rating,
      reviews: r.reviews,
      link: r.link ?? r.product_link ?? '',
      thumbnail: r.thumbnail,
      source: r.source,
    })),
  }
}

export async function searchEcommerce(query: string): Promise<EcommerceSearchResult> {
  const apiKey = process.env.SERPAPI_KEY ?? ''
  if (!apiKey || apiKey === 'your_api_key_here') {
    return {
      query,
      platforms: [
        { platform: 'amazon', label: 'Amazon', results: [], error: 'SERPAPI_KEY not configured' },
        { platform: 'ebay', label: 'eBay', results: [], error: 'SERPAPI_KEY not configured' },
        { platform: 'google_shopping', label: 'Google Shopping', results: [], error: 'SERPAPI_KEY not configured' },
      ],
    }
  }

  const [amazon, ebay, googleShopping] = await Promise.all([
    searchAmazon(query, apiKey),
    searchEbay(query, apiKey),
    searchGoogleShopping(query, apiKey),
  ])

  return { query, platforms: [amazon, ebay, googleShopping] }
}
