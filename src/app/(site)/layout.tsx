import { connection } from 'next/server'
import Script from 'next/script'
import { AttributionCapture } from '@/components/site/AttributionCapture'
import { Footer } from '@/components/site/Footer'
import { HeaderSlot } from '@/components/site/HeaderSlot'
import { getAreas } from '@/lib/queries/areas'
import { getSettings } from '@/lib/queries/settings'
import { siteGraph } from '@/lib/seo/jsonld'
import { jsonLd } from '@/lib/seo/site'

/**
 * Public pages render per request (no build-time database access needed), while
 * their data comes from Next's data cache (unstable_cache, tagged) so a page view
 * normally costs zero database queries. Admin edits expire the tags immediately.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await connection()
  const [settings, areas] = await Promise.all([getSettings(), getAreas()])
  const areaLinks = areas.map((a) => ({ name: a.name, slug: a.slug }))
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteGraph(settings, areaLinks.map((a) => a.name))) }} />
      <HeaderSlot brandName={settings.brandName} brandTagline={settings.brandTagline} />
      <main id="main">{children}</main>
      <Footer settings={settings} areas={areaLinks} />
      <AttributionCapture />
      {plausible ? (
        <Script
          defer
          data-domain={plausible}
          src={process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || 'https://plausible.io/js/script.js'}
          strategy="afterInteractive"
        />
      ) : null}
    </>
  )
}
