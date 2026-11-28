/**
 * The words buyers actually type when looking for the developer's homes (researched 2026-11-28):
 * the developer trades as "Temer Properties" but is widely searched as "Temer Real Estate", and in
 * Amharic. These feed page keywords and structured data; visible copy uses them where natural.
 * Keep this list factual: names and places only, never prices or promises.
 */
export const DEVELOPER_ALIASES = ['Temer Properties', 'Temer Real Estate', 'ጠመር ሪል እስቴት'] as const

/** Short developer name ("Temer") from "Temer Properties". */
export function developerShort(developerName: string): string {
  return developerName.replace(/\s+(Properties|Real Estate)$/i, '')
}

/** De-duplicated, case-insensitive keyword list. */
export function keywords(...groups: (string | null | undefined | false)[][]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const k of groups.flat()) {
    if (!k) continue
    const key = k.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      out.push(k)
    }
  }
  return out
}

/** Developer-name variants combined with a place or product, e.g. "Temer Real Estate Sarbet". */
export function withDeveloper(developerName: string, suffix: string): string[] {
  const short = developerShort(developerName)
  return [`${short} ${suffix}`, `${developerName} ${suffix}`, `${short} Real Estate ${suffix}`]
}
