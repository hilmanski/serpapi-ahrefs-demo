'use server'

import { fetchAIMode, type AIModeTurn } from '../ai-mode/actions'


function extractFirstSentence(markdown: string): string {
  for (const line of markdown.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('```') || trimmed.startsWith('---')) continue
    const clean = trimmed
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
    const match = clean.match(/^.{20,}?[.!?](?:\s|$)/)
    return match ? match[0].trim() : clean.slice(0, 200).trim()
  }
  return ''
}

export interface BulkRun {
  index: number
  turn: AIModeTurn
  firstSentence: string
}

export async function runBulkAIMode(
  query: string,
  competitorInput: string,
  count: number
): Promise<BulkRun[]> {
  const settled = await Promise.allSettled(
    Array.from({ length: count }, (_, i) => fetchAIMode(query, undefined, competitorInput, i + 1))
  )

  return settled.map((s, i) => {
    const turn: AIModeTurn =
      s.status === 'fulfilled'
        ? s.value
        : { query, markdown: '', references: [], related_questions: [], competitors: [], error: s.reason?.message ?? 'Request failed' }
    return { index: i + 1, turn, firstSentence: extractFirstSentence(turn.markdown) }
  })
}
