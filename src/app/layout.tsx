import type { Metadata, Viewport } from 'next'
import { Geist, Instrument_Serif } from 'next/font/google'
import { siteUrl } from '@/lib/seo/site'
import './globals.css'

// Editorial serif for headlines (single weight: never bold it), clean grotesk for UI and body text.
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', variable: '--font-serif', display: 'swap' })
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'New homes in Addis Ababa', template: '%s' },
  description: 'Apartments and commercial shops for sale in new developments across Addis Ababa. Request details or book a site viewing.',
  formatDetection: { telephone: false },
  openGraph: { type: 'website', locale: 'en_ET', images: [{ url: '/og', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
}

export const viewport: Viewport = {
  themeColor: '#f5f6f3',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${geist.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
