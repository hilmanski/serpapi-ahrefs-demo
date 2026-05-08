'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function BulkAIModeForm({
  defaultQuery,
  defaultCompetitors,
  defaultCount,
}: {
  defaultQuery?: string
  defaultCompetitors?: string
  defaultCount?: number
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const query = (fd.get('query') as string).trim()
    const competitors = (fd.get('competitors') as string).trim()
    const count = (fd.get('count') as string).trim()
    const params = new URLSearchParams({ q: query })
    if (competitors) params.set('competitors', competitors)
    if (count) params.set('count', count)
    startTransition(() => router.push(`/ai-mode-bulk?${params}`))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="search"
          name="query"
          defaultValue={defaultQuery}
          placeholder="Search query…"
          className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          autoFocus
        />
        <select
          name="count"
          defaultValue={defaultCount ?? 5}
          className="rounded-full border border-zinc-300 px-4 py-3 text-sm text-zinc-700 outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        >
          {[3, 5, 10].map((n) => (
            <option key={n} value={n}>×{n}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? 'Running…' : 'Run'}
        </button>
      </div>
      <input
        type="text"
        name="competitors"
        defaultValue={defaultCompetitors}
        placeholder="Track brands / URLs, comma-separated (e.g. Ahrefs, semrush.com, Moz)"
        className="w-full rounded-full border border-zinc-200 px-5 py-2 text-sm text-zinc-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
    </form>
  )
}
