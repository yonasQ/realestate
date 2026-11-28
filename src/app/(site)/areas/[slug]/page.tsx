import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { InquirySection } from '@/components/inquiry/InquirySection'
import { PropertyCard } from '@/components/property/PropertyCard'
import { Icon } from '@/components/ui/Icon'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { offerPhrase } from '@/lib/content/areas'
import { developerShort, keywords, withDeveloper } from '@/lib/content/search-terms'
import { BUILDING_TYPE_LABELS, PROPERTY_TYPE_PLURAL } from '@/lib/domain'
import { formatRange } from '@/lib/format'
import { serializeListingFilters } from '@/lib/listing-filters'
import { getArea, getAreas, type AreaSummary } from '@/lib/queries/areas'
import { searchListings } from '@/lib/queries/catalog'
import { getSettings } from '@/lib/queries/settings'
import { breadcrumbs, itemList, webPage } from '@/lib/seo/jsonld'
import { pageMetadata } from '@/lib/seo/metadata'
import { absoluteUrl, jsonLd } from '@/lib/seo/site'

type Params = Promise<{ slug: string }>

function offer(a: AreaSummary) {
  return offerPhrase(a.propertyTypes.map((t) => PROPERTY_TYPE_PLURAL[t]))
}

/** Overall unit-size range across the area's developments, from published figures only. */
function sizeRange(a: AreaSummary): string | null {
  const nums = a.developments.flatMap((d) => [d.unitSizeMin, d.unitSizeMax]).filter((v): v is string => v != null).map(Number).filter(Number.isFinite)
  return nums.length ? formatRange(Math.min(...nums), Math.max(...nums)) : null
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const [area, s] = await Promise.all([getArea(slug), getSettings()])
  if (!area) return {}
  const names = area.developments.map((d) => d.name).join(', ')
  return pageMetadata({
    // Lead with "<Developer> <Area>", the way buyers search (e.g. "Temer Sarbet").
    title: `${developerShort(s.developerName)} ${area.name}: ${offer(area).toLowerCase()} for sale, Addis Ababa | ${s.brandName}`,
    description: `${area.listingCount} listing${area.listingCount === 1 ? '' : 's'} in ${s.developerName} real estate developments in ${area.name}, Addis Ababa (${names}). Compare units, sizes and delivery estimates, then request prices or book a viewing.`,
    path: `/areas/${area.slug}`,
    siteName: s.brandName,
    image: area.developments.find((d) => d.cover)?.cover,
    keywords: keywords(
      withDeveloper(s.developerName, area.name),
      area.propertyTypes.flatMap((t) => withDeveloper(s.developerName, `${area.name} ${PROPERTY_TYPE_PLURAL[t].toLowerCase()}`)),
      area.propertyTypes.map((t) => `${PROPERTY_TYPE_PLURAL[t].toLowerCase()} for sale in ${area.name}`),
      [`${area.name} Addis Ababa real estate`],
      area.developments.map((d) => d.name),
    ),
  })
}

export default async function AreaPage({ params }: { params: Params }) {
  const { slug } = await params
  const area = await getArea(slug)
  if (!area) notFound()
  const [settings, listings, allAreas] = await Promise.all([
    getSettings(),
    searchListings({ area: area.name, sort: 'featured', page: 1 }),
    getAreas(),
  ])
  const heading = `${offer(area)} for sale in ${area.name}, Addis Ababa`
  const sizes = sizeRange(area)
  const others = allAreas.filter((a) => a.slug !== area.slug)
  const allListingsHref = `/properties?${serializeListingFilters({ area: area.name })}`
  const devNames = area.developments.map((d) => d.name)

  const structured = [
    webPage('CollectionPage', heading, `/areas/${area.slug}`, `${offer(area)} in ${settings.developerName} developments in ${area.name}, Addis Ababa.`),
    {
      '@context': 'https://schema.org',
      '@type': 'Place',
      name: `${area.name}, Addis Ababa`,
      url: absoluteUrl(`/areas/${area.slug}`),
      address: { '@type': 'PostalAddress', addressLocality: 'Addis Ababa', addressRegion: area.name, addressCountry: 'ET' },
      containedInPlace: { '@type': 'City', name: 'Addis Ababa' },
    },
    breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Neighbourhoods', path: '/areas' }, { name: area.name, path: `/areas/${area.slug}` }]),
    itemList(heading, listings.items.map((p) => ({ name: p.title, path: `/properties/${p.slug}` }))),
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <section className="pb-12 pt-32 md:pt-36">
        <div className="container-page">
          <nav aria-label="Breadcrumb" className="text-sm font-medium text-stone">
            <Link href="/" className="link-underline">Home</Link> <span aria-hidden>/</span>{' '}
            <Link href="/areas" className="link-underline">Neighbourhoods</Link> <span aria-hidden>/</span> {area.name}
          </nav>
          <h1 className="mt-4 max-w-4xl text-4xl md:text-6xl">{heading}</h1>
          <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-stone">
            {area.note ? <p>{area.note}</p> : null}
            <p>
              {area.listingCount > 0
                ? `There ${area.listingCount === 1 ? 'is 1 listing' : `are ${area.listingCount} listings`} in ${area.name} across ${area.developments.length === 1 ? 'one' : area.developments.length} ${settings.developerName} development${area.developments.length === 1 ? '' : 's'}: ${devNames.join(', ')}.`
                : `${settings.developerName} has ${area.developments.length === 1 ? 'a development' : `${area.developments.length} developments`} in ${area.name}: ${devNames.join(', ')}. Ask me about current availability.`}
              {sizes ? ` Published unit sizes range from ${sizes}.` : ''} Prices and payment plans are confirmed directly by {settings.developerName} on request.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact?type=viewing" className="btn btn-primary">Book a viewing in {area.name}</Link>
            {area.listingCount > 0 ? <a href="#listings" className="btn btn-outline">See {area.listingCount} listing{area.listingCount === 1 ? '' : 's'}</a> : null}
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 md:py-24" aria-labelledby="area-devs-heading">
        <div className="container-page">
          <h2 id="area-devs-heading" className="text-3xl md:text-5xl">{settings.developerName} developments in {area.name}</h2>
          <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
            {area.developments.map((d) => (
              <li key={d.slug}>
                <article className="group relative">
                  <div className="img-zoom rounded-media relative aspect-[4/3] bg-sand">
                    {d.cover ? <ResponsiveImage image={d.cover} fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 50vw, 100vw" alt="" /> : null}
                    <span className="chip absolute left-3 top-3 !border-transparent bg-paper/95">{BUILDING_TYPE_LABELS[d.buildingType]}</span>
                  </div>
                  <h3 className="mt-4 px-1 text-2xl">
                    <Link href={`/developments/${d.slug}`} className="after:absolute after:inset-0 after:rounded-[20px]">{d.name}</Link>
                  </h3>
                  <p className="mt-2 px-1 leading-relaxed text-stone">{d.summary}</p>
                  <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 px-1 text-sm text-ink">
                    {formatRange(d.unitSizeMin, d.unitSizeMax) ? <div><dt className="sr-only">Unit sizes</dt><dd>{formatRange(d.unitSizeMin, d.unitSizeMax)}</dd></div> : null}
                    {d.deliveryEstimate ? <div><dt className="sr-only">Delivery</dt><dd>Delivery {d.deliveryEstimate}</dd></div> : null}
                  </dl>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {listings.total > 0 ? (
        <section id="listings" className="container-page scroll-mt-24 py-16 md:py-24" aria-labelledby="area-listings-heading">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 id="area-listings-heading" className="text-3xl md:text-5xl">Listings in {area.name}</h2>
            {listings.total > listings.items.length ? (
              <Link href={allListingsHref} className="link-underline inline-flex items-center gap-2 text-sm font-semibold">
                All {listings.total} listings in {area.name} <Icon name="arrowRight" size={16} />
              </Link>
            ) : null}
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {listings.items.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </section>
      ) : null}

      {others.length ? (
        <nav aria-labelledby="other-areas-heading" className="container-page pb-20">
          <h2 id="other-areas-heading" className="text-2xl md:text-3xl">Other neighbourhoods</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {others.map((a) => (
              <li key={a.slug}>
                <Link href={`/areas/${a.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-medium text-charcoal transition-colors hover:border-bronze hover:bg-mint">
                  {offer(a)} in {a.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <InquirySection
        id="inquire"
        eyebrow={`Buying in ${area.name}`}
        title={`Ask about homes in ${area.name}`}
        description={`Tell me your budget, the size you need and your timeline. I will check current availability in ${area.name} with ${settings.developerName} and reply with suitable options.`}
      />
    </>
  )
}
