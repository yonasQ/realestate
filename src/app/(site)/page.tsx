import type { Metadata } from 'next'
import Link from 'next/link'
import { PropertyCard } from '@/components/property/PropertyCard'
import { QuickSearch } from '@/components/property/QuickSearch'
import { InquirySection } from '@/components/inquiry/InquirySection'
import { Icon } from '@/components/ui/Icon'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { BUILDING_TYPE_LABELS } from '@/lib/domain'
import { formatRange } from '@/lib/format'
import { getFeaturedListings, getListingFacets, getPublicDevelopments } from '@/lib/queries/catalog'
import { getSettings } from '@/lib/queries/settings'
import { BUYING_STEPS } from '@/lib/content/buying-steps'
import { areaSlug } from '@/lib/content/areas'
import { pageMetadata } from '@/lib/seo/metadata'
import { DEVELOPER_ALIASES, keywords, withDeveloper } from '@/lib/content/search-terms'
import { jsonLd } from '@/lib/seo/site'


export async function generateMetadata(): Promise<Metadata> {
  const [s, facets] = await Promise.all([getSettings(), getListingFacets()])
  const developer = s.developerName.replace(/ Properties$/, '')
  const title = `${developer} Real Estate apartments & shops for sale in Addis Ababa | ${s.brandName}`
  const areas = facets.areas.map((a) => a.value)
  const areaList = areas.length > 1 ? `${areas.slice(0, -1).join(', ')} and ${areas.at(-1)}` : areas.join('')
  const description = `Apartments and commercial shops for sale in ${s.developerName} (${developer} Real Estate) developments in ${areaList}, Addis Ababa. Compare sizes, finishing and delivery dates, ask about payment plans, or book a site viewing.`
  const kw = keywords(
    [...DEVELOPER_ALIASES],
    withDeveloper(s.developerName, 'apartments'),
    withDeveloper(s.developerName, 'apartment for sale'),
    withDeveloper(s.developerName, 'shops for sale'),
    withDeveloper(s.developerName, 'payment plan'),
    areas.map((a) => `${developer} ${a}`),
    ['apartments for sale in Addis Ababa', 'real estate Addis Ababa', 'commercial shop for sale Addis Ababa'],
  )
  return pageMetadata({ title, description, path: '/', siteName: s.brandName, image: s.heroImage, keywords: kw })
}

export default async function HomePage() {
  const [settings, facets, featured, developments] = await Promise.all([
    getSettings(),
    getListingFacets(),
    getFeaturedListings(6),
    getPublicDevelopments(),
  ])
  // The hero photo is the admin's chosen image, else the first featured development, which the card then names.
  const spotlightDev = developments.find((d) => d.featured && d.cover) ?? developments.find((d) => d.cover) ?? null
  const heroImage = settings.heroImage ?? spotlightDev?.cover ?? null
  const spotlight = settings.heroImage ? null : spotlightDev
  const showcase = developments.filter((d) => d.featured && d.cover).slice(0, 4)
  const shopCount = facets.types.find((t) => t.value === 'shop')?.count ?? 0
  // One representative photo per neighbourhood, taken from a development in that area.
  const areaCover = new Map<string, NonNullable<(typeof developments)[number]['cover']>>()
  for (const d of developments) if (d.cover && !areaCover.has(d.area)) areaCover.set(d.area, d.cover)
  const bedLabel = (n: number) => (n === 1 ? 'One-bedroom' : n === 2 ? 'Two-bedroom' : n === 3 ? 'Three-bedroom' : `${n}-bedroom`)

  return (
    <>
      {/* Hero: editorial split. Headline and actions on the light canvas, one tall building photo beside them,
          and the search docked underneath (a phone gets two direct actions instead of a four-field form). */}
      <section className="container-page pb-16 pt-28 md:pb-24 md:pt-36" aria-labelledby="hero-heading">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="reveal inline-flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-2 pr-4 text-sm text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-mint text-bronze"><Icon name="pin" size={14} /></span>
              {settings.developerName} developments in Addis Ababa
            </p>
            <h1 id="hero-heading" className="reveal reveal-delay-1 mt-6 text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[5.6rem]">
              {settings.heroHeadline}
            </h1>
            {settings.heroSubheadline ? (
              <p className="reveal reveal-delay-2 mt-6 max-w-lg text-lg leading-relaxed text-stone">{settings.heroSubheadline}</p>
            ) : null}
            <div className="reveal reveal-delay-2 mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/properties" className="btn btn-primary group/cta min-h-[3.4rem] pr-2 pl-6">
                Browse {facets.total} properties
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-transform group-hover/cta:translate-x-0.5"><Icon name="arrowRight" size={18} /></span>
              </Link>
              <Link href="/contact?type=viewing" className="btn btn-outline min-h-[3.4rem]">Book a site viewing</Link>
            </div>
            <dl className="reveal reveal-delay-3 mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
              {[
                [facets.total, 'listings'],
                [developments.length, 'developments'],
                [facets.areas.length, 'neighbourhoods'],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd>
                    <span className="block font-display text-4xl text-charcoal">{n}</span>
                    <span className="text-sm text-stone">{label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-6">
            <div className="rounded-media relative aspect-[4/5] bg-sand sm:aspect-[5/4] lg:aspect-[4/5] lg:max-h-[44rem] lg:w-full">
              {heroImage ? <ResponsiveImage image={heroImage} fill priority sizes="(min-width: 1024px) 45vw, 100vw" alt="" /> : null}
            </div>
            {spotlight ? (
              <Link
                href={`/developments/${spotlight.slug}`}
                className="group absolute bottom-4 left-4 right-4 flex items-center gap-4 rounded-2xl bg-paper/95 p-3 pr-4 shadow-[0_18px_40px_-20px_rgb(8_30_22/0.45)] backdrop-blur-sm sm:right-auto sm:max-w-sm md:bottom-6 md:left-6"
              >
                {spotlight.cover && spotlight.cover !== heroImage ? (
                  <span className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-xl sm:block">
                    <ResponsiveImage image={spotlight.cover} fill sizes="56px" alt="" />
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-stone">Featured development · {spotlight.area}</span>
                  <span className="block truncate font-semibold text-charcoal">{spotlight.name}</span>
                </span>
                <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-white transition-colors group-hover:bg-bronze"><Icon name="arrowRight" size={16} /></span>
              </Link>
            ) : null}
          </div>
        </div>
        <div className="reveal reveal-delay-3 mt-12 hidden md:block"><QuickSearch facets={facets} /></div>
      </section>

      {/* Featured listings, with the bedroom and shop categories as quick filters */}
      <section className="container-page py-20 md:py-28" aria-labelledby="featured-heading">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="featured-heading" className="max-w-2xl text-4xl md:text-[3.4rem]">Homes and spaces on offer now</h2>
          <Link href="/properties" className="link-underline inline-flex items-center gap-2 text-sm font-semibold">
            View all {facets.total} listings <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        <nav aria-label="Browse by category" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {facets.bedrooms.map((b) => (
              <li key={b.value}>
                <Link
                  href={`/properties?type=apartment&beds=${b.value >= 4 ? '4%2B' : b.value}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-medium text-charcoal transition-colors hover:border-bronze hover:bg-mint"
                >
                  {bedLabel(b.value)} apartments <span className="text-stone">{b.count}</span>
                </Link>
              </li>
            ))}
            {shopCount ? (
              <li>
                <Link
                  href="/properties?type=shop"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-medium text-charcoal transition-colors hover:border-bronze hover:bg-mint"
                >
                  Commercial shops <span className="text-stone">{shopCount}</span>
                </Link>
              </li>
            ) : null}
          </ul>
        </nav>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      </section>

      {/* Developments showcase */}
      {showcase.length ? (
        <section className="bg-paper py-20 md:py-28" aria-labelledby="dev-heading">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 id="dev-heading" className="text-4xl md:text-[3.4rem]">Buildings worth knowing</h2>
                <p className="mt-4 max-w-xl leading-relaxed text-stone">Every development is by {settings.developerName}. Compare locations, unit sizes and delivery estimates before you visit.</p>
              </div>
              <Link href="/developments" className="link-underline inline-flex items-center gap-2 text-sm font-semibold">
                All {developments.length} developments <Icon name="arrowRight" size={16} />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {showcase.map((d) => (
                <article key={d.slug} className="group relative">
                  <div className="img-zoom rounded-media relative aspect-[4/5] bg-sand sm:aspect-[4/3]">
                    <ResponsiveImage image={d.cover!} fill sizes="(min-width: 768px) 50vw, 100vw" alt="" />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#06221a]/85 via-[#06221a]/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-8">
                      <div className="text-white">
                        <p className="text-sm font-medium text-white/85">{d.area}, {BUILDING_TYPE_LABELS[d.buildingType].toLowerCase()}</p>
                        <h3 className="mt-1 font-display text-4xl font-normal tracking-[-0.01em] text-white md:text-5xl">
                          <Link href={`/developments/${d.slug}`} className="after:absolute after:inset-0 after:rounded-[20px]">{d.name}</Link>
                        </h3>
                      </div>
                      <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-charcoal transition-colors group-hover:bg-honey sm:flex" aria-hidden>
                        <Icon name="arrowRight" size={18} />
                      </span>
                    </div>
                  </div>
                  <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 px-1 text-sm text-stone">
                    {d.buildingConfig ? <div><dt className="sr-only">Configuration</dt><dd>{d.buildingConfig}</dd></div> : null}
                    {formatRange(d.unitSizeMin, d.unitSizeMax) ? <div><dt className="sr-only">Unit sizes</dt><dd>{formatRange(d.unitSizeMin, d.unitSizeMax)}</dd></div> : null}
                    {d.deliveryEstimate ? <div><dt className="sr-only">Delivery</dt><dd>Delivery {d.deliveryEstimate}</dd></div> : null}
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Neighbourhoods as photo tiles */}
      <section className="container-page py-20 md:py-28" aria-labelledby="areas-heading">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="areas-heading" className="text-4xl md:text-[3.4rem] lg:col-span-6">Pick the part of Addis that fits your life</h2>
          <p className="max-w-md leading-relaxed text-stone lg:col-span-5 lg:col-start-8">
            From the diplomatic quarter around Sarbet to the established streets of Piassa and the growing eastern district of Ayat.
          </p>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
          {facets.areas.map((a) => {
            const cover = areaCover.get(a.value)
            return (
              <li key={a.value}>
                <Link
                  href={`/areas/${areaSlug(a.value)}`}
                  className="img-zoom rounded-media group relative flex aspect-[4/3] items-end bg-charcoal p-4 md:p-6"
                >
                  {cover ? <ResponsiveImage image={cover} fill sizes="(min-width: 1024px) 33vw, 50vw" alt="" /> : null}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#06221a]/85 via-[#06221a]/25 to-transparent" />
                  <span className="relative text-white">
                    <span className="block font-display text-3xl md:text-4xl">{a.value}</span>
                    <span className="mt-0.5 block text-sm text-white/85">{a.count} listing{a.count === 1 ? '' : 's'}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Value proposition, grounded in listed amenities */}
      <ValueSection developments={developments.length} />

      {/* How buying works: a real sequence, so the steps are numbered on a timeline */}
      <section className="container-page py-20 md:py-28" aria-labelledby="steps-heading">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="steps-heading" className="max-w-2xl text-4xl md:text-[3.4rem]">From first question to your keys</h2>
          <Link href="/contact?type=viewing" className="btn btn-primary self-start md:self-auto">Book a viewing</Link>
        </div>
        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <span aria-hidden className="absolute left-0 right-0 top-[1.2rem] hidden h-px bg-line lg:block" />
          {BUYING_STEPS.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-charcoal text-sm font-semibold text-honey ring-8 ring-ivory" aria-hidden>{i + 1}</span>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.025em]">{step.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-stone">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Realtor introduction */}
      <section className="bg-mint" aria-labelledby="realtor-heading">
        <div className="container-page grid items-center gap-12 py-20 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {settings.realtorPhoto ? (
              <div className="rounded-media relative aspect-[4/5] bg-sand">
                <ResponsiveImage image={settings.realtorPhoto} fill sizes="(min-width: 1024px) 40vw, 100vw" />
              </div>
            ) : (
              <div className="flex aspect-[4/5] flex-col justify-end rounded-[20px] bg-charcoal p-10">
                <p className="font-display text-8xl leading-none text-honey">“</p>
                <p className="mt-2 font-display text-4xl leading-tight text-white">
                  One point of contact from your first question to the day you receive your keys.
                </p>
              </div>
            )}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 id="realtor-heading" className="text-4xl md:text-[3.4rem]">{settings.realtorName ?? 'Personal guidance, start to finish'}</h2>
            {settings.realtorTitle ? <p className="mt-4 text-sm font-semibold text-bronze">{settings.realtorTitle}</p> : null}
            <p className="mt-6 text-lg leading-relaxed text-ink">{settings.realtorBio ?? 'I help buyers compare Temer Properties developments side by side, arrange site visits, and get clear answers from the developer on pricing, payment plans and delivery.'}</p>
            <p className="mt-4 leading-relaxed text-stone">{settings.relationshipStatement}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact?type=viewing" className="btn btn-primary">Book a viewing</Link>
              <Link href="/about" className="btn btn-outline">How I work</Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        brand={settings.brandName}
        developer={settings.developerName}
        relationship={settings.relationshipStatement}
        areas={facets.areas.map((x) => x.value)}
      />

      <InquirySection
        id="inquire"
        eyebrow="Start a conversation"
        title="Tell me what you are looking for"
        description="Share your budget, preferred area and timeline. I will reply with suitable options and the developer's current availability."
      />
    </>
  )
}

function ValueSection({ developments }: { developments: number }) {
  const points = [
    { icon: 'building' as const, title: 'Developer-built towers', text: `${developments} current developments by a single developer, so specifications, finishes and buying processes are consistent from one building to the next.` },
    { icon: 'car' as const, title: 'Parking and EV charging', text: 'Listings include dedicated parking, and the developer lists EV charging stations as a standard building amenity.' },
    { icon: 'layers' as const, title: 'Elevators, terraces and services', text: 'Elevators, garbage chutes, CCTV in common areas, water storage and green terraces are listed for the residential buildings.' },
    { icon: 'clock' as const, title: 'Published delivery timelines', text: 'Each development carries the developer’s own estimated delivery period, which I confirm in writing before you commit.' },
  ]
  return (
    <section className="bg-paper py-20 md:py-28" aria-labelledby="value-heading">
      <div className="container-page">
        <h2 id="value-heading" className="max-w-3xl text-4xl md:text-[3.4rem]">Modern buildings in central and growing districts</h2>
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <div key={p.title}>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint text-bronze"><Icon name={p.icon} size={24} /></span>
              <h3 className="mt-5 text-xl font-semibold tracking-[-0.025em]">{p.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-stone">{p.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-12 flex items-start gap-2 text-xs text-stone">
          <Icon name="info" size={16} className="mt-px shrink-0" />
          Amenities and timelines are as published by the developer and can differ between buildings; each listing shows the details that apply to it.
        </p>
      </div>
    </section>
  )
}

/**
 * Answers to what buyers search for about the developer. Every answer stays within what the
 * developer publishes; prices and plan terms are always deferred to written confirmation.
 */
function FaqSection({ brand, developer, relationship, areas }: { brand: string; developer: string; relationship: string; areas: string[] }) {
  const short = developer.replace(/\s+Properties$/, '')
  const areaList = areas.length > 1 ? `${areas.slice(0, -1).join(', ')} and ${areas.at(-1)}` : areas.join('')
  const faqs = [
    {
      q: `Is ${brand} the same company as ${developer} (${short} Real Estate)?`,
      a: `No. ${relationship}`,
    },
    {
      q: `Where are ${developer} apartments in Addis Ababa?`,
      a: `${developer} currently has developments listed here in ${areaList}. Each neighbourhood page shows its buildings, unit sizes and delivery estimates.`,
    },
    {
      q: `Does ${short} Real Estate offer payment plans?`,
      a: `Yes. ${developer} sells on instalment plans: a down payment, then payments linked to construction progress. The down payment and schedule differ by building and unit, so I confirm the exact terms with ${developer} in writing before you commit.`,
    },
    {
      q: `How much does a ${short} apartment cost?`,
      a: `Prices depend on the building, floor, size and finishing, and they change over time. ${developer} does not publish a public price list, so send me the unit you are interested in and I will get you the current price and payment terms.`,
    },
    {
      q: 'Are the apartments sold finished or semi-finished?',
      a: `Many ${developer} buildings are offered both fully finished and semi-finished. Each development page lists the options published for that building.`,
    },
    {
      q: `Does ${developer} sell commercial shops?`,
      a: 'Yes. Commercial shops are available in several mixed-use and commercial buildings. Use the Commercial shops filter on the properties page to see them.',
    },
    {
      q: 'Can I visit the site before I buy?',
      a: 'Yes. Book a viewing and I will arrange a visit to the site or the developer’s sales office, Monday to Saturday.',
    },
  ]
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <section className="container-page py-20 md:py-28" aria-labelledby="faq-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="faq-heading" className="text-4xl md:text-[3.4rem]">Questions buyers ask about {short}</h2>
          <p className="mt-5 max-w-sm leading-relaxed text-stone">
            Something else on your mind? <Link href="/contact" className="font-medium text-charcoal underline decoration-line underline-offset-4 hover:decoration-bronze">Ask me directly</Link>.
          </p>
        </div>
        <div className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
          {faqs.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium text-charcoal [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-bronze transition-transform group-open:rotate-45">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M8 3v10M3 8h10" /></svg>
                </span>
              </summary>
              <p className="max-w-2xl pb-6 pr-12 leading-relaxed text-stone">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
