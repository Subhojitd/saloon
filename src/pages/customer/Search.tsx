import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Search as SearchIcon, SlidersHorizontal, List, Map, X, Clock, Home, Zap } from 'lucide-react'
import { Chip, Sheet, Button, Segmented, Empty, cn } from '../../components/ui'
import { SalonCard, MapPlaceholder, CategoryLabel } from '../../components/common'
import { categories } from '../../data/mock'
import { useAuth, useDb } from '../../store'
import type { CategoryId, Salon } from '../../data/types'

type Sort = 'relevance' | 'rating' | 'distance' | 'price-low' | 'wait'

export default function Search() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { city } = useAuth()
  const salons = useDb((s) => s.salons)
  const services = useDb((s) => s.services)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CategoryId | null>((params.get('cat') as CategoryId) ?? null)
  const [home, setHome] = useState(params.get('home') === '1')
  const [openNow, setOpenNow] = useState(false)
  const [rating4, setRating4] = useState(false)
  const [gender, setGender] = useState<'all' | 'men' | 'women' | 'unisex'>('all')
  const [maxDist, setMaxDist] = useState(10)
  const [price, setPrice] = useState<number[]>([])
  const [sort, setSort] = useState<Sort>('relevance')
  const [view, setView] = useState<'list' | 'map'>('list')
  const [filterOpen, setFilterOpen] = useState(false)
  const [picked, setPicked] = useState<Salon | null>(null)

  // Follow the URL when it changes while this page stays mounted (e.g. ?cat=spa link from another screen).
  useEffect(() => {
    setCat((params.get('cat') as CategoryId) ?? null)
    setHome(params.get('home') === '1')
  }, [params])

  const results = useMemo(() => {
    let r = salons.filter((s) => s.city === city && s.status === 'active')
    if (q) {
      const ql = q.toLowerCase()
      r = r.filter((s) => s.name.toLowerCase().includes(ql) || s.area.toLowerCase().includes(ql) || services.some((v) => v.salonId === s.id && v.name.toLowerCase().includes(ql)))
    }
    if (cat) r = r.filter((s) => s.categories.includes(cat))
    if (home) r = r.filter((s) => s.homeService)
    if (openNow) r = r.filter((s) => s.isOpen)
    if (rating4) r = r.filter((s) => s.rating >= 4.5)
    if (gender !== 'all') r = r.filter((s) => s.gender === gender)
    r = r.filter((s) => s.distanceKm <= maxDist)
    if (price.length) r = r.filter((s) => price.includes(s.priceLevel))
    const sorters: Record<Sort, (a: Salon, b: Salon) => number> = {
      relevance: (a, b) => b.rating * 10 - b.distanceKm - (a.rating * 10 - a.distanceKm),
      rating: (a, b) => b.rating - a.rating,
      distance: (a, b) => a.distanceKm - b.distanceKm,
      'price-low': (a, b) => a.priceLevel - b.priceLevel,
      wait: (a, b) => a.waitMin - b.waitMin,
    }
    return [...r].sort(sorters[sort])
  }, [salons, services, city, q, cat, home, openNow, rating4, gender, maxDist, price, sort])

  const filterCount = [home, openNow, rating4, gender !== 'all', maxDist < 10, price.length > 0].filter(Boolean).length
  const recent = ['Haircut', 'Hair spa', 'Beard trim', 'Gel manicure']

  return (
    <div>
      <div className="sticky top-0 z-30 space-y-3 bg-gray-50/95 px-4 pb-3 pt-4 backdrop-blur">
        <div className="flex items-center gap-2">
          <button onClick={() => nav(-1)} className="rounded-full p-1.5 hover:bg-gray-200"><ArrowLeft className="h-5 w-5" /></button>
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} className="input rounded-2xl py-3 pl-10 pr-9" placeholder="Salon, service or area" />
            {q && <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-4 w-4 text-gray-400" /></button>}
          </div>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          <Chip onClick={() => setFilterOpen(true)} active={filterCount > 0}>
            <SlidersHorizontal className="mr-1 inline h-3.5 w-3.5" />Filters{filterCount ? ` (${filterCount})` : ''}
          </Chip>
          <Chip active={sort !== 'relevance'} onClick={() => setFilterOpen(true)}>Sort ▾</Chip>
          <Chip active={home} onClick={() => setHome(!home)}><span className="inline-flex items-center gap-1.5"><Home className="h-3.5 w-3.5" />At home</span></Chip>
          <Chip active={openNow} onClick={() => setOpenNow(!openNow)}>Open now</Chip>
          <Chip active={rating4} onClick={() => setRating4(!rating4)}>Rating 4.5+</Chip>
          <Chip active={sort === 'wait'} onClick={() => setSort(sort === 'wait' ? 'relevance' : 'wait')}><span className="inline-flex items-center gap-1.5"><Zap className="h-3.5 w-3.5" />Least wait</span></Chip>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          {categories.map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}><CategoryLabel id={c.id} name={c.name} /></Chip>)}
        </div>
      </div>

      <div className="px-4">
        {!q && !cat && (
          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Recent searches</p>
            <div className="flex flex-wrap gap-2">
              {recent.map((r) => <button key={r} onClick={() => setQ(r)} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium ring-1 ring-gray-200"><Clock className="h-3 w-3 text-gray-400" />{r}</button>)}
            </div>
          </div>
        )}
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-600">{results.length} results</p>
          <Segmented value={view} onChange={setView} options={[{ id: 'list', label: <List className="h-4 w-4" /> }, { id: 'map', label: <Map className="h-4 w-4" /> }]} />
        </div>

        {results.length === 0 ? (
          <Empty icon={<SearchIcon className="h-7 w-7" />} title="No salons match" text="Try removing a filter or searching a different area." action={<Button variant="secondary" onClick={() => { setCat(null); setHome(false); setOpenNow(false); setRating4(false); setGender('all'); setPrice([]); setMaxDist(10); setQ('') }}>Clear all</Button>} />
        ) : view === 'list' ? (
          <div className="space-y-4 pb-6">{results.map((s) => <SalonCard key={s.id} salon={s} />)}</div>
        ) : (
          <div className="relative pb-6">
            <MapPlaceholder salons={results} onPick={setPicked} />
            {picked && (
              <div className="absolute inset-x-3 bottom-9 animate-up">
                <button onClick={() => setPicked(null)} className="absolute -top-3 right-2 z-10 rounded-full bg-white p-1 shadow"><X className="h-4 w-4" /></button>
                <SalonCard salon={picked} />
              </div>
            )}
          </div>
        )}
      </div>

      <Sheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Sort & filter" footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => { setHome(false); setOpenNow(false); setRating4(false); setGender('all'); setPrice([]); setMaxDist(10); setSort('relevance') }}>Clear all</Button>
          <Button className="flex-1" onClick={() => setFilterOpen(false)}>Show {results.length} salons</Button>
        </div>
      }>
        <div className="space-y-6">
          <div>
            <p className="label">Sort by</p>
            <div className="flex flex-wrap gap-2">
              {([['relevance', 'Relevance'], ['rating', 'Rating: high to low'], ['distance', 'Distance'], ['price-low', 'Price: low to high'], ['wait', 'Least wait time']] as [Sort, string][]).map(([id, l]) => (
                <Chip key={id} active={sort === id} onClick={() => setSort(id)}>{l}</Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="label">Salon type</p>
            <div className="flex flex-wrap gap-2">
              {(['all', 'unisex', 'men', 'women'] as const).map((g) => <Chip key={g} active={gender === g} onClick={() => setGender(g)}><span className="capitalize">{g === 'all' ? 'All' : g}</span></Chip>)}
            </div>
          </div>
          <div>
            <p className="label">Distance: within {maxDist} km</p>
            <input type="range" min={1} max={10} value={maxDist} onChange={(e) => setMaxDist(+e.target.value)} className="w-full accent-brand-600" />
          </div>
          <div>
            <p className="label">Price</p>
            <div className="flex gap-2">
              {[1, 2, 3].map((p) => (
                <Chip key={p} active={price.includes(p)} onClick={() => setPrice(price.includes(p) ? price.filter((x) => x !== p) : [...price, p])}>
                  {['Budget ₹', 'Mid ₹₹', 'Premium ₹₹₹'][p - 1]}
                </Chip>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {([['Home service available', home, setHome], ['Open now', openNow, setOpenNow], ['Rated 4.5+', rating4, setRating4]] as const).map(([l, v, s]) => (
              <label key={l} className="flex items-center justify-between text-sm font-medium">
                {l}
                <input type="checkbox" checked={v} onChange={(e) => s(e.target.checked)} className={cn('h-5 w-5 accent-brand-600')} />
              </label>
            ))}
          </div>
        </div>
      </Sheet>
    </div>
  )
}
