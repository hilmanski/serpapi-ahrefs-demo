'use server'

export interface SerpRect {
  x: number
  y: number
  width: number
  height: number
}

export type ElementType =
  | 'organic'
  | 'ad'
  | 'ai_overview'
  | 'answer_box'
  | 'local'
  | 'video'
  | 'shopping'
  | 'other'

export interface SerpElement {
  type: ElementType
  label: string
  link?: string
  position?: number
  rect: SerpRect
}

export interface PixelPositionData {
  query: string
  viewport: { width: number; height: number }
  elements: SerpElement[]
}

export interface SerpMapDebug {
  step: string
  url?: string
  status?: number
  body?: string
}

export interface SerpMapResponse {
  data?: PixelPositionData
  error?: string
  debug?: SerpMapDebug
}

function classifyKey(key: string): ElementType {
  if (key.includes('ad')) return 'ad'
  if (key.includes('ai_overview') || key.includes('ai_mode')) return 'ai_overview'
  if (key.includes('answer_box') || key.includes('knowledge')) return 'answer_box'
  if (key.includes('local')) return 'local'
  if (key.includes('video')) return 'video'
  if (key.includes('shopping') || key.includes('product')) return 'shopping'
  if (key.includes('organic')) return 'organic'
  return 'other'
}

function extractElements(data: any): SerpElement[] {
  const elements: SerpElement[] = []

  function walk(obj: any, keyPath: string[]) {
    if (!obj || typeof obj !== 'object') return
    if (Array.isArray(obj)) {
      obj.forEach((item, idx) => walk(item, [...keyPath, String(idx)]))
      return
    }
    if (obj.rectangle) {
      const r = obj.rectangle
      if (r.x != null && r.y != null && r.width != null && r.height != null) {
        const fullPath = keyPath.join(' > ')
        elements.push({
          type: classifyKey(fullPath),
          label: fullPath,
          link: obj.link ?? obj.url,
          position: obj.position,
          rect: { x: r.x, y: r.y, width: r.width, height: r.height },
        })
      }
    }
    for (const [key, val] of Object.entries(obj)) {
      if (key === 'rectangle') continue
      walk(val, [...keyPath, key])
    }
  }

  const skip = new Set(['search_metadata', 'search_parameters', 'search_information', 'pixel_position_information'])
  for (const [key, val] of Object.entries(data)) {
    if (skip.has(key)) continue
    walk(val, [key])
  }

  return elements.sort((a, b) => a.rect.y - b.rect.y)
}

export async function fetchSerpMap(query: string): Promise<SerpMapResponse> {
  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return { error: 'SERPAPI_KEY is not configured in .env.local' }
  }

  // Step 1: regular search to get the pixel_position_endpoint
  const searchParams = new URLSearchParams({ engine: 'google', q: query, no_cache: 'true', api_key: apiKey })
  const searchUrl = `https://serpapi.com/search?${searchParams}`
  const searchRes = await fetch(searchUrl, { cache: 'no-store' })
  if (!searchRes.ok) {
    const body = await searchRes.text().catch(() => '')
    return { error: `Search request failed: ${searchRes.status} ${searchRes.statusText}`, debug: { step: 'initial search', url: searchUrl.replace(apiKey, '***'), status: searchRes.status, body } }
  }

  const searchData = await searchRes.json()
  if (searchData.error) return { error: searchData.error, debug: { step: 'initial search', url: searchUrl.replace(apiKey, '***'), body: JSON.stringify(searchData) } }

  const pixelEndpoint: string | undefined = searchData.search_metadata?.pixel_position_endpoint
  if (!pixelEndpoint) return {
    error: 'No pixel_position_endpoint in search_metadata.',
    debug: { step: 'initial search', url: searchUrl.replace(apiKey, '***'), body: JSON.stringify(searchData.search_metadata) },
  }

  // Step 2: fetch pixel position data — strip any api_key baked into the endpoint, add ours
  const endpointBase = new URL(pixelEndpoint)
  endpointBase.searchParams.delete('api_key')
  endpointBase.searchParams.set('api_key', apiKey)
  const pixelUrl = endpointBase.toString()
  const pixelUrlSafe = pixelUrl.replace(apiKey, '***')
  const pixelRes = await fetch(pixelUrl, { cache: 'no-store' })
  if (!pixelRes.ok) {
    const body = await pixelRes.text().catch(() => '')
    return { error: `Pixel position request failed: ${pixelRes.status} ${pixelRes.statusText}`, debug: { step: 'pixel position fetch', url: pixelUrlSafe, status: pixelRes.status, body } }
  }

  const pixelData = await pixelRes.json()
  if (pixelData.error) return { error: pixelData.error, debug: { step: 'pixel position fetch', url: pixelUrlSafe, body: JSON.stringify(pixelData) } }

  const info = pixelData.pixel_position_information
  if (!info) return { error: 'pixel_position_information missing from response.', debug: { step: 'pixel position fetch', url: pixelUrlSafe, body: JSON.stringify(Object.keys(pixelData)) } }

  if (info.error) return { error: `pixel_position_information error: ${info.error}`, debug: { step: 'pixel position fetch', url: pixelUrlSafe, body: JSON.stringify(info) } }

  const viewport = {
    width: info.viewport_width ?? 1366,
    height: info.viewport_height ?? 768,
  }

  const elements = extractElements(pixelData)

  return { data: { query, viewport, elements } }
}
