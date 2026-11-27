import 'server-only'
import { AREA_NOTES, areaSlug } from '@/lib/content/areas'
import { getListingFacets, getPublicDevelopments, type DevelopmentCard } from '@/lib/queries/catalog'
import type { PropertyType } from '@/lib/domain'

export type AreaSummary = {
  name: string
  slug: string
  note: string | null
  listingCount: number
  developments: DevelopmentCard[]
  propertyTypes: PropertyType[]
}

/**
 * Every neighbourhood with at least one published development, derived from the
 * (already cached) catalogue queries, so no extra database round trip.
 */
export async function getAreas(): Promise<AreaSummary[]> {
  const [developments, facets] = await Promise.all([getPublicDevelopments(), getListingFacets()])
  const listingCounts = new Map(facets.areas.map((a) => [a.value, a.count]))
  const byArea = new Map<string, DevelopmentCard[]>()
  for (const d of developments) byArea.set(d.area, [...(byArea.get(d.area) ?? []), d])
  return [...byArea.entries()]
    .map(([name, devs]) => {
      const slug = areaSlug(name)
      return {
        name,
        slug,
        note: AREA_NOTES[slug] ?? null,
        listingCount: listingCounts.get(name) ?? 0,
        developments: devs,
        propertyTypes: [...new Set(devs.flatMap((d) => d.propertyTypes))],
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getArea(slug: string): Promise<AreaSummary | null> {
  return (await getAreas()).find((a) => a.slug === slug) ?? null
}
