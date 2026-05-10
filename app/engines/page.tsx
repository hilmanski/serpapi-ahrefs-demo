import { searchAll } from './actions'
import EnginesSearchForm from './search-form'
import GoogleResults from './results/google'
import NewsResults from './results/news'
import YoutubeResults from './results/youtube'
import TrendsResults from './results/trends'

function Card({
  title,
  icon,
  error,
  children,
}: {
  title: string
  icon: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
      </div>
      {error
        ? <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
        : children}
    </div>
  )
}

export default async function EnginesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const data = q?.trim() ? await searchAll(q.trim()) : null

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Multi-Engine Search
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Google · News · YouTube · Trends — all at once, powered by{' '}
            <a
              href="https://serpapi.com?utm_source=ahrefs_evolve"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              SerpApi
            </a>
          </p>
        </header>

        <EnginesSearchForm defaultQuery={q} />

        {!data && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Enter a query above to search across all engines simultaneously.
          </p>
        )}

        {data && (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <Card title="Google Search" icon="🔍" error={data.googleError}>
              <GoogleResults data={data.google!} />
            </Card>

            <Card title="Google News" icon="📰" error={data.newsError}>
              <NewsResults data={data.news!} />
            </Card>

            <Card title="YouTube" icon="▶️" error={data.youtubeError}>
              <YoutubeResults data={data.youtube!} />
            </Card>

            <Card title="Google Trends" icon="📈" error={data.trendsError}>
              <TrendsResults data={data.trends!} />
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
