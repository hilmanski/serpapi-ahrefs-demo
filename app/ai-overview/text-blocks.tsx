import type { TextBlock, Reference } from './actions'
import { MultiHighlighted } from './highlight'

function RefBadge({ index }: { index: number }) {
  return (
    <sup className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded bg-violet-100 px-1 text-[10px] font-semibold text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
      {index}
    </sup>
  )
}

function Block({ block, refs, brands }: { block: TextBlock; refs: Reference[]; brands: string[] }) {
  switch (block.type) {
    case 'heading':
      return (
        <h3 className="mt-4 mb-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <MultiHighlighted text={block.snippet} terms={brands} />
        </h3>
      )

    case 'paragraph':
      return (
        <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          <MultiHighlighted text={block.snippet} terms={brands} />
          {block.reference_indexes?.map((idx) => <RefBadge key={idx} index={idx} />)}
        </p>
      )

    case 'list':
      return (
        <ul className="space-y-2 my-2">
          {block.list.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
              <span>
                {item.title && (
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    <MultiHighlighted text={item.title} terms={brands} />{' '}
                  </span>
                )}
                {item.snippet && <MultiHighlighted text={item.snippet} terms={brands} />}
                {item.reference_indexes?.map((idx) => <RefBadge key={idx} index={idx} />)}
                {item.text_blocks?.map((b, j) => <Block key={j} block={b} refs={refs} brands={brands} />)}
              </span>
            </li>
          ))}
        </ul>
      )

    case 'expandable':
      return (
        <details className="my-2 rounded-lg border border-zinc-200 dark:border-zinc-700">
          <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 list-none flex items-center justify-between">
            <MultiHighlighted text={block.title} terms={brands} />
            <span className="text-zinc-400 transition-transform [[open]_&]:rotate-180">▾</span>
          </summary>
          <div className="px-4 pb-3 space-y-2">
            {block.text_blocks.map((b, i) => <Block key={i} block={b} refs={refs} brands={brands} />)}
          </div>
        </details>
      )

    case 'comparison':
      return (
        <div className="my-3 overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50">
                <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 dark:text-zinc-400" />
                {block.product_labels.map((label, i) => (
                  <th key={i} className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    <MultiHighlighted text={label} terms={brands} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {block.comparison.map((row, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    <MultiHighlighted text={row.feature} terms={brands} />
                  </td>
                  {row.values.map((val, j) => (
                    <td key={j} className="px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300">
                      <MultiHighlighted text={val} terms={brands} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )

    default:
      return null
  }
}

export default function TextBlocks({
  blocks,
  refs,
  brands = [],
}: {
  blocks: TextBlock[]
  refs: Reference[]
  brands?: string[]
}) {
  return (
    <div className="space-y-1.5">
      {blocks.map((block, i) => <Block key={i} block={block} refs={refs} brands={brands} />)}
    </div>
  )
}
