'use client'

import { useState } from 'react'
import type { SerpElement, ElementType, PixelPositionData } from './actions'

const TYPE_STYLES: Record<ElementType, { bg: string; border: string; label: string; legend: string }> = {
  organic:    { bg: 'bg-blue-400/70',   border: 'border-blue-500',   label: 'text-blue-900',   legend: 'bg-blue-400' },
  ad:         { bg: 'bg-amber-400/70',  border: 'border-amber-500',  label: 'text-amber-900',  legend: 'bg-amber-400' },
  ai_overview:{ bg: 'bg-violet-400/70', border: 'border-violet-500', label: 'text-violet-900', legend: 'bg-violet-400' },
  answer_box: { bg: 'bg-orange-400/70', border: 'border-orange-500', label: 'text-orange-900', legend: 'bg-orange-400' },
  local:      { bg: 'bg-green-400/70',  border: 'border-green-500',  label: 'text-green-900',  legend: 'bg-green-400' },
  video:      { bg: 'bg-red-400/70',    border: 'border-red-500',    label: 'text-red-900',    legend: 'bg-red-400' },
  shopping:   { bg: 'bg-pink-400/70',   border: 'border-pink-500',   label: 'text-pink-900',   legend: 'bg-pink-400' },
  other:      { bg: 'bg-zinc-400/70',   border: 'border-zinc-500',   label: 'text-zinc-900',   legend: 'bg-zinc-400' },
}

const TYPE_LABELS: Record<ElementType, string> = {
  organic:    'Organic',
  ad:         'Ad',
  ai_overview:'AI Overview',
  answer_box: 'Answer Box',
  local:      'Local Pack',
  video:      'Video',
  shopping:   'Shopping',
  other:      'Other',
}

const FOLD_PX = 768

export default function SerpCanvas({
  data,
  domain,
}: {
  data: PixelPositionData
  domain?: string
}) {
  const [hovered, setHovered] = useState<SerpElement | null>(null)
  const [withScreenshot, setWithScreenshot] = useState(false)
  const { viewport, elements } = data
  const showScreenshot = withScreenshot && Boolean(data.screenshot)

  // The canvas renders at a fixed display width; everything is scaled proportionally
  const DISPLAY_WIDTH = 680
  const scale = DISPLAY_WIDTH / viewport.width
  const foldY = Math.round(FOLD_PX * scale)

  // Total visual bounds = full screenshot/page bounds plus any extracted elements
  const pageBottom = elements.reduce((max, el) => Math.max(max, el.rect.y + el.rect.height), viewport.height)
  const pageRight = elements.reduce((max, el) => Math.max(max, el.rect.x + el.rect.width), viewport.width)
  const visualBottom = Math.max(pageBottom, data.screenshotSize?.height ?? 0)
  const visualRight = Math.max(pageRight, data.screenshotSize?.width ?? 0)
  const totalDisplayHeight = Math.round(visualBottom * scale)
  const totalDisplayWidth = Math.round(visualRight * scale)

  const presentTypes = [...new Set(elements.map((e) => e.type))] as ElementType[]

  function matchesDomain(el: SerpElement) {
    if (!domain || !el.link) return false
    try {
      const elHost = new URL(el.link).hostname.replace(/^www\./, '')
      const targetHost = domain.replace(/^www\./, '').replace(/^https?:\/\//, '')
      return elHost === targetHost || elHost.includes(targetHost)
    } catch {
      return el.link.includes(domain)
    }
  }

  return (
    <div className="space-y-4">
      {/* Metrics bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-400 mb-1">Viewport</p>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{viewport.width} × {viewport.height}px</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-400 mb-1">Page height</p>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{pageBottom}px</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs text-zinc-400 mb-1">Elements</p>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{elements.length}</p>
        </div>
      </div>

      {/* View toggle */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">SERP view</p>
          <p className="text-xs text-zinc-400">
            {data.screenshot ? 'Toggle the raw position map or overlay it on top of the X-Ray screenshot.' : 'X-Ray screenshot is unavailable for this response.'}
          </p>
        </div>
        <button
          type="button"
          disabled={!data.screenshot}
          onClick={() => setWithScreenshot((v) => !v)}
          className="shrink-0 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-700"
        >
          {showScreenshot ? 'Rect only' : 'With Page Rendering'}
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {presentTypes.map((type) => (
          <span key={type} className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <span className={`h-3 w-3 rounded-sm ${TYPE_STYLES[type].legend}`} />
            {TYPE_LABELS[type]}
          </span>
        ))}
        {domain && (
          <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="h-3 w-3 rounded-sm bg-yellow-300 ring-2 ring-yellow-500" />
            Your domain
          </span>
        )}
        <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="h-px w-6 border-t-2 border-dashed border-red-400" />
          Fold ({FOLD_PX}px)
        </span>
      </div>

      {/* Canvas */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <div
          className="relative bg-white dark:bg-zinc-950 mx-auto"
          style={{ width: totalDisplayWidth, height: totalDisplayHeight }}
        >
          {/* Captured X-Ray screenshot */}
          {showScreenshot && data.screenshot && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.screenshot}
              alt={`${data.query} X-Ray SERP screenshot`}
              className="absolute left-0 top-0 bg-white"
              style={{
                width: Math.round((data.screenshotSize?.width ?? viewport.width) * scale),
                height: Math.round((data.screenshotSize?.height ?? visualBottom) * scale),
                maxWidth: 'none',
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Fold line */}
          {foldY <= totalDisplayHeight && (
            <div
              className="absolute left-0 right-0 z-10 border-t-2 border-dashed border-red-400 pointer-events-none"
              style={{ top: foldY }}
            >
              <span className="absolute right-1 -top-5 text-[10px] font-medium text-red-500 bg-white dark:bg-zinc-950 px-1">
                fold
              </span>
            </div>
          )}

          {/* Elements */}
          {elements.map((el, i) => {
            const s = TYPE_STYLES[el.type]
            const isDomain = matchesDomain(el)
            const overlayShadow = showScreenshot
              ? isDomain
                ? '0 0 0 2px rgba(0,0,0,0.9), 0 0 0 6px rgba(250,204,21,0.98), 0 0 0 9px rgba(0,0,0,0.75), 0 3px 12px rgba(0,0,0,0.45)'
                : '0 0 0 1px rgba(255,255,255,0.95), 0 0 0 3px rgba(0,0,0,0.72), 0 2px 8px rgba(0,0,0,0.28)'
              : undefined
            const labelClass = showScreenshot
              ? 'mx-1 mt-1 inline-block max-w-[calc(100%-0.5rem)] rounded bg-black/75 px-1.5 py-0.5 text-white shadow-sm opacity-0 transition-opacity group-hover:opacity-100'
              : s.label
            return (
              <div
                key={i}
                className={`group absolute z-20 cursor-pointer transition-opacity hover:z-30 hover:opacity-100 ${showScreenshot ? `border-2 bg-transparent opacity-100 ${isDomain ? 'border-yellow-300' : s.border}` : `border opacity-80 ${s.bg} ${s.border}`} ${isDomain && !showScreenshot ? 'ring-4 ring-yellow-300 ring-offset-2 ring-offset-black opacity-100' : ''}`}
                style={{
                  left: Math.round(el.rect.x * scale),
                  top: Math.round(el.rect.y * scale),
                  width: Math.max(Math.round(el.rect.width * scale), 2),
                  height: Math.max(Math.round(el.rect.height * scale), 4),
                  boxShadow: overlayShadow,
                }}
                onMouseEnter={() => setHovered(el)}
                onMouseLeave={() => setHovered(null)}
              >
                {Math.round(el.rect.height * scale) > 16 && (
                  <span className={`block truncate text-[10px] font-semibold leading-tight ${labelClass}`}>
                    {isDomain ? '★ ' : ''}{el.label}
                  </span>
                )}
                {(el.type === 'organic' || el.type === 'ai_overview') && el.link && Math.round(el.rect.height * scale) > 28 && (
                  <span className={`block truncate text-[9px] leading-tight ${showScreenshot ? 'mx-1 mt-0.5 inline-block max-w-[calc(100%-0.5rem)] rounded bg-white/90 px-1 text-black opacity-0 shadow-sm transition-opacity group-hover:opacity-100' : `px-1 opacity-80 ${s.label}`}`}>
                    {el.link}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Tooltip / detail panel */}
      {hovered && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2 mb-1">
            <span className={`h-3 w-3 rounded-sm ${TYPE_STYLES[hovered.type].legend}`} />
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{TYPE_LABELS[hovered.type]}</span>
            {hovered.position && <span className="text-zinc-400 text-xs">#{hovered.position}</span>}
          </div>
          <p className="text-zinc-700 dark:text-zinc-300 truncate">{hovered.label}</p>
          {hovered.link && (
            <a href={hovered.link} target="_blank" rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline dark:text-blue-400 truncate block mt-0.5">
              {hovered.link}
            </a>
          )}
          <p className="mt-1.5 text-xs text-zinc-400">
            x: {hovered.rect.x} · y: {hovered.rect.y} · {hovered.rect.width}×{hovered.rect.height}px
            {hovered.rect.y < FOLD_PX
              ? <span className="ml-2 text-green-600 font-medium">above fold ✓</span>
              : <span className="ml-2 text-red-500 font-medium">below fold</span>
            }
          </p>
        </div>
      )}
    </div>
  )
}
