'use client'

import { useState } from 'react'
import type { BulkRun } from './actions'
import type { AIModeTurn, CompetitorMatch } from '../ai-mode/actions'
import Markdown from '../ai-mode/markdown'

function CompetitorBadges({ matches }: { matches: CompetitorMatch[] }) {
  if (!matches.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {matches.map((m, i) => {
        const found = m.foundInText || m.foundInSources
        return (
          <span key={i} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
            found
              ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
              : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500'
          }`}>
            {found ? '✓' : '✗'} {m.term}
          </span>
        )
      })}
    </div>
  )
}

export default function ResultCard({ run }: { run: BulkRun }) {
  const [open, setOpen] = useState(false)
  const { turn, firstSentence } = run
  const hasContent = !turn.error && turn.markdown

  return (
    <div className={`rounded-xl border transition-colors ${
      turn.error
        ? 'border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20'
        : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
    }`}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={!hasContent}
        className="w-full text-left px-4 py-3 flex items-start gap-3 disabled:cursor-default"
      >
        <span className="shrink-0 mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          {run.index}
        </span>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-2">
            <CompetitorBadges matches={turn.competitors} />
            {hasContent && (
              <span className="ml-auto shrink-0 text-xs text-zinc-400">{open ? '▲' : '▼'}</span>
            )}
          </div>

          {turn.error ? (
            <p className="text-xs text-red-600 dark:text-red-400">{turn.error}</p>
          ) : firstSentence ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">{firstSentence}</p>
          ) : (
            <p className="text-xs text-zinc-400">No content returned.</p>
          )}
        </div>
      </button>

      {open && hasContent && (
        <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 pb-4 pt-3">
          <Markdown
            content={turn.markdown}
            highlightTerms={turn.competitors.filter(m => m.foundInText).map(m => m.term)}
          />
          {turn.references.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Sources</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {turn.references.map((r, i) => (
                  <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-start gap-2 rounded-lg border border-zinc-200 p-2 text-xs transition-colors hover:border-blue-300 dark:border-zinc-700">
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
          )}
        </div>
      )}
    </div>
  )
}
