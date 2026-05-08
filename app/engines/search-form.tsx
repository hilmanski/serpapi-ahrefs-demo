'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function EnginesSearchForm({ defaultQuery }: { defaultQuery?: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const query = new FormData(e.currentTarget).get('query') as string
    startTransition(() => {
      router.push(`/engines?q=${encodeURIComponent(query)}`)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="search"
        name="query"
        defaultValue={defaultQuery}
        placeholder="Search across all engines…"
        className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-blue-400 dark:focus:ring-blue-900"
        autoFocus
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
      >
        {isPending ? 'Searching…' : 'Search all'}
      </button>
    </form>
  )
}
