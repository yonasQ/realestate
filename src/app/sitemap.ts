import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { serializeListingFilters } from '@/lib/listing-filters'
import { getAreas } from '@/lib/queries/areas'
import { getListingFacets, getSitemapEntries } from '@/lib/queries/catalog'
import { absoluteUrl } from '@/lib/seo/site'


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection()
  const [{ properties, developments }, facets, areas] = await Promise.all([getSitemapEntries(), getListingFacets(), getAreas()])
  // Canonical, indexable category views. Area views canonicalise to their neighbourhood page instead.
  const categories = facets.types
    .map((t) => serializeListingFilters({ type: t.value }))
    .map((qs) => ({ url: absoluteUrl(`/properties?${qs}`), changeFrequency: 'weekly' as const, priority: 0.6 }))
  const staticPages = ['/', '/properties', '/developments', '/areas', '/about', '/contact', '/privacy', '/terms'].map((p) => ({
    url: absoluteUrl(p),
    changeFrequency: (p === '/' || p === '/properties' ? 'daily' : 'monthly') as 'daily' | 'monthly',
    priority: p === '/' ? 1 : p === '/properties' || p === '/developments' || p === '/areas' ? 0.9 : 0.4,
  }))
  return [
    ...staticPages,
    ...categories,
    ...areas.map((a) => ({ url: absoluteUrl(`/areas/${a.slug}`), changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...developments.map((d) => ({ url: absoluteUrl(`/developments/${d.slug}`), lastModified: new Date(d.updatedAt), changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...properties.map((p) => ({ url: absoluteUrl(`/properties/${p.slug}`), lastModified: new Date(p.updatedAt), changeFrequency: 'weekly' as const, priority: 0.7 })),
  ]
}
