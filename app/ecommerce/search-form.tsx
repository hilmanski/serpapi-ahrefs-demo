'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function EcommerceForm({ defaultQuery }: { defaultQuery?: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const query = ((new FormData(e.currentTarget).get('query')) as string).trim()
    startTransition(() => router.push(`/ecommerce?q=${encodeURIComponent(query)}`))
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="search"
        name="query"
        defaultValue={defaultQuery}
        placeholder="Search for a product…"
        required
        autoFocus
        className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
      >
        {isPending ? 'Searching…' : 'Search'}
      </button>
    </form>
  )
}
