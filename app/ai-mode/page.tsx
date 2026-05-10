import AIChat from './chat'

export default function AIModePage() {
  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 mb-4">
            ✦ AI Mode
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Google AI Mode
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Multi-turn AI search powered by{' '}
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

        <AIChat />
      </div>
    </div>
  )
}
