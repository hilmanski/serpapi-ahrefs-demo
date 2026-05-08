'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const links = [
  { href: '/', label: 'Google Search' },
  { href: '/engines', label: 'Multi-Engine' },
  { href: '/ai-overview', label: 'AI Overview' },
  { href: '/ai-mode', label: 'AI Mode' },
  { href: '/ai-mode-bulk', label: 'Bulk AI Mode' },
  { href: '/serp-map', label: 'SERP Map' },
  { href: '/brand-visibility', label: 'Brand Visibility' },
  { href: '/ecommerce', label: 'Ecommerce' },
  { href: '/travel', label: 'Travel' },
]

export default function Nav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const navLinks = links.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        pathname === href
          ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50'
          : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50'
      }`}
    >
      {label}
    </Link>
  ))

  return (
    <>
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex w-52 shrink-0 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 fixed top-0 left-0 h-full z-20 px-3 py-6">
        <span className="mb-6 px-3 text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
          SerpApi<br />× Ahrefs Demo
        </span>
        <nav className="flex flex-col gap-0.5">
          {navLinks}
        </nav>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-20 flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">SerpApi × Ahrefs Demo</span>
        <button
          onClick={() => setOpen((o) => !o)}
          className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          aria-label="Toggle menu"
        >
          {open ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <>
          <div
            className="md:hidden fixed inset-0 z-30 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <aside className="md:hidden fixed top-0 left-0 h-full w-60 z-40 flex flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 px-3 py-6">
            <span className="mb-6 px-3 text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
              SerpApi<br />× Ahrefs Demo
            </span>
            <nav className="flex flex-col gap-0.5">
              {navLinks}
            </nav>
          </aside>
        </>
      )}
    </>
  )
}
