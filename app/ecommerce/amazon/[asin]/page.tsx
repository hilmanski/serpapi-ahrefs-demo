import Link from 'next/link'
import { fetchAmazonProduct } from './actions'

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} className={`h-4 w-4 ${i < full ? 'text-amber-400' : i === full && half ? 'text-amber-300' : 'text-zinc-200 dark:text-zinc-700'}`}
          fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  )
}

export default async function AmazonProductPage({
  params,
}: {
  params: Promise<{ asin: string }>
}) {
  const { asin } = await params
  const { product, error } = await fetchAmazonProduct(asin)

  return (
    <div className="min-h-full bg-white dark:bg-zinc-950">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/ecommerce"
            className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to search
          </Link>
          {product?.inspectUrl && (
            <a href={product.inspectUrl} target="_blank" rel="noopener noreferrer"
              className="ml-auto flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Inspect on SerpApi
            </a>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        )}

        {product && (
          <div className="space-y-8">
            {/* Hero */}
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div className="flex flex-col gap-3">
                {product.thumbnail && (
                  <img src={product.thumbnail} alt={product.title}
                    className="w-full max-h-80 object-contain rounded-2xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900" />
                )}
                {product.images && product.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {product.images.slice(0, 6).map((src, i) => (
                      <img key={i} src={src} alt=""
                        className="h-14 w-14 shrink-0 rounded-lg border border-zinc-100 bg-zinc-50 object-contain p-1 dark:border-zinc-800 dark:bg-zinc-900" />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  {product.brand && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400 mb-1">
                      {product.brand}
                    </p>
                  )}
                  <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 leading-snug">
                    {product.title}
                  </h1>
                </div>

                {product.rating != null && (
                  <div className="flex items-center gap-2">
                    <Stars rating={product.rating} />
                    <span className="text-sm text-zinc-500">
                      {product.rating.toFixed(1)}
                      {product.reviews != null && ` · ${product.reviews.toLocaleString()} reviews`}
                    </span>
                  </div>
                )}

                {product.price && (
                  <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{product.price}</p>
                )}

                {product.availability && (
                  <p className={`text-sm font-medium ${product.availability.toLowerCase().includes('in stock') ? 'text-green-600 dark:text-green-400' : 'text-zinc-500'}`}>
                    {product.availability}
                  </p>
                )}

                <a href={`https://www.amazon.com/dp/${asin}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 transition-colors">
                  View on Amazon
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>

                <p className="text-xs text-zinc-400">ASIN: {asin}</p>
              </div>
            </div>

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  Features
                </h2>
                <ul className="space-y-2">
                  {product.features.map((f, i) => (
                    <li key={i} className="flex gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Description */}
            {product.description && (
              <div>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  Description
                </h2>
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{product.description}</p>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  Specifications
                </h2>
                <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                      {Object.entries(product.specifications).map(([key, val]) => (
                        <tr key={key}>
                          <td className="px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 w-2/5 bg-zinc-50 dark:bg-zinc-900">{key}</td>
                          <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
