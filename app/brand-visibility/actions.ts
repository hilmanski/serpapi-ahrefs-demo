'use server'

import { fetchAIOverview } from '../ai-overview/actions'
import { fetchAIMode } from '../ai-mode/actions'

export interface OrganicPresence {
  ranking: boolean        // domain appears in a result's link (they actually own the ranking)
  position?: number
  title?: string
  link?: string
  mentionedInSnippet: boolean  // brand name appears in another result's snippet
  inAds: boolean
  inRelatedQuestions: boolean
  inInlineVideos: boolean
  inspectUrl?: string
}

export interface SurfacePresence {
  checked: boolean
  hasFeature: boolean
  inText: boolean
  inSources: boolean
  error?: string
}

export interface BrandVisibilityResult {
  query: string
  brand: string
  organic: OrganicPresence
  aiOverview: SurfacePresence
  aiMode: SurfacePresence
  score: number
  maxScore: number
  aiModeInspectUrl?: string
}

function normalizeHost(input: string): string {
  try {
    const url = /^https?:\/\//i.test(input) ? input : `https://${input}`
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return input.replace(/^(https?:\/\/)?(www\.)?/, '')
  }
}

function brandMatchesUrl(brand: string, url: string): boolean {
  if (!url) return false
  const brandHost = normalizeHost(brand)
  const urlHost = normalizeHost(url)
  return urlHost === brandHost || urlHost.includes(brandHost)
}

function brandInText(brand: string, text: string): boolean {
  return text.toLowerCase().includes(brand.toLowerCase())
}

function brandInBlocks(brand: string, blocks: any[]): boolean {
  return blocks.some((bl: any) => {
    if (bl.snippet && brandInText(brand, bl.snippet)) return true
    if (bl.title && brandInText(brand, bl.title)) return true
    if (bl.list?.some((item: any) =>
      (item.snippet && brandInText(brand, item.snippet)) ||
      (item.title && brandInText(brand, item.title))
    )) return true
    if (bl.text_blocks) return brandInBlocks(brand, bl.text_blocks)
    return false
  })
}

export async function fetchBrandVisibility(query: string, brand: string): Promise<BrandVisibilityResult> {
  const apiKey = process.env.SERPAPI_KEY
  if (!apiKey || apiKey === 'your_api_key_here') {
    return {
      query, brand,
      organic: { ranking: false, mentionedInSnippet: false, inAds: false, inRelatedQuestions: false, inInlineVideos: false },
      aiOverview: { checked: false, hasFeature: false, inText: false, inSources: false, error: 'SERPAPI_KEY not configured' },
      aiMode: { checked: false, hasFeature: false, inText: false, inSources: false, error: 'SERPAPI_KEY not configured' },
      score: 0,
      maxScore: 100,
    }
  }

  const [serpSettled, aioSettled, aiModeSettled] = await Promise.allSettled([
    fetch(`https://serpapi.com/search?${new URLSearchParams({ engine: 'google', q: query, no_cache: 'true', api_key: apiKey })}`, { cache: 'no-store' }).then(r => r.json()),
    fetchAIOverview(query),
    fetchAIMode(query, undefined, brand),
  ])

  const organic: OrganicPresence = { ranking: false, mentionedInSnippet: false, inAds: false, inRelatedQuestions: false, inInlineVideos: false }
  if (serpSettled.status === 'fulfilled') {
    const serpData = serpSettled.value
    const brandLower = brand.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '')

    const brandHit = (text: string) => text.toLowerCase().includes(brandLower)
    const brandHitUrl = (url: string) => brandMatchesUrl(brand, url) || brandHit(url)

    const searchId: string | undefined = serpData.search_metadata?.id
    if (searchId) organic.inspectUrl = `https://serpapi.com/searches/${searchId}/inspect`

    const results: any[] = serpData.organic_results ?? []

    // They actually rank: domain shows up in a result's link
    const rankMatch = results.find((r: any) => brandHitUrl(r.link ?? ''))
    if (rankMatch) {
      organic.ranking = true
      organic.position = rankMatch.position
      organic.title = rankMatch.title
      organic.link = rankMatch.link
    }

    // Brand is mentioned in any result's snippet (could be a competitor's result referencing them)
    organic.mentionedInSnippet = results.some((r: any) => brandHit(r.snippet ?? '') || brandHit(r.title ?? ''))

    const ads: any[] = serpData.ads ?? []
    organic.inAds = ads.some((a: any) =>
      brandHitUrl(a.link ?? '') || brandHit(a.title ?? '') || brandHit(a.displayed_link ?? '')
    )

    const rqs: any[] = serpData.related_questions ?? []
    organic.inRelatedQuestions = rqs.some((q: any) => {
      if (brandHit(q.question ?? '') || brandHit(q.title ?? '') || brandHit(q.snippet ?? '') || brandHitUrl(q.link ?? '')) return true
      if (Array.isArray(q.list)) return q.list.some((item: any) =>
        typeof item === 'string'
          ? brandHit(item)
          : brandHit(item.title ?? '') || brandHit(item.snippet ?? '') || brandHitUrl(item.link ?? '')
      )
      return false
    })

    const videos: any[] = serpData.inline_videos ?? []
    organic.inInlineVideos = videos.some((v: any) =>
      brandHit(v.title ?? '') || brandHit(v.channel ?? '') || brandHitUrl(v.link ?? '')
    )
  }

  // AI Overview
  const aiOverview: SurfacePresence = { checked: true, hasFeature: false, inText: false, inSources: false }
  if (aioSettled.status === 'fulfilled') {
    const aio = aioSettled.value
    if (aio.error) {
      aiOverview.error = aio.error
    } else if (aio.found && aio.ai_overview) {
      aiOverview.hasFeature = true
      aiOverview.inText = brandInBlocks(brand, aio.ai_overview.text_blocks)
      aiOverview.inSources = aio.ai_overview.references.some((r) => brandMatchesUrl(brand, r.link))
    }
  } else {
    aiOverview.error = aioSettled.reason?.message ?? 'Request failed'
  }

  // AI Mode
  const aiMode: SurfacePresence = { checked: true, hasFeature: false, inText: false, inSources: false }
  let aiModeInspectUrl: string | undefined
  if (aiModeSettled.status === 'fulfilled') {
    const turn = aiModeSettled.value
    aiModeInspectUrl = turn.inspectUrl
    if (turn.error) {
      aiMode.error = turn.error
    } else if (turn.markdown) {
      aiMode.hasFeature = true
      const match = turn.competitors[0]
      if (match) {
        aiMode.inText = match.foundInText
        aiMode.inSources = match.foundInSources
      }
    }
  } else {
    aiMode.error = aiModeSettled.reason?.message ?? 'Request failed'
  }

  // Score out of 100:
  // domain ranking 35, snippet mention 5, ads 5, PAA 5, videos 5
  // AIO text 20, AIO sources 5, AI Mode text 15, AI Mode sources 5
  let score = 0
  if (organic.ranking) score += 35
  if (organic.mentionedInSnippet) score += 5
  if (organic.inAds) score += 5
  if (organic.inRelatedQuestions) score += 5
  if (organic.inInlineVideos) score += 5
  if (aiOverview.inText) score += 20
  if (aiOverview.inSources) score += 5
  if (aiMode.inText) score += 15
  if (aiMode.inSources) score += 5

  return { query, brand, organic, aiOverview, aiMode, score, maxScore: 100, aiModeInspectUrl }
}
