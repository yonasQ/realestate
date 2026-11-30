/**
 * Marketing attribution: where a visitor came from before sending an inquiry.
 *
 * The browser keeps the last non-direct visit (campaign tags, ad click IDs or an external
 * referrer) in localStorage for 30 days and attaches it to the inquiry. Nothing is sent
 * anywhere until the visitor submits a form. The server turns it into a channel name
 * (inquiryChannel) so the inbox can group inquiries by Google, Instagram, Telegram, etc.
 */

export const ATTRIBUTION_STORAGE_KEY = 'th.attribution'
export const ATTRIBUTION_TTL_MS = 30 * 24 * 60 * 60 * 1000

export type Attribution = {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  referrerHost?: string
  landingPath?: string
}

type Stored = Attribution & { at: number }

const tag = (v: string | null, max: number) => v?.trim().slice(0, max) || undefined

/** Attribution for this page load, or null when the visit is direct or internal. */
export function attributionFromVisit(href: string, referrer: string): Attribution | null {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }
  const p = url.searchParams
  let utmSource = tag(p.get('utm_source'), 100)
  let utmMedium = tag(p.get('utm_medium'), 100)
  const utmCampaign = tag(p.get('utm_campaign'), 150)
  // Ad platforms append click IDs even when the advertiser forgot UTM tags.
  if (!utmSource && p.has('gclid')) [utmSource, utmMedium] = ['google', utmMedium ?? 'cpc']
  if (!utmSource && p.has('fbclid')) utmSource = 'facebook'

  let referrerHost: string | undefined
  try {
    const r = new URL(referrer)
    const bare = (h: string) => h.toLowerCase().replace(/^www\./, '')
    if (bare(r.hostname) !== bare(url.hostname) && /^https?:$/.test(r.protocol)) referrerHost = bare(r.hostname)
  } catch {
    // No referrer (typed URL, app link, privacy settings): leave it unset.
  }

  if (!utmSource && !utmCampaign && !referrerHost) return null
  return { utmSource, utmMedium, utmCampaign, referrerHost, landingPath: url.pathname.slice(0, 300) }
}

/** Records this visit if it carries attribution. Storage failures are ignored: attribution is best-effort. */
export function rememberVisit(href: string, referrer: string, now = Date.now()): void {
  const a = attributionFromVisit(href, referrer)
  if (!a) return
  try {
    localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ ...a, at: now } satisfies Stored))
  } catch {
    // Private mode or storage disabled.
  }
}

/** The remembered attribution, if any and not older than the 30-day window. */
export function readAttribution(now = Date.now()): Attribution | undefined {
  try {
    const raw = localStorage.getItem(ATTRIBUTION_STORAGE_KEY)
    if (!raw) return undefined
    const { at, ...a } = JSON.parse(raw) as Stored
    if (typeof at !== 'number' || now - at > ATTRIBUTION_TTL_MS) {
      localStorage.removeItem(ATTRIBUTION_STORAGE_KEY)
      return undefined
    }
    return a
  } catch {
    return undefined
  }
}

const SOURCE_ALIASES: Record<string, string> = { fb: 'facebook', ig: 'instagram', tg: 'telegram', wa: 'whatsapp', twitter: 'x' }

const REFERRER_CHANNELS: [RegExp, string, 'organic' | 'social'][] = [
  [/(^|\.)google\.[a-z.]+$/, 'google', 'organic'],
  [/(^|\.)bing\.com$/, 'bing', 'organic'],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook', 'social'],
  [/(^|\.)instagram\.com$/, 'instagram', 'social'],
  [/(^|\.)(t\.me|telegram\.org|telegram\.me)$/, 'telegram', 'social'],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, 'whatsapp', 'social'],
  [/(^|\.)tiktok\.com$/, 'tiktok', 'social'],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'x', 'social'],
  [/(^|\.)linkedin\.com$/, 'linkedin', 'social'],
  [/(^|\.)youtube\.com$/, 'youtube', 'social'],
]

/** Channel (for grouping) and medium for a stored inquiry. Campaign tags win over the referrer. */
export function inquiryChannel(a: Attribution | undefined): { channel: string; medium: string | null } {
  const source = a?.utmSource?.toLowerCase().replace(/\s+/g, '-')
  if (source) return { channel: (SOURCE_ALIASES[source] ?? source).slice(0, 40), medium: a?.utmMedium?.toLowerCase() ?? null }
  const host = a?.referrerHost
  if (host) {
    const hit = REFERRER_CHANNELS.find(([re]) => re.test(host))
    return hit ? { channel: hit[1], medium: hit[2] } : { channel: host.slice(0, 40), medium: 'referral' }
  }
  return { channel: 'direct', medium: null }
}

const CHANNEL_LABELS: Record<string, string> = {
  direct: 'Direct / unknown',
  untracked: 'Not tracked (older)',
  google: 'Google',
  bing: 'Bing',
  facebook: 'Facebook',
  instagram: 'Instagram',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  tiktok: 'TikTok',
  x: 'X (Twitter)',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
}

export function channelLabel(channel: string | null | undefined): string {
  if (!channel) return CHANNEL_LABELS.direct!
  return CHANNEL_LABELS[channel] ?? channel
}
