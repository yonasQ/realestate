import { describe, expect, it } from 'vitest'
import { attributionFromVisit, channelLabel, inquiryChannel } from '@/lib/attribution'

const SITE = 'https://temerhomes.com'

describe('attributionFromVisit', () => {
  it('reads campaign tags and the landing page', () => {
    expect(attributionFromVisit(`${SITE}/developments/city-plus?utm_source=Instagram&utm_medium=social&utm_campaign=nov-sarbet`, '')).toEqual({
      utmSource: 'Instagram',
      utmMedium: 'social',
      utmCampaign: 'nov-sarbet',
      referrerHost: undefined,
      landingPath: '/developments/city-plus',
    })
  })

  it('falls back to ad click IDs when tags are missing', () => {
    expect(attributionFromVisit(`${SITE}/?gclid=abc`, '')).toMatchObject({ utmSource: 'google', utmMedium: 'cpc' })
    expect(attributionFromVisit(`${SITE}/?fbclid=abc`, '')).toMatchObject({ utmSource: 'facebook' })
    expect(attributionFromVisit(`${SITE}/?utm_source=newsletter&gclid=abc`, '')).toMatchObject({ utmSource: 'newsletter' })
  })

  it('records external referrers but ignores the site itself, including www', () => {
    expect(attributionFromVisit(`${SITE}/properties`, 'https://www.google.com/')).toMatchObject({ referrerHost: 'google.com', landingPath: '/properties' })
    expect(attributionFromVisit(`${SITE}/properties`, `${SITE}/`)).toBeNull()
    expect(attributionFromVisit(`${SITE}/properties`, 'https://www.temerhomes.com/about')).toBeNull()
  })

  it('treats direct visits and junk input as no attribution', () => {
    expect(attributionFromVisit(`${SITE}/`, '')).toBeNull()
    expect(attributionFromVisit('not a url', 'also not')).toBeNull()
    expect(attributionFromVisit(`${SITE}/`, 'android-app://org.telegram.messenger/')).toBeNull()
  })
})

describe('inquiryChannel', () => {
  it('prefers campaign tags and normalises common aliases', () => {
    expect(inquiryChannel({ utmSource: 'IG', utmMedium: 'Story' })).toEqual({ channel: 'instagram', medium: 'story' })
    expect(inquiryChannel({ utmSource: 'telegram', referrerHost: 'google.com' })).toEqual({ channel: 'telegram', medium: null })
  })

  it('classifies referrers into search, social and referral', () => {
    expect(inquiryChannel({ referrerHost: 'google.com.et' })).toEqual({ channel: 'google', medium: 'organic' })
    expect(inquiryChannel({ referrerHost: 'l.facebook.com' })).toEqual({ channel: 'facebook', medium: 'social' })
    expect(inquiryChannel({ referrerHost: 't.me' })).toEqual({ channel: 'telegram', medium: 'social' })
    expect(inquiryChannel({ referrerHost: 'example.org' })).toEqual({ channel: 'example.org', medium: 'referral' })
  })

  it('is direct when nothing is known', () => {
    expect(inquiryChannel(undefined)).toEqual({ channel: 'direct', medium: null })
    expect(inquiryChannel({})).toEqual({ channel: 'direct', medium: null })
  })

  it('labels channels for people', () => {
    expect(channelLabel('instagram')).toBe('Instagram')
    expect(channelLabel(null)).toBe('Direct / unknown')
    expect(channelLabel('untracked')).toBe('Not tracked (older)')
    expect(channelLabel('example.org')).toBe('example.org')
  })
})
