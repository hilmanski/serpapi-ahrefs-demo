'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

const EXAMPLES = [
  'Fly from London to Tokyo next month for 10 days, hotels near Shinjuku',
  'Weekend trip from NYC to Miami, hotels on South Beach',
  'One way flight from SFO to Bangkok in July, find hotels downtown',
]

export default function TravelForm({
  defaultQuery,
  defaultBudget,
}: {
  defaultQuery?: string
  defaultBudget?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const query = (fd.get('query') as string).trim()
    const budget = (fd.get('budget') as string).trim()
    const params = new URLSearchParams({ q: query })
    if (budget) params.set('budget', budget)
    startTransition(() => router.push(`/travel?${params}`))
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            name="query"
            defaultValue={defaultQuery}
            placeholder="e.g. Fly from NYC to Paris next week for 5 days…"
            required
            autoFocus
            className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-600 disabled:opacity-50"
          >
            {isPending ? 'Searching…' : 'Search'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="pl-2 text-sm text-zinc-400">$</span>
          <input
            type="number"
            name="budget"
            defaultValue={defaultBudget}
            placeholder="Total budget in USD (optional) — get AI recommendation"
            min={0}
            className="flex-1 rounded-full border border-zinc-200 px-4 py-2 text-sm text-zinc-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </div>
      </form>
      {!defaultQuery && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => startTransition(() => router.push(`/travel?q=${encodeURIComponent(ex)}`))}
              className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-500 hover:border-sky-300 hover:text-sky-600 transition-colors dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-sky-700 dark:hover:text-sky-400"
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
