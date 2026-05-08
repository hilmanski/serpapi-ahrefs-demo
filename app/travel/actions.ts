'use server'

import Anthropic from '@anthropic-ai/sdk'

// ── Types ──────────────────────────────────────────────────────────────────

export interface ParsedTravelQuery {
  flight?: {
    departure_id: string
    arrival_id: string
    outbound_date: string
    return_date?: string
  }
  hotel?: {
    q: string
    check_in_date: string
    check_out_date: string
  }
  tripadvisor?: {
    q: string
  }
  summary: string
}

export interface FlightResult {
  departure: string
  arrival: string
  price?: string
  duration?: string
  stops?: number
  airline?: string
  departure_time?: string
  arrival_time?: string
  link?: string
}

export interface HotelResult {
  name: string
  price?: string
  rating?: number
  reviews?: number
  link?: string
  thumbnail?: string
  description?: string
}

export interface PlaceResult {
  name: string
  category?: string
  rating?: number
  reviews?: number
  description?: string
  highlightedReview?: string
  location?: string
  link?: string
  thumbnail?: string
}

export interface SectionDebug {
  url: string
  status?: number
  body?: string
}

export interface SectionResult<T> {
  results: T[]
  error?: string
  inspectUrl?: string
  debug?: SectionDebug
}

export interface TravelResults {
  parsed: ParsedTravelQuery
  rawClaudeOutput?: string
  flights?: SectionResult<FlightResult>
  hotels?: SectionResult<HotelResult>
  places?: SectionResult<PlaceResult>
  recommendation?: string
  parseError?: string
}

// ── AI Parser ─────────────────────────────────────────────────────────────

export async function parseWithClaude(query: string): Promise<{ parsed: ParsedTravelQuery | null; raw: string }> {
  const client = new Anthropic()
  const today = new Date().toISOString().split('T')[0]

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: `Today is ${today}. Extract travel info from this query as JSON.

Rules:
- Airport codes must be IATA 3-letter codes (e.g. JFK, LHR, CDG)
- Dates must be YYYY-MM-DD format
- If no return date, omit return_date (one-way)
- If flight info is unclear or missing, omit the "flight" key
- If hotel info is unclear or missing, omit the "hotel" key
- Always include "tripadvisor" with a destination query
- summary: one sentence describing what you understood

Return ONLY valid JSON, no markdown:
{
  "flight": { "departure_id": "...", "arrival_id": "...", "outbound_date": "...", "return_date": "..." },
  "hotel": { "q": "...", "check_in_date": "...", "check_out_date": "..." },
  "tripadvisor": { "q": "..." },
  "summary": "..."
}

Query: "${query}"`,
      },
    ],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text.trim() : ''
  const json = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  try {
    return { parsed: JSON.parse(json) as ParsedTravelQuery, raw }
  } catch {
    return { parsed: null, raw }
  }
}

// ── SerpApi Fetchers ───────────────────────────────────────────────────────

async function fetchFlights(
  parsed: ParsedTravelQuery['flight'],
  apiKey: string
): Promise<TravelResults['flights']> {
  if (!parsed) return undefined
  const params = new URLSearchParams({
    engine: 'google_flights',
    departure_id: parsed.departure_id,
    arrival_id: parsed.arrival_id,
    outbound_date: parsed.outbound_date,
    ...(parsed.return_date ? { return_date: parsed.return_date, type: '1' } : { type: '2' }),
    no_cache: 'true',
    api_key: apiKey,
  })
  const safeUrl = `https://serpapi.com/search?${new URLSearchParams({ ...Object.fromEntries(params), api_key: '***' })}`
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  const body = await res.text()
  const debug: SectionDebug = { url: safeUrl, status: res.status, body: body.slice(0, 1000) }
  if (!res.ok) return { results: [], error: `${res.status} ${res.statusText}`, debug }
  const data = JSON.parse(body)
  if (data.error) return { results: [], error: data.error, debug }

  const inspectUrl = data.search_metadata?.id
    ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect`
    : undefined

  const raw: any[] = data.best_flights ?? data.other_flights ?? []
  const results: FlightResult[] = raw.slice(0, 5).map((f: any) => {
    const leg = Array.isArray(f.flights) ? f.flights[0] : f
    return {
      departure: parsed.departure_id,
      arrival: parsed.arrival_id,
      price: f.price != null ? `$${f.price}` : undefined,
      duration: f.total_duration != null ? `${Math.floor(f.total_duration / 60)}h ${f.total_duration % 60}m` : undefined,
      stops: f.layovers?.length ?? 0,
      airline: leg?.airline,
      departure_time: leg?.departure_airport?.time,
      arrival_time: leg?.arrival_airport?.time,
    }
  })

  return { results, inspectUrl }
}

async function fetchHotels(
  parsed: ParsedTravelQuery['hotel'],
  apiKey: string
): Promise<TravelResults['hotels']> {
  if (!parsed) return undefined
  const params = new URLSearchParams({
    engine: 'google_hotels',
    q: parsed.q,
    check_in_date: parsed.check_in_date,
    check_out_date: parsed.check_out_date,
    no_cache: 'true',
    api_key: apiKey,
  })
  const safeUrl = `https://serpapi.com/search?${new URLSearchParams({ ...Object.fromEntries(params), api_key: '***' })}`
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  const body = await res.text()
  const debug: SectionDebug = { url: safeUrl, status: res.status, body: body.slice(0, 1000) }
  if (!res.ok) return { results: [], error: `${res.status} ${res.statusText}`, debug }
  const data = JSON.parse(body)
  if (data.error) return { results: [], error: data.error, debug }

  const inspectUrl = data.search_metadata?.id
    ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect`
    : undefined

  const raw: any[] = data.properties ?? data.hotels ?? []
  const results: HotelResult[] = raw.slice(0, 5).map((h: any) => ({
    name: h.name ?? '',
    price: h.rate_per_night?.lowest ?? h.price,
    rating: h.overall_rating ?? h.rating,
    reviews: h.reviews ?? h.review_count,
    link: h.link,
    thumbnail: h.images?.[0]?.thumbnail ?? h.thumbnail,
    description: h.description,
  }))

  return { results, inspectUrl }
}

async function fetchPlaces(
  parsed: ParsedTravelQuery['tripadvisor'],
  apiKey: string
): Promise<TravelResults['places']> {
  if (!parsed) return undefined
  const params = new URLSearchParams({
    engine: 'tripadvisor',
    q: parsed.q,
    no_cache: 'true',
    api_key: apiKey,
  })
  const safeUrl = `https://serpapi.com/search?${new URLSearchParams({ ...Object.fromEntries(params), api_key: '***' })}`
  const res = await fetch(`https://serpapi.com/search?${params}`, { cache: 'no-store' })
  const body = await res.text()
  const debug: SectionDebug = { url: safeUrl, status: res.status, body: body.slice(0, 1000) }
  if (!res.ok) return { results: [], error: `${res.status} ${res.statusText}`, debug }
  const data = JSON.parse(body)
  if (data.error) return { results: [], error: data.error, debug }

  const inspectUrl = data.search_metadata?.id
    ? `https://serpapi.com/searches/${data.search_metadata.id}/inspect`
    : undefined

  const raw: any[] = data.places ?? data.organic_results ?? []
  const results: PlaceResult[] = raw.slice(0, 5).map((p: any) => ({
    name: p.title ?? p.name ?? '',
    category: p.place_type ?? p.type ?? p.category,
    rating: p.rating,
    reviews: p.reviews,
    description: p.description,
    highlightedReview: p.highlighted_review?.text,
    location: p.location,
    link: p.link ?? p.url,
    thumbnail: p.thumbnail ?? p.photo,
  }))

  return { results, inspectUrl }
}

// ── Recommendation ────────────────────────────────────────────────────────

async function generateRecommendation(
  parsed: ParsedTravelQuery,
  budget: number,
  flights: SectionResult<FlightResult> | undefined,
  hotels: SectionResult<HotelResult> | undefined,
): Promise<string> {
  const client = new Anthropic()

  const cheapestFlight = flights?.results[0]
  const cheapestHotel = hotels?.results[0]

  const context = [
    `Trip: ${parsed.summary}`,
    `Budget: $${budget} USD total`,
    cheapestFlight?.price ? `Cheapest flight found: ${cheapestFlight.price} (${cheapestFlight.airline ?? 'unknown airline'}, ${cheapestFlight.stops === 0 ? 'nonstop' : `${cheapestFlight.stops} stop(s)`})` : null,
    cheapestHotel?.price ? `Cheapest hotel found: ${cheapestHotel.name} at ${cheapestHotel.price}/night` : null,
    parsed.hotel ? `Stay: ${parsed.hotel.check_in_date} to ${parsed.hotel.check_out_date}` : null,
  ].filter(Boolean).join('\n')

  const res = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 150,
    messages: [{
      role: 'user',
      content: `${context}\n\nWrite a single, friendly 2-sentence recommendation: is this trip feasible within budget? Mention the best flight and hotel option found. Be specific with prices.`,
    }],
  })

  return res.content[0].type === 'text' ? res.content[0].text.trim() : ''
}

// ── Main action ────────────────────────────────────────────────────────────

export async function searchTravel(query: string, budget?: number): Promise<TravelResults> {
  const anthropicKey = process.env.ANTHROPIC_API_KEY
  const serpApiKey = process.env.SERPAPI_KEY ?? ''

  if (!anthropicKey) {
    return {
      parsed: { summary: '' },
      parseError: 'ANTHROPIC_API_KEY is not configured in .env.local',
    }
  }

  const { parsed, raw: rawClaudeOutput } = await parseWithClaude(query)
  if (!parsed) {
    return {
      parsed: { summary: '' },
      rawClaudeOutput,
      parseError: `Could not parse Claude's response as JSON. Raw output: ${rawClaudeOutput}`,
    }
  }

  const [flights, hotels, places] = await Promise.all([
    fetchFlights(parsed.flight, serpApiKey),
    fetchHotels(parsed.hotel, serpApiKey),
    fetchPlaces(parsed.tripadvisor, serpApiKey),
  ])

  const recommendation = budget
    ? await generateRecommendation(parsed, budget, flights, hotels)
    : undefined

  return { parsed, rawClaudeOutput, flights, hotels, places, recommendation }
}
