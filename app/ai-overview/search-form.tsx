'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function AISearchForm({
  defaultQuery,
  defaultCompetitors,
}: {
  defaultQuery?: string
  defaultCompetitors?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const query = fd.get('query') as string
    const competitors = (fd.get('competitors') as string).trim()
    const params = new URLSearchParams({ q: query })
    if (competitors) params.set('competitors', competitors)
    startTransition(() => router.push(`/ai-overview?${params}`))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-2">
        <input
          type="search"
          name="query"
          defaultValue={defaultQuery}
          placeholder="Ask something…"
          className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-violet-400 dark:focus:ring-violet-900"
          autoFocus
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:opacity-60 dark:bg-violet-500 dark:hover:bg-violet-600"
        >
          {isPending ? 'Searching…' : 'Ask'}
        </button>
      </div>
      <input
        type="text"
        name="competitors"
        defaultValue={defaultCompetitors}
        placeholder="Track brands / URLs, comma-separated (e.g. Ahrefs, semrush.com, Moz)"
        className="w-full rounded-full border border-zinc-200 px-5 py-2 text-sm text-zinc-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
    </form>
  )
}
