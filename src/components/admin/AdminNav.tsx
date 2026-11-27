'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function AdminNav({ newInquiries, isAdmin }: { newInquiries: number; isAdmin: boolean }) {
  const pathname = usePathname()
  const items = [
    { href: '/admin', label: 'Dashboard', exact: true },
    { href: '/admin/inquiries', label: 'Inquiries', badge: newInquiries },
    { href: '/admin/properties', label: 'Listings' },
    { href: '/admin/developments', label: 'Developments' },
    ...(isAdmin ? [{ href: '/admin/settings', label: 'Site settings' }] : []),
    { href: '/admin/account', label: 'My account' },
  ]
  return (
    <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:px-3 lg:pb-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map((i) => {
          const active = i.exact ? pathname === i.href : pathname.startsWith(i.href)
          return (
            <li key={i.href}>
              <Link href={i.href} aria-current={active ? 'page' : undefined} className={`flex items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm ${active ? 'bg-mint font-semibold text-bronze' : 'text-ink hover:bg-sand'}`}>
                {i.label}
                {i.badge ? <span className="rounded-full bg-honey-soft px-2 text-xs font-semibold text-honey-deep">{i.badge}</span> : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
