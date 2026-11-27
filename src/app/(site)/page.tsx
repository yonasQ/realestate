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


export async function generateMetadata(): Promise<Metadata> {
  const [s, facets] = await Promise.all([getSettings(), getListingFacets()])
  const developer = s.developerName.replace(/ Properties$/, '')
  const title = `${s.brandName} | ${developer} real estate & apartments for sale in Addis Ababa`
  const areas = facets.areas.map((a) => a.value)
  const areaList = areas.length > 1 ? `${areas.slice(0, -1).join(', ')} and ${areas.at(-1)}` : areas.join('')
  const description = `Buy apartments and commercial shops in ${s.developerName} real estate developments in ${areaList}, Addis Ababa. Compare listings, sizes and delivery dates, then request prices or book a site viewing.`
  return pageMetadata({ title, description, path: '/', siteName: s.brandName, image: s.heroImage })
}

export default async function HomePage() {
  const [settings, facets, featured, developments] = await Promise.all([
    getSettings(),
    getListingFacets(),
    getFeaturedListings(6),
    getPublicDevelopments(),
  ])
  const heroImage = settings.heroImage ?? developments.find((d) => d.cover)?.cover ?? null
  const showcase = developments.filter((d) => d.featured && d.cover).slice(0, 4)
  const shopCount = facets.types.find((t) => t.value === 'shop')?.count ?? 0
  // One representative photo per neighbourhood, taken from a development in that area.
  const areaCover = new Map<string, NonNullable<(typeof developments)[number]['cover']>>()
  for (const d of developments) if (d.cover && !areaCover.has(d.area)) areaCover.set(d.area, d.cover)
  const bedLabel = (n: number) => (n === 1 ? 'One-bedroom' : n === 2 ? 'Two-bedroom' : n === 3 ? 'Three-bedroom' : `${n}-bedroom`)

  return (
    <>
      {/* Hero: the one bold moment. A full-bleed tower photo with the headline and search docked on it. */}
      <section className="p-2 md:p-3" aria-labelledby="hero-heading">
        <div className="hero-frame relative flex min-h-[calc(100svh-1rem)] flex-col justify-end bg-charcoal md:min-h-[min(calc(100svh-1.5rem),56rem)]">
          {heroImage ? (
            <ResponsiveImage image={heroImage} fill priority sizes="100vw" alt="" className="object-cover" />
          ) : null}
          {/* Scrims keep the white header and headline readable on any photo. */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#06221a]/60 to-transparent" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#06221a]/90 via-[#06221a]/35 to-transparent" />

          <div className="container-page relative pb-6 pt-32 md:pb-10">
            <h1 id="hero-heading" className="reveal max-w-4xl text-[2.9rem] leading-[0.98] text-white sm:text-7xl lg:text-[6.2rem]">
              {settings.heroHeadline}
            </h1>
            {settings.heroSubheadline ? (
              <p className="reveal reveal-delay-1 mt-6 max-w-xl text-lg leading-relaxed text-white/85">{settings.heroSubheadline}</p>
            ) : null}
            {/* Phones get two clear actions; the four-field search is too tall to sit on a phone-sized photo. */}
            <div className="reveal reveal-delay-2 mt-8 flex flex-col gap-3 md:hidden">
              <Link href="/properties" className="btn btn-honey">
                <Icon name="search" size={18} /> Browse {facets.total} properties
              </Link>
              <Link href="/contact?type=viewing" className="btn btn-ghost-light">Book a viewing</Link>
            </div>
            <div className="reveal reveal-delay-2 mt-10 hidden md:block"><QuickSearch facets={facets} /></div>
            <p className="reveal reveal-delay-3 mt-5 hidden text-sm text-white/80 md:block">
              {facets.total} listings across {developments.length} developments in {facets.areas.length} neighbourhoods.{' '}
              <Link href="/contact?type=viewing" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                Book a site viewing
              </Link>
            </p>
          </div>
        </div>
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
                        <h3 className="mt-1 text-3xl text-white md:text-4xl">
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
                    <span className="block font-display text-2xl font-semibold tracking-[-0.03em] md:text-3xl">{a.value}</span>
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
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-charcoal font-display text-base font-semibold text-honey ring-8 ring-ivory" aria-hidden>{i + 1}</span>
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
                <p className="font-display text-7xl font-bold leading-none text-honey">“</p>
                <p className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] text-white">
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
