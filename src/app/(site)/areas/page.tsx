import type { Metadata } from 'next'
import Link from 'next/link'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { getAreas } from '@/lib/queries/areas'
import { getSettings } from '@/lib/queries/settings'
import { breadcrumbs, itemList, webPage } from '@/lib/seo/jsonld'
import { pageMetadata } from '@/lib/seo/metadata'
import { jsonLd } from '@/lib/seo/site'

export async function generateMetadata(): Promise<Metadata> {
  const [s, areas] = await Promise.all([getSettings(), getAreas()])
  return pageMetadata({
    title: `Neighbourhoods: where to buy in Addis Ababa | ${s.brandName}`,
    description: `Apartments and commercial shops for sale by neighbourhood: ${areas.map((a) => a.name).join(', ')}. See every ${s.developerName} development and listing in each area of Addis Ababa.`,
    path: '/areas',
    siteName: s.brandName,
    image: s.heroImage,
  })
}

export default async function AreasPage() {
  const [settings, areas] = await Promise.all([getSettings(), getAreas()])
  const structured = [
    webPage('CollectionPage', 'Neighbourhoods in Addis Ababa', '/areas', `${settings.developerName} developments by neighbourhood in Addis Ababa.`),
    breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Neighbourhoods', path: '/areas' }]),
    itemList('Neighbourhoods', areas.map((a) => ({ name: a.name, path: `/areas/${a.slug}` }))),
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <section className="pb-10 pt-32 md:pt-36">
        <div className="container-page">
          <nav aria-label="Breadcrumb" className="text-sm font-medium text-stone">
            <Link href="/" className="link-underline">Home</Link> <span aria-hidden>/</span> Neighbourhoods
          </nav>
          <h1 className="mt-4 max-w-4xl text-4xl md:text-6xl">Where to buy in Addis Ababa</h1>
          <p className="mt-5 max-w-2xl text-lg text-stone">
            {settings.developerName} builds in {areas.length} neighbourhoods. Choose an area to see its developments, available units and published sizes.
          </p>
        </div>
      </section>
      <section className="container-page pb-24" aria-label="Neighbourhoods">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a, i) => {
            const cover = a.developments.find((d) => d.cover)?.cover
            return (
              <li key={a.slug}>
                <Link href={`/areas/${a.slug}`} className="img-zoom rounded-media group relative flex aspect-[4/3] items-end bg-charcoal p-6">
                  {cover ? <ResponsiveImage image={cover} fill priority={i < 3} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt="" /> : null}
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#06221a]/85 via-[#06221a]/25 to-transparent" />
                  <span className="relative text-white">
                    <span className="block font-display text-3xl font-semibold tracking-[-0.03em]">{a.name}</span>
                    <span className="mt-1 block text-sm text-white/85">
                      {a.listingCount} listing{a.listingCount === 1 ? '' : 's'} · {a.developments.length} development{a.developments.length === 1 ? '' : 's'}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
