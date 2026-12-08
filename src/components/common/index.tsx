import { Link } from 'react-router-dom'
import { Heart, MapPin, Clock, ShieldCheck, Home, Users, BadgePercent, Plus, Minus, Scissors, Sparkles, Leaf, Gem, Hand, Brush, Lightbulb, type LucideIcon } from 'lucide-react'
import { Img, RatingPill, Badge, cn } from '../ui'
import type { Category, CategoryId, Salon, Service } from '../../data/types'
import { categories } from '../../data/mock'
import { brand, formatINR } from '../../config/brand'
import { useAuth } from '../../store'
import { fmtDuration, priceLevelLabel } from '../../lib/booking'

export function Logo({ className, light, suffix }: { className?: string; light?: boolean; suffix?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-extrabold tracking-tight', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-plum-600 text-white shadow-md shadow-brand-600/30">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
        </svg>
      </span>
      <span className={cn('text-lg', light ? 'text-white' : 'text-gray-900')}>
        {brand.name}
        {suffix && <span className={cn('ml-1.5 text-xs font-semibold uppercase tracking-wider', light ? 'text-white/60' : 'text-brand-600')}>{suffix}</span>}
      </span>
    </span>
  )
}

const categoryIcons: Record<CategoryId, LucideIcon> = { men: Scissors, women: Sparkles, spa: Leaf, bridal: Gem, nails: Hand, makeup: Brush }

/** Line icon for a category. `boxed` puts it in a tinted rounded square (for headings and cards). */
export function CategoryIcon({ id, className = 'h-3.5 w-3.5', boxed }: { id: CategoryId; className?: string; boxed?: boolean }) {
  const Icon = categoryIcons[id]
  if (!boxed) return <Icon className={className} />
  const tint = categories.find((c) => c.id === id)?.tint
  return <span className={cn('inline-flex h-7 w-7 items-center justify-center rounded-lg', tint)}><Icon className="h-4 w-4" /></span>
}

/** Chip label: icon + name, used in every category filter row. */
export function CategoryLabel({ id, name }: { id: CategoryId; name: string }) {
  return <span className="inline-flex items-center gap-1.5"><CategoryIcon id={id} />{name}</span>
}

/** Photo tile used in the home-screen category grid. */
export function CategoryTile({ cat, onClick }: { cat: Category; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group relative aspect-square overflow-hidden rounded-2xl ring-1 ring-black/5 transition active:scale-95">
      <Img src={cat.image} alt={cat.name} className="h-full w-full transition duration-300 group-hover:scale-105" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 px-2.5 pb-2 text-sm font-bold text-white">
        <CategoryIcon id={cat.id} className="h-3.5 w-3.5 opacity-90" />{cat.name}
      </span>
    </button>
  )
}

export function WaitBadge({ salon, compact }: { salon: Salon; compact?: boolean }) {
  if (!salon.walkIn) return null
  const tone = salon.waitMin <= 10 ? 'green' : salon.waitMin <= 25 ? 'amber' : 'red'
  return (
    <Badge tone={tone}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
      </span>
      {salon.waitMin === 0 ? 'No wait' : `~${salon.waitMin} min wait`}
      {!compact && salon.queueCount > 0 && ` · ${salon.queueCount} in queue`}
    </Badge>
  )
}

export function SalonCard({ salon, variant = 'list', base = '/app' }: { salon: Salon; variant?: 'list' | 'compact'; base?: string }) {
  const { favourites, toggleFav } = useAuth()
  const fav = favourites.includes(salon.id)
  if (variant === 'compact')
    return (
      <Link to={`${base}/salon/${salon.id}`} className="block w-60 shrink-0">
        <div className="relative overflow-hidden rounded-2xl">
          <Img src={salon.images[0]} alt={salon.name} seed={salon.id.charCodeAt(1)} className="h-36 w-full" />
          {salon.offer && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-6">
              <p className="text-sm font-extrabold uppercase leading-tight text-white">{salon.offer}</p>
            </div>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <p className="truncate font-bold">{salon.name}</p>
          <RatingPill value={salon.rating} />
        </div>
        <p className="truncate text-xs text-gray-500">{salon.area} · {salon.distanceKm} km</p>
      </Link>
    )
  return (
    <Link to={`${base}/salon/${salon.id}`} className="block overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-gray-100">
      <div className="relative">
        <Img src={salon.images[0]} alt={salon.name} seed={salon.id.charCodeAt(1)} className="h-44 w-full" />
        <button
          onClick={(e) => { e.preventDefault(); toggleFav(salon.id) }}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 backdrop-blur"
          aria-label="Favourite"
        >
          <Heart className={cn('h-4 w-4', fav ? 'fill-brand-600 text-brand-600' : 'text-gray-700')} />
        </button>
        <div className="absolute left-3 top-3 flex gap-1.5">
          {salon.hygieneVerified && <Badge tone="green" className="bg-white/95"><ShieldCheck className="h-3 w-3" /> Hygiene verified</Badge>}
        </div>
        {salon.offer && (
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2.5 pt-8 text-white">
            <BadgePercent className="h-4 w-4" />
            <p className="text-sm font-extrabold uppercase">{salon.offer}</p>
          </div>
        )}
        {!salon.isOpen && <div className="absolute inset-0 flex items-center justify-center bg-white/60 font-bold text-gray-700">Closed now · opens {salon.openTime}</div>}
      </div>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-base font-bold">{salon.name}</p>
            <p className="truncate text-xs text-gray-500">
              {salon.categories.map((c) => c[0].toUpperCase() + c.slice(1)).join(', ')} · {priceLevelLabel(salon.priceLevel)}
            </p>
          </div>
          <RatingPill value={salon.rating} count={salon.reviewCount} />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-dashed border-gray-200 pt-2.5 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{salon.distanceKm} km · {salon.area}</span>
          {salon.homeService && <span className="inline-flex items-center gap-1 text-plum-700"><Home className="h-3.5 w-3.5" />Home service</span>}
          <WaitBadge salon={salon} compact />
        </div>
      </div>
    </Link>
  )
}

export function ServiceRow({ svc, selected, onToggle }: { svc: Service; selected: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 py-4">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={cn('h-3 w-3 rounded-sm border-2', svc.gender === 'men' ? 'border-sky-500' : svc.gender === 'women' ? 'border-pink-500' : 'border-emerald-500')} />
          {svc.popular && <Badge tone="amber">★ Bestseller</Badge>}
        </div>
        <p className="mt-1 font-semibold">{svc.name}</p>
        <p className="mt-0.5 text-sm">
          <span className="font-bold">{formatINR(svc.price)}</span>
          {svc.mrp && <span className="ml-1.5 text-xs text-gray-400 line-through">{formatINR(svc.mrp)}</span>}
        </p>
        <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{fmtDuration(svc.durationMin)}</span>
          {svc.homeService && <span className="inline-flex items-center gap-1 text-plum-700"><Home className="h-3 w-3" />At home</span>}
        </p>
        {svc.description && <p className="mt-1 line-clamp-2 text-xs text-gray-500">{svc.description}</p>}
      </div>
      <button
        onClick={onToggle}
        className={cn(
          'mt-1 inline-flex w-24 shrink-0 items-center justify-center gap-1 rounded-xl border py-2 text-sm font-extrabold shadow-sm transition',
          selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200 bg-white text-brand-600 hover:bg-brand-50',
        )}
      >
        {selected ? <><Minus className="h-4 w-4" /> Added</> : <><Plus className="h-4 w-4" /> ADD</>}
      </button>
    </div>
  )
}

export function MapPlaceholder({ salons, onPick }: { salons: Salon[]; onPick?: (s: Salon) => void }) {
  return (
    <div className="relative h-[60vh] overflow-hidden rounded-3xl bg-[#e8efe6] ring-1 ring-gray-200">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 400 500">
        <path d="M0 120 Q120 90 200 140 T400 110" stroke="#fff" strokeWidth="14" fill="none" />
        <path d="M0 330 Q150 300 230 350 T400 320" stroke="#fff" strokeWidth="10" fill="none" />
        <path d="M120 0 Q140 200 110 500" stroke="#fff" strokeWidth="12" fill="none" />
        <path d="M290 0 Q270 250 310 500" stroke="#fff" strokeWidth="8" fill="none" />
        <rect x="160" y="190" width="90" height="70" rx="10" fill="#cfe3c8" />
        <path d="M0 430 Q200 400 400 460 L400 500 L0 500Z" fill="#cfe1ef" />
      </svg>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute -inset-4 animate-ping rounded-full bg-sky-400/30" />
        <span className="relative block h-4 w-4 rounded-full border-2 border-white bg-sky-500 shadow" />
      </div>
      {salons.map((s, i) => (
        <button
          key={s.id}
          onClick={() => onPick?.(s)}
          style={{ left: `${12 + ((i * 37) % 76)}%`, top: `${10 + ((i * 53) % 78)}%` }}
          className="absolute -translate-x-1/2 -translate-y-full"
        >
          <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-2 py-1 text-[11px] font-bold shadow-md ring-1 ring-gray-200">
            <span className="h-2 w-2 rounded-full bg-brand-600" />{s.name.split(' ')[0]} · {s.rating ? s.rating.toFixed(1) : 'New'}
          </span>
        </button>
      ))}
      <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-2 py-1 text-[10px] text-gray-500">Map preview · Google Maps in production</div>
    </div>
  )
}

export function QueueBadgeIcon() {
  return <Users className="h-4 w-4" />
}

export function DemoNote({ children }: { children: React.ReactNode }) {
  return <p className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-100"><Lightbulb className="h-4 w-4 shrink-0" />{children}</p>
}

export function SectionTitle({ title, action, className }: { title: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-3 flex items-center justify-between', className)}>
      <h2 className="text-[15px] font-extrabold uppercase tracking-wide text-gray-800">{title}</h2>
      {action}
    </div>
  )
}
