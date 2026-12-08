import { useEffect, useState, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { Star, X, Check } from 'lucide-react'

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

// ---------- Button ----------
type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'dark' | 'danger' | 'success'
const variants: Record<Variant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20',
  secondary: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  outline: 'border border-gray-200 bg-white text-gray-800 hover:bg-gray-50',
  ghost: 'text-gray-700 hover:bg-gray-100',
  dark: 'bg-gray-900 text-white hover:bg-gray-800',
  danger: 'bg-red-50 text-red-700 hover:bg-red-100',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
}
const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3.5 text-base' }

export function Button({ variant = 'primary', size = 'md', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof sizes }) {
  return <button className={cn('btn', variants[variant], sizes[size], className)} {...p} />
}

// ---------- Card ----------
export function Card({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn('rounded-2xl bg-white shadow-card ring-1 ring-gray-100', onClick && 'cursor-pointer', className)}>
      {children}
    </div>
  )
}

// ---------- Badge ----------
const badgeTones = {
  gray: 'bg-gray-100 text-gray-700',
  brand: 'bg-brand-50 text-brand-700',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  blue: 'bg-sky-50 text-sky-700',
  plum: 'bg-plum-50 text-plum-700',
}
export function Badge({ tone = 'gray', className, children }: { tone?: keyof typeof badgeTones; className?: string; children: ReactNode }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', badgeTones[tone], className)}>{children}</span>
}

export const statusTone: Record<string, keyof typeof badgeTones> = {
  upcoming: 'blue', confirmed: 'blue', completed: 'green', cancelled: 'red', pending: 'amber', 'in-progress': 'plum',
  'no-show': 'gray', active: 'green', suspended: 'red', rejected: 'red', blocked: 'red', open: 'amber', resolved: 'green',
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? 'gray'} className="capitalize">{status.replace('-', ' ')}</Badge>
}

// ---------- Rating ----------
export function RatingPill({ value, count, className }: { value: number; count?: number; className?: string }) {
  if (!value) return <Badge tone="blue" className={className}>NEW</Badge>
  const tone = value >= 4.5 ? 'bg-emerald-600' : value >= 4 ? 'bg-emerald-500' : 'bg-amber-500'
  return (
    <span className={cn('inline-flex items-center gap-1', className)}>
      <span className={cn('inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white', tone)}>
        {value.toFixed(1)} <Star className="h-2.5 w-2.5 fill-white" />
      </span>
      {count !== undefined && <span className="text-xs text-gray-500">({count >= 1000 ? `${(count / 1000).toFixed(1)}K` : count})</span>}
    </span>
  )
}

export function Stars({ value, onChange, size = 'h-4 w-4' }: { value: number; onChange?: (v: number) => void; size?: string }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" disabled={!onChange} onClick={() => onChange?.(i)} className="disabled:cursor-default">
          <Star className={cn(size, i <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-300')} />
        </button>
      ))}
    </div>
  )
}

// ---------- Chip ----------
export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition',
        active ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300',
        className,
      )}
    >
      {children}
    </button>
  )
}

// ---------- Tabs ----------
export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn('flex gap-1 overflow-x-auto no-scrollbar border-b border-gray-100', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn('relative shrink-0 px-3 py-2.5 text-sm font-semibold transition', value === t.id ? 'text-brand-600' : 'text-gray-500 hover:text-gray-800')}
        >
          {t.label}
          {value === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />}
        </button>
      ))}
    </div>
  )
}

// ---------- Segmented ----------
export function Segmented<T extends string>({ options, value, onChange }: { options: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-xl bg-gray-100 p-1">
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', value === o.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ---------- Sheet / Modal ----------
export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 animate-fade bg-black/40" onClick={onClose} />
      <div className="relative flex max-h-[92vh] w-full max-w-lg animate-up flex-col rounded-t-3xl bg-white sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 className="text-base font-bold">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-gray-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="border-t border-gray-100 px-5 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Image with gradient fallback ----------
const fallbacks = ['from-brand-300 to-plum-500', 'from-amber-200 to-brand-400', 'from-sky-200 to-plum-400', 'from-emerald-200 to-sky-400']
export function Img({ src, alt, className, seed = 0 }: { src?: string; alt: string; className?: string; seed?: number }) {
  const [err, setErr] = useState(!src)
  if (err)
    return (
      <div className={cn('flex items-center justify-center bg-gradient-to-br text-white/90', fallbacks[seed % fallbacks.length], className)}>
        <span className="text-lg font-bold">{alt.slice(0, 1)}</span>
      </div>
    )
  return <img src={src} alt={alt} loading="lazy" onError={() => setErr(true)} className={cn('object-cover', className)} />
}

// ---------- Avatar ----------
const avatarTones = ['bg-brand-100 text-brand-700', 'bg-plum-100 text-plum-700', 'bg-sky-100 text-sky-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700']
export function Avatar({ name, size = 'h-10 w-10', className }: { name: string; size?: string; className?: string }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  const tone = avatarTones[name.charCodeAt(0) % avatarTones.length]
  return <div className={cn('flex shrink-0 items-center justify-center rounded-full text-sm font-bold', tone, size, className)}>{initials}</div>
}

// ---------- Toggle ----------
export function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn('relative h-6 w-11 shrink-0 rounded-full transition', checked ? 'bg-brand-600' : 'bg-gray-300')}>
      <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}

// ---------- Checkbox circle ----------
export function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition', checked ? 'border-brand-600 bg-brand-600' : 'border-gray-300')}>
      {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
    </span>
  )
}

// ---------- Empty ----------
export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">{icon}</div>
      <p className="font-bold">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-gray-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ---------- Toast ----------
let pushToast: (m: string) => void = () => {}
export const toast = (m: string) => pushToast(m)
export function Toaster() {
  const [msgs, setMsgs] = useState<{ id: number; m: string }[]>([])
  useEffect(() => {
    pushToast = (m) => {
      const id = Date.now() + Math.random()
      setMsgs((x) => [...x, { id, m }])
      setTimeout(() => setMsgs((x) => x.filter((y) => y.id !== id)), 2600)
    }
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4">
      {msgs.map((t) => (
        <div key={t.id} className="animate-pop rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">{t.m}</div>
      ))}
    </div>
  )
}

// ---------- Stat card ----------
export function Stat({ label, value, delta, icon, tone = 'brand' }: { label: string; value: ReactNode; delta?: string; icon: ReactNode; tone?: 'brand' | 'plum' | 'green' | 'blue' | 'amber' }) {
  const tones = { brand: 'bg-brand-50 text-brand-600', plum: 'bg-plum-50 text-plum-600', green: 'bg-emerald-50 text-emerald-600', blue: 'bg-sky-50 text-sky-600', amber: 'bg-amber-50 text-amber-600' }
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-extrabold tracking-tight">{value}</p>
        </div>
        <div className={cn('rounded-xl p-2.5', tones[tone])}>{icon}</div>
      </div>
      {delta && <p className="mt-2 text-xs font-semibold text-emerald-600">{delta} <span className="font-normal text-gray-400">vs last week</span></p>}
    </Card>
  )
}

// ---------- Page header (desktop panels) ----------
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

// ---------- Table wrapper ----------
export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
            {head.map((h, i) => <th key={i} className="px-4 py-3 font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">{children}</tbody>
      </table>
    </div>
  )
}
