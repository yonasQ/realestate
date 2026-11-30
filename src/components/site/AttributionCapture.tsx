'use client'

import { useEffect } from 'react'
import { rememberVisit } from '@/lib/attribution'

/** Remembers how the visitor arrived (campaign link or referring site) for their next inquiry. */
export function AttributionCapture() {
  useEffect(() => {
    rememberVisit(window.location.href, document.referrer)
  }, [])
  return null
}
