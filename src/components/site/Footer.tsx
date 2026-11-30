import Link from 'next/link'
import type { PublicSettings } from '@/lib/queries/settings'
import { telHref, whatsappHref } from '@/lib/format'

export function Footer({ settings, areas = [] }: { settings: PublicSettings; areas?: { name: string; slug: string }[] }) {
  const year = new Date().getFullYear()
  const realtorTel = telHref(settings.phone)
  const realtorWa = whatsappHref(settings.whatsapp)
  const social = Object.entries(settings.social ?? {}).filter(([, url]) => typeof url === 'string' && url.startsWith('https://'))
  return (
    <footer className="border-t border-line bg-sand text-ink">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <p className="font-display text-3xl text-charcoal">{settings.brandName}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink">
            {settings.brandName} is a real estate agent for {settings.developerName} in Addis Ababa, selling apartments and commercial shops in its developments.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone">{settings.relationshipStatement}</p>
        </div>

        {areas.length ? (
          <nav aria-label="Neighbourhoods" className="md:col-span-2">
            <p className="font-semibold text-charcoal"><Link href="/areas" className="link-underline">Neighbourhoods</Link></p>
            <ul className="mt-5 space-y-3 text-sm">
              {areas.map((a) => (
                <li key={a.slug}><Link className="link-underline" href={`/areas/${a.slug}`}>Homes in {a.name}</Link></li>
              ))}
            </ul>
          </nav>
        ) : null}

        <nav aria-label="Footer" className="md:col-span-2">
          <p className="font-semibold text-charcoal">Explore</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link className="link-underline" href="/properties">All properties</Link></li>
            <li><Link className="link-underline" href="/properties?type=apartment">Apartments</Link></li>
            <li><Link className="link-underline" href="/properties?type=shop">Commercial shops</Link></li>
            <li><Link className="link-underline" href="/developments">Developments</Link></li>
            <li><Link className="link-underline" href="/about">About &amp; process</Link></li>
            <li><Link className="link-underline" href="/contact?type=viewing">Book a viewing</Link></li>
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="font-semibold text-charcoal">Contact</p>
          <ul className="mt-5 space-y-3 text-sm">
            {settings.realtorName ? <li className="text-charcoal">{settings.realtorName}</li> : null}
            {realtorTel ? <li><a className="link-underline" href={realtorTel}>{settings.phone}</a></li> : null}
            {realtorWa ? <li><a className="link-underline" href={realtorWa} rel="noopener noreferrer" target="_blank">WhatsApp</a></li> : null}
            {settings.email ? <li><a className="link-underline" href={`mailto:${settings.email}`}>{settings.email}</a></li> : null}
            <li><Link className="link-underline" href="/contact">Send an inquiry</Link></li>
          </ul>
          {settings.developerAddress || settings.developerHotline || settings.developerPhone ? (
            <div className="mt-8 border-t border-line pt-6 text-xs leading-relaxed text-stone">
              <p className="font-semibold text-ink">{settings.developerName} sales office</p>
              {settings.developerAddress ? <p className="mt-2">{settings.developerAddress}</p> : null}
              <p className="mt-1">
                {settings.developerHotline ? <>Hotline <a className="link-underline" href={telHref(settings.developerHotline) ?? undefined}>{settings.developerHotline}</a></> : null}
                {settings.developerPhone ? <> · <a className="link-underline" href={telHref(settings.developerPhone) ?? undefined}>{settings.developerPhone}</a></> : null}
              </p>
            </div>
          ) : null}
          {social.length ? (
            <ul className="mt-6 flex flex-wrap gap-4 text-sm font-semibold capitalize">
              {social.map(([name, url]) => (
                <li key={name}><a className="link-underline" href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {/* Large wordmark closes every page. Decorative (the brand name is already announced in the header), so it is
          drawn as generated content: not read aloud, not selectable, and not text that contrast rules apply to. */}
      <div className="container-page overflow-hidden" aria-hidden>
        <div
          data-wordmark={settings.brandName}
          className="-mb-[0.18em] whitespace-nowrap font-display text-[clamp(4rem,15vw,13rem)] leading-none tracking-[-0.02em] text-[#d9e1db] before:content-[attr(data-wordmark)]"
        />
      </div>

      <div className="border-t border-line bg-ivory">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-stone md:flex-row md:items-center md:justify-between">
          <p>© {year} {settings.brandName}. Property information is provided by {settings.developerName} and may change; confirm all details before purchase.</p>
          <ul className="flex gap-6">
            <li><Link className="link-underline" href="/privacy">Privacy</Link></li>
            <li><Link className="link-underline" href="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
