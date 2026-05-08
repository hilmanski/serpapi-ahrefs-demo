'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

export default function BrandVisibilityForm({
  defaultQuery,
  defaultBrand,
}: {
  defaultQuery?: string
  defaultBrand?: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const query = (fd.get('query') as string).trim()
    const brand = (fd.get('brand') as string).trim()
    const params = new URLSearchParams({ q: query, brand })
    startTransition(() => router.push(`/brand-visibility?${params}`))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="search"
          name="query"
          defaultValue={defaultQuery}
          placeholder="Search query…"
          required
          className="flex-1 rounded-full border border-zinc-300 px-5 py-3 text-base text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          autoFocus
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
        >
          {isPending ? 'Checking…' : 'Check'}
        </button>
      </div>
      <input
        type="text"
        name="brand"
        defaultValue={defaultBrand}
        placeholder="Your brand or domain (e.g. ahrefs.com)"
        required
        className="w-full rounded-full border border-zinc-200 px-5 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
    </form>
  )
}
