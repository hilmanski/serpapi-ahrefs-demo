'use client'

import { useRef, useState, useTransition } from 'react'
import { fetchAIMode, type AIModeTurn, type CompetitorMatch } from './actions'
import Markdown from './markdown'

function SourceList({ refs }: { refs: AIModeTurn['references'] }) {
  if (!refs.length) return null
  return (
    <div className="mt-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Sources</p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {refs.map((r, i) => (
          <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
            className="flex items-start gap-2 rounded-lg border border-zinc-200 p-2.5 text-xs transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-zinc-800 dark:hover:border-blue-800 dark:hover:bg-blue-950/20">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-blue-100 text-[9px] font-bold text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-medium text-zinc-800 dark:text-zinc-200 line-clamp-1">{r.title}</p>
              <p className="text-zinc-400 truncate">{r.url}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

function CompetitorBadges({ matches }: { matches: CompetitorMatch[] }) {
  if (!matches.length) return null
  return (
    <div className="mb-3 flex flex-wrap gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-700">
      {matches.map((m, i) => {
        const found = m.foundInText || m.foundInSources
        return (
          <div key={i} className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
            found
              ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30'
              : 'border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/40'
          }`}>
            <span className={`font-semibold ${found ? 'text-green-700 dark:text-green-300' : 'text-zinc-400 dark:text-zinc-500'}`}>
              {found ? '✓' : '✗'}
            </span>
            <span className={`font-medium ${found ? 'text-green-800 dark:text-green-200' : 'text-zinc-500 dark:text-zinc-400'}`}>
              {m.term}
            </span>
            {found && (
              <span className="text-green-600 dark:text-green-400">
                {m.foundInText && m.foundInSources ? '· text & sources' : m.foundInText ? '· in text' : '· in sources'}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

function TurnBlock({ turn }: { turn: AIModeTurn }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-2.5 text-sm text-white">
          {turn.query}
        </div>
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        {turn.error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{turn.error}</p>
        ) : (
          <>
            <CompetitorBadges matches={turn.competitors} />
            <Markdown
              content={turn.markdown}
              highlightTerms={turn.competitors.filter(m => m.foundInText).map(m => m.term)}
            />
            <SourceList refs={turn.references} />
          </>
        )}
      </div>
    </div>
  )
}

export default function AIChat() {
  const [turns, setTurns] = useState<AIModeTurn[]>([])
  const [input, setInput] = useState('')
  const [competitorInput, setCompetitorInput] = useState('')
  const [isPending, startTransition] = useTransition()
  const bottomRef = useRef<HTMLDivElement>(null)

  const lastToken = turns[turns.length - 1]?.next_token
  const relatedQuestions = turns[turns.length - 1]?.related_questions ?? []
  const isFollowUp = turns.length > 0

  function submit(query: string, token?: string) {
    if (!query.trim() || isPending) return
    setInput('')
    startTransition(async () => {
      const turn = await fetchAIMode(query.trim(), token, competitorInput)
      setTurns((prev) => [...prev, turn])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTurns([])
    submit(input)
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isFollowUp ? 'New question (resets conversation)…' : 'Ask anything…'}
            className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-blue-400"
            autoFocus
          />
          <button
            type="submit"
            disabled={isPending || !input.trim()}
            className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending ? 'Thinking…' : 'Ask'}
          </button>
        </div>
        <input
          type="text"
          value={competitorInput}
          onChange={(e) => setCompetitorInput(e.target.value)}
          placeholder="Track brands / URLs, comma-separated (e.g. Ahrefs, semrush.com, Moz)"
          className="w-full rounded-full border border-zinc-200 px-5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </form>

      {turns.length > 0 && (
        <div className="space-y-6">
          {turns.map((turn, i) => <TurnBlock key={i} turn={turn} />)}

          {isPending && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex gap-1.5 items-center text-sm text-zinc-400">
                  <span className="animate-bounce" style={{ animationDelay: '0ms' }}>●</span>
                  <span className="animate-bounce" style={{ animationDelay: '150ms' }}>●</span>
                  <span className="animate-bounce" style={{ animationDelay: '300ms' }}>●</span>
                </div>
              </div>
            </div>
          )}

          {!isPending && relatedQuestions.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Continue the conversation
              </p>
              <div className="flex flex-wrap gap-2">
                {relatedQuestions.map((q, i) => (
                  <button key={i} onClick={() => submit(q, lastToken)}
                    className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-950/60">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}

      {turns.length === 0 && !isPending && (
        <p className="text-center text-sm text-zinc-400">
          Ask anything — follow-up questions preserve conversation context.
        </p>
      )}
    </div>
  )
}
