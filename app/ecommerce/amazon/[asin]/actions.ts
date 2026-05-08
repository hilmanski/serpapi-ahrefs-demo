'use server'

export interface AmazonProductDetail {
  asin: string
  title: string
  price?: string
  rating?: number
  reviews?: number
  thumbnail?: string
  images?: string[]
  description?: string
  features?: string[]
  specifications?: Record<string, string>
  brand?: string
  availability?: string
  inspectUrl?: string
}

export interface AmazonProductResponse {
  product?: AmazonProductDetail
  error?: string
}

export async function fetchAmazonProduct(asin: string): Promise<AmazonProductResponse> {
  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return { error: 'SERPAPI_KEY not configured' }
  }

  const params = new URLSearchParams({ engine: 'amazon_product', asin, no_cache: 'true', api_key: apiKey })
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  if (!res.ok) return { error: `${res.status} ${res.statusText}` }

  const data = await res.json()
  if (data.error) return { error: data.error }

  const p = data.product_results ?? data

  const specs: Record<string, string> = {}
  const rawSpecs: any[] = p.specifications ?? p.product_overview ?? []
  for (const s of rawSpecs) {
    if (s.name && s.value) specs[s.name] = s.value
  }

  const inspectUrl = data.search_metadata?.id
    ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect`
    : undefined

  return {
    product: {
      asin,
      title: p.title ?? '',
      price: p.price ?? p.price_string,
      rating: p.rating,
      reviews: p.reviews ?? p.ratings_total,
      thumbnail: p.main_image ?? p.thumbnail,
      images: (p.images ?? p.media ?? []).map((img: any) =>
        typeof img === 'string' ? img : img.src ?? img.url ?? img.link
      ).filter(Boolean),
      description: p.description,
      features: p.feature_bullets ?? p.features ?? [],
      specifications: Object.keys(specs).length > 0 ? specs : undefined,
      brand: p.brand,
      availability: p.availability,
      inspectUrl,
    },
  }
}
