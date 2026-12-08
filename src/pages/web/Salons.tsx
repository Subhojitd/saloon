import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, List, Map as MapIcon, X } from 'lucide-react'
import { Button, Chip, Segmented, Empty, Sheet, cn } from '../../components/ui'
import { SalonCard, MapPlaceholder, CategoryLabel } from '../../components/common'
import { categories } from '../../data/mock'
import { useAuth, useDb } from '../../store'
import type { CategoryId, Salon } from '../../data/types'

type Sort = 'relevance' | 'rating' | 'distance' | 'price-low' | 'price-high' | 'wait'

interface Filters { cat: CategoryId | null; home: boolean; openNow: boolean; walkIn: boolean; rating: number; gender: 'all' | 'men' | 'women' | 'unisex'; maxDist: number; price: number[] }
const empty: Filters = { cat: null, home: false, openNow: false, walkIn: false, rating: 0, gender: 'all', maxDist: 10, price: [] }

export default function WebSalons() {
  const [params, setParams] = useSearchParams()
  const { city } = useAuth()
  const { salons, services } = useDb()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [f, setF] = useState<Filters>(empty)
  const [sort, setSort] = useState<Sort>((params.get('sort') as Sort) ?? 'relevance')
  const [view, setView] = useState<'grid' | 'map'>('grid')
  const [mobileFilters, setMobileFilters] = useState(false)
  const [picked, setPicked] = useState<Salon | null>(null)

  useEffect(() => {
    setQ(params.get('q') ?? '')
    setF((x) => ({ ...x, cat: (params.get('cat') as CategoryId) ?? null, home: params.get('home') === '1' }))
    if (params.get('sort')) setSort(params.get('sort') as Sort)
  }, [params])

  const up = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }))
  const setCat = (cat: CategoryId | null) => {
    const n = new URLSearchParams(params)
    if (cat) n.set('cat', cat); else n.delete('cat')
    setParams(n)
  }

  const results = useMemo(() => {
    let r = salons.filter((s) => s.city === city && s.status === 'active')
    if (q) {
      const ql = q.toLowerCase()
      r = r.filter((s) => s.name.toLowerCase().includes(ql) || s.area.toLowerCase().includes(ql) || services.some((v) => v.salonId === s.id && v.name.toLowerCase().includes(ql)))
    }
    if (f.cat) r = r.filter((s) => s.categories.includes(f.cat!))
    if (f.home) r = r.filter((s) => s.homeService)
    if (f.openNow) r = r.filter((s) => s.isOpen)
    if (f.walkIn) r = r.filter((s) => s.walkIn)
    if (f.rating) r = r.filter((s) => s.rating >= f.rating)
    if (f.gender !== 'all') r = r.filter((s) => s.gender === f.gender)
    r = r.filter((s) => s.distanceKm <= f.maxDist)
    if (f.price.length) r = r.filter((s) => f.price.includes(s.priceLevel))
    const by: Record<Sort, (a: Salon, b: Salon) => number> = {
      relevance: (a, b) => b.rating * 10 - b.distanceKm - (a.rating * 10 - a.distanceKm),
      rating: (a, b) => b.rating - a.rating,
      distance: (a, b) => a.distanceKm - b.distanceKm,
      'price-low': (a, b) => a.priceLevel - b.priceLevel,
      'price-high': (a, b) => b.priceLevel - a.priceLevel,
      wait: (a, b) => a.waitMin - b.waitMin,
    }
    return [...r].sort(by[sort])
  }, [salons, services, city, q, f, sort])

  const active = [f.home, f.openNow, f.walkIn, f.rating > 0, f.gender !== 'all', f.maxDist < 10, f.price.length > 0].filter(Boolean).length

  const filterPanel = (
    <div className="space-y-6 text-sm">
      <Group title="Category">
        <div className="flex flex-wrap gap-2">
          <Chip active={!f.cat} onClick={() => setCat(null)}>All</Chip>
          {categories.map((c) => <Chip key={c.id} active={f.cat === c.id} onClick={() => setCat(f.cat === c.id ? null : c.id)}><CategoryLabel id={c.id} name={c.name} /></Chip>)}
        </div>
      </Group>
      <Group title="Availability">
        {([['home', 'Home service available'], ['openNow', 'Open now'], ['walkIn', 'Accepts walk-ins (live queue)']] as const).map(([k, l]) => (
          <label key={k} className="flex cursor-pointer items-center gap-2.5 py-1"><input type="checkbox" checked={f[k]} onChange={(e) => up({ [k]: e.target.checked })} className="h-4 w-4 accent-brand-600" />{l}</label>
        ))}
      </Group>
      <Group title="Rating">
        <div className="flex gap-2">{[0, 4, 4.5].map((r) => <Chip key={r} active={f.rating === r} onClick={() => up({ rating: r })}>{r ? `${r}+ ★` : 'Any'}</Chip>)}</div>
      </Group>
      <Group title="Salon type">
        <div className="flex flex-wrap gap-2">{(['all', 'unisex', 'men', 'women'] as const).map((g) => <Chip key={g} active={f.gender === g} onClick={() => up({ gender: g })}><span className="capitalize">{g === 'all' ? 'All' : g}</span></Chip>)}</div>
      </Group>
      <Group title={`Distance · within ${f.maxDist} km`}>
        <input type="range" min={1} max={10} value={f.maxDist} onChange={(e) => up({ maxDist: +e.target.value })} className="w-full accent-brand-600" />
      </Group>
      <Group title="Price">
        <div className="flex flex-wrap gap-2">{[1, 2, 3].map((p) => <Chip key={p} active={f.price.includes(p)} onClick={() => up({ price: f.price.includes(p) ? f.price.filter((x) => x !== p) : [...f.price, p] })}>{['Budget ₹', 'Mid ₹₹', 'Premium ₹₹₹'][p - 1]}</Chip>)}</div>
      </Group>
      {active > 0 && <Button variant="outline" size="sm" className="w-full" onClick={() => setF({ ...empty, cat: f.cat })}>Clear {active} filter{active > 1 ? 's' : ''}</Button>}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{f.cat ? `${categories.find((c) => c.id === f.cat)?.name} salons` : f.home ? 'Salon at home' : 'Salons'} in {city}</h1>
          <p className="mt-1 text-gray-500">{results.length} places{q && <> matching “<b className="text-gray-800">{q}</b>”</>}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input w-64 pl-9" placeholder="Search in results" />
            {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-4 w-4 text-gray-400" /></button>}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input w-auto">
            <option value="relevance">Sort: Relevance</option><option value="rating">Rating: high to low</option><option value="distance">Distance: nearest</option>
            <option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="wait">Shortest wait</option>
          </select>
          <Segmented value={view} onChange={setView} options={[{ id: 'grid', label: <span className="flex items-center gap-1"><List className="h-3.5 w-3.5" />List</span> }, { id: 'map', label: <span className="flex items-center gap-1"><MapIcon className="h-3.5 w-3.5" />Map</span> }]} />
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobileFilters(true)}><SlidersHorizontal className="h-4 w-4" />Filters{active ? ` (${active})` : ''}</Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-gray-100 p-5">
            <p className="mb-4 flex items-center gap-2 font-bold"><SlidersHorizontal className="h-4 w-4" />Filters</p>
            {filterPanel}
          </div>
        </aside>

        <div>
          {results.length === 0 ? (
            <Empty icon={<Search className="h-7 w-7" />} title="No salons match these filters" text="Try widening the distance or removing a filter." action={<Button variant="secondary" onClick={() => { setF(empty); setQ(''); setParams({}) }}>Reset everything</Button>} />
          ) : view === 'grid' ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{results.map((s) => <SalonCard key={s.id} salon={s} base="/web" />)}</div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
              <MapPlaceholder salons={results} onPick={setPicked} />
              <div className={cn('space-y-4', !picked && 'hidden xl:block')}>
                {(picked ? [picked] : results.slice(0, 3)).map((s) => <SalonCard key={s.id} salon={s} base="/web" />)}
              </div>
            </div>
          )}
        </div>
      </div>

      <Sheet open={mobileFilters} onClose={() => setMobileFilters(false)} title="Filters" footer={<Button className="w-full" onClick={() => setMobileFilters(false)}>Show {results.length} salons</Button>}>
        {filterPanel}
      </Sheet>
    </div>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">{title}</p>{children}</div>
}
