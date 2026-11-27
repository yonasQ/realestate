import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { ResponsiveImage } from '@/components/ui/ResponsiveImage'
import { AVAILABILITY_LABELS, PROPERTY_TYPE_LABELS } from '@/lib/domain'
import { formatPrice, formatSize } from '@/lib/format'
import type { PropertyCard as Card } from '@/lib/queries/catalog'

/** Image-first listing card: the photo carries the card, details sit quietly beneath it. */
export function PropertyCard({ property: p, priority = false, sizes }: { property: Card; priority?: boolean; sizes?: string }) {
  const size = formatSize(p)
  const price = formatPrice(p)
  const onRequest = price === 'Price on request'
  return (
    <article className="group relative flex flex-col">
      <div className="img-zoom rounded-media relative aspect-[4/3] bg-sand">
        {p.cover ? (
          <ResponsiveImage
            image={p.cover}
            fill
            priority={priority}
            sizes={sizes ?? '(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw'}
            alt=""
          />
        ) : (
          <div className="flex h-full items-center justify-center text-stone"><Icon name="building" size={40} /></div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="chip !border-transparent bg-paper/95 backdrop-blur-sm">{PROPERTY_TYPE_LABELS[p.propertyType]}</span>
          {p.availability !== 'available' ? (
            <span className="chip !border-transparent !bg-honey-soft !text-honey-deep">{AVAILABILITY_LABELS[p.availability]}</span>
          ) : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <h3 className="text-[1.2rem] font-semibold leading-snug tracking-[-0.025em]">
          <Link href={`/properties/${p.slug}`} className="after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-bronze">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-stone">
          <Icon name="pin" size={14} />
          {p.development.area}, {p.development.city}
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink" aria-label="Key specifications">
          {p.bedrooms != null ? (
            <li className="flex items-center gap-1.5"><Icon name="bed" size={17} className="text-bronze" />{p.bedrooms} bed</li>
          ) : null}
          {p.bathrooms != null ? (
            <li className="flex items-center gap-1.5"><Icon name="bath" size={17} className="text-bronze" />{p.bathrooms} bath</li>
          ) : null}
          {size ? <li className="flex items-center gap-1.5"><Icon name="area" size={17} className="text-bronze" />{size}</li> : null}
        </ul>
        <p className={`mt-3 text-[0.95rem] font-semibold ${onRequest ? 'text-stone' : 'text-charcoal'}`}>{price}</p>
      </div>
    </article>
  )
}
