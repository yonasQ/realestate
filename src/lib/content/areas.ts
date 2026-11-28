/**
 * Neighbourhood landing pages (/areas/[slug]).
 *
 * Area names come from published developments, so a new area gets a page automatically.
 * The optional notes below are short, verifiable descriptions; everything else on an
 * area page is generated from real inventory. Keep notes factual: no investment,
 * price-growth or lifestyle claims that cannot be evidenced.
 */

export function areaSlug(area: string): string {
  return area
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Short, factual context per area, keyed by slug. Areas without a note still get a full page. */
export const AREA_NOTES: Record<string, string> = {
  sarbet: 'Sarbet is a central-southwestern district of Addis Ababa, close to the Sarbet roundabout and the African Union headquarters.',
  piassa: 'Piassa is one of the oldest commercial quarters of Addis Ababa, at the historic centre of the city.',
  ayat: 'Ayat is a large and growing residential district in the east of Addis Ababa.',
  aware: 'Aware is an established central neighbourhood of Addis Ababa, around Aware Square.',
  garment: 'Garment is the area around the former Haile Garment factory, in the south of Addis Ababa.',
  gelan: 'Gelan lies on the southern edge of Addis Ababa, beyond Akaki Kality, and is a growing commercial and industrial area.',
}

/** "Apartments", "Apartments and commercial shops", "Apartments, offices and commercial shops"… */
export function offerPhrase(plurals: string[]): string {
  if (!plurals.length) return 'Properties'
  const lower = plurals.map((p, i) => (i === 0 ? p : p.toLowerCase()))
  return lower.length === 1 ? lower[0]! : `${lower.slice(0, -1).join(', ')} and ${lower.at(-1)}`
}
