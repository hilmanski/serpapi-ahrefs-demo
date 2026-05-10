import Link from 'next/link'
import { searchEcommerce, type PlatformResult, type ProductResult } from './actions'
import EcommerceForm from './search-form'

const PLATFORM_STYLES = {
  amazon:          { badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-900' },
  ebay:            { badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',         border: 'border-blue-200 dark:border-blue-900' },
  google_shopping: { badge: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',     border: 'border-green-200 dark:border-green-900' },
}

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} className={`h-3 w-3 ${i < full ? 'text-amber-400' : i === full && half ? 'text-amber-300' : 'text-zinc-200 dark:text-zinc-700'}`}
          fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  )
}

function ProductCard({ product, platform }: { product: ProductResult; platform: string }) {
  const href = platform === 'amazon' && product.asin
    ? `/ecommerce/amazon/${product.asin}`
    : product.link
  const isInternal = platform === 'amazon' && !!product.asin
  const Wrapper = isInternal ? Link : 'a'
  const extraProps = isInternal ? {} : { target: '_blank', rel: 'noopener noreferrer' }

  return (
    <Wrapper
      href={href}
      {...(extraProps as any)}
      className="group flex gap-3 rounded-xl border border-zinc-100 bg-white p-3 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      {product.thumbnail ? (
        <img
          src={product.thumbnail}
          alt=""
          className="h-16 w-16 shrink-0 rounded-lg object-contain bg-zinc-50 dark:bg-zinc-800"
        />
      ) : (
        <div className="h-16 w-16 shrink-0 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
      )}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium text-zinc-800 group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
          {product.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {product.price && (
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{product.price}</span>
          )}
          {product.condition && (
            <span className="text-xs text-zinc-400">{product.condition}</span>
          )}
        </div>
        {product.rating != null && (
          <div className="mt-1 flex items-center gap-1.5">
            <Stars rating={product.rating} />
            <span className="text-xs text-zinc-400">
              {product.rating.toFixed(1)}
              {product.reviews != null && ` (${product.reviews.toLocaleString()})`}
            </span>
          </div>
        )}
        {product.source && (
          <p className="mt-0.5 text-xs text-zinc-400 truncate">{product.source}</p>
        )}
      </div>
    </Wrapper>
  )
}

function PlatformColumn({ platform }: { platform: PlatformResult }) {
  const style = PLATFORM_STYLES[platform.platform]
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style.badge}`}>
          {platform.label}
        </span>
        {platform.inspectUrl && (
          <a href={platform.inspectUrl} target="_blank" rel="noopener noreferrer"
            className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors flex items-center gap-1">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Inspect
          </a>
        )}
      </div>

      {platform.error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {platform.error}
        </div>
      ) : platform.results.length === 0 ? (
        <p className="text-sm text-zinc-400">No results found.</p>
      ) : (
        <div className="space-y-2">
          {platform.results.map((product, i) => (
            <ProductCard key={i} product={product} platform={platform.platform} />
          ))}
        </div>
      )}
    </div>
  )
}

export default async function EcommercePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const result = q?.trim() ? await searchEcommerce(q.trim()) : null

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 mb-4">
            ✦ Ecommerce Research
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Multi-Platform Product Search
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Search Amazon, eBay, and Google Shopping in parallel — powered by{' '}
            <a href="https://serpapi.com?utm_source=ahrefs_evolve" target="_blank" rel="noopener noreferrer"
              className="font-medium text-orange-600 hover:underline dark:text-orange-400">
              SerpApi
            </a>
          </p>
        </header>

        <EcommerceForm defaultQuery={q} />

        {!result && (
          <p className="mt-16 text-center text-sm text-zinc-400">
            Enter a product name to compare results across platforms.
          </p>
        )}

        {result && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {result.platforms.map((platform) => (
              <PlatformColumn key={platform.platform} platform={platform} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
