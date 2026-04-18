import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, MapPin, ChevronLeft, ChevronRight, Train } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import { PropertyCardSkeleton } from '../components/ui/Skeleton';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1200';

const PRICE_RANGES = [
  { label: 'ทั้งหมด',              min: null, max: null },
  { label: 'ไม่เกิน ฿5,000',       min: null, max: 5000 },
  { label: '฿5,000 – ฿15,000',     min: 5000,  max: 15000 },
  { label: '฿15,000 – ฿30,000',    min: 15000, max: 30000 },
  { label: '฿30,000 – ฿50,000',    min: 30000, max: 50000 },
  { label: '฿50,000 ขึ้นไป',       min: 50000, max: null },
];

const AREA_RANGES = [
  { label: 'ทุกขนาด',         min: null, max: null },
  { label: '0–30 ตรม.',       min: 0,   max: 30 },
  { label: '30–60 ตรม.',      min: 30,  max: 60 },
  { label: '60–120 ตรม.',     min: 60,  max: 120 },
  { label: '120 ตรม. ขึ้นไป', min: 120, max: null },
];

const PROPERTY_TYPES = [
  { label: 'ทั้งหมด',     value: '' },
  { label: 'คอนโด',      value: 'CONDO' },
  { label: 'บ้านเดี่ยว', value: 'HOUSE' },
  { label: 'ที่ดิน',     value: 'LAND' },
  { label: 'ตึกแถว',     value: 'COMMERCIAL' },
  { label: 'อพาร์ทเมนท์', value: 'APARTMENT' },
  { label: 'ทาวน์เฮ้าส์', value: 'TOWNHOUSE' },
];

const ROOM_OPTIONS = ['', '1', '2', '3', '4', '5'];

const SORT_OPTIONS = [
  { label: 'ล่าสุด',             value: 'latest' },
  { label: 'ราคาต่ำ → สูง',      value: 'priceAsc' },
  { label: 'ราคาสูง → ต่ำ',      value: 'priceDesc' },
  { label: 'ยอดเข้าชมมากสุด',   value: 'mostViewed' },
];

const toAssetUrl = (path) => {
  if (!path) return DEFAULT_IMAGE;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path}`;
};

const mapPropertyCard = (p) => ({
  id: p.id,
  title: p.title,
  location: `${p.city}, ${p.province}`,
  price: Number(p.price || 0).toLocaleString('th-TH'),
  rentPrice: p.rentPrice ? Number(p.rentPrice).toLocaleString('th-TH') : null,
  listingType: p.listingType || 'SELL',
  badge: p.featured ? 'Featured' : p.status,
  bed: p.bedrooms,
  bath: p.bathrooms,
  area: p.area,
  image: toAssetUrl(p.images?.[0]),
  isFavorited: Boolean(p.isFavorited),
});

const Listings = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial state from URL params
  const [searchQuery, setSearchQuery]   = useState(searchParams.get('search') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('type') || '');
  const [listingType, setListingType]   = useState(searchParams.get('listingType') || '');
  const [station, setStation]           = useState(searchParams.get('station') || '');
  const [minPrice, setMinPrice]         = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice]         = useState(searchParams.get('maxPrice') || '');
  const [minArea, setMinArea]           = useState(searchParams.get('minArea') || '');
  const [maxArea, setMaxArea]           = useState(searchParams.get('maxArea') || '');
  const [bedrooms, setBedrooms]         = useState(searchParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms]       = useState(searchParams.get('bathrooms') || '');
  const [sortBy, setSortBy]             = useState(searchParams.get('sort') || 'latest');
  const [page, setPage]                 = useState(parseInt(searchParams.get('page') || '1', 10));
  const [showFilters, setShowFilters]   = useState(false);

  const [properties, setProperties]   = useState([]);
  const [pagination, setPagination]   = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');

  // ── Sync URL params on filter change ───────────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (propertyType) params.set('type', propertyType);
    if (listingType)  params.set('listingType', listingType);
    if (station)      params.set('station', station);
    if (minPrice)     params.set('minPrice', minPrice);
    if (maxPrice)     params.set('maxPrice', maxPrice);
    if (minArea)      params.set('minArea', minArea);
    if (maxArea)      params.set('maxArea', maxArea);
    if (bedrooms)     params.set('bedrooms', bedrooms);
    if (bathrooms)    params.set('bathrooms', bathrooms);
    params.set('sort', sortBy);
    if (page > 1)     params.set('page', String(page));
    setSearchParams(params, { replace: true });
  }, [searchQuery, propertyType, listingType, station, minPrice, maxPrice, minArea, maxArea, bedrooms, bathrooms, sortBy, page]);

  // ── Fetch properties ───────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('search', searchQuery.trim());
        if (propertyType) params.set('type', propertyType);
        if (listingType)  params.set('listingType', listingType);
        if (minPrice)     params.set('minPrice', minPrice);
        if (maxPrice)     params.set('maxPrice', maxPrice);
        if (minArea)      params.set('minArea', minArea);
        if (maxArea)      params.set('maxArea', maxArea);
        if (bedrooms)     params.set('bedrooms', bedrooms);
        if (bathrooms)    params.set('bathrooms', bathrooms);
        params.set('sort', sortBy);
        params.set('page', String(page));
        params.set('limit', '12');

        const res = await fetch(`${API_BASE}/properties?${params.toString()}`, { headers: authH() });
        if (!res.ok) throw new Error('โหลดประกาศไม่สำเร็จ');
        const data = await res.json();
        setProperties(data.items || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });

      } catch (err) {
        setError(err.message || 'โหลดประกาศไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery, propertyType, listingType, minPrice, maxPrice, minArea, maxArea, bedrooms, bathrooms, sortBy, page]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [searchQuery, propertyType, listingType, station, minPrice, maxPrice, minArea, maxArea, bedrooms, bathrooms, sortBy]);

  const clearAll = () => {
    setSearchQuery(''); setPropertyType(''); setListingType(''); setStation('');
    setMinPrice(''); setMaxPrice(''); setMinArea(''); setMaxArea('');
    setBedrooms(''); setBathrooms(''); setSortBy('latest');
  };

  const activeFilterCount = [propertyType, listingType, station, minPrice, maxPrice, minArea, maxArea, bedrooms, bathrooms]
    .filter(v => v !== '').length;

  const cards = useMemo(() => properties.map(mapPropertyCard), [properties]);

  return (
    <div className="min-h-screen bg-[#f7f7f9] font-['Prompt'] pt-20">

      {/* ── Header / Search bar ─────────────────────────────────────── */}
      <div className="bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-[2px] bg-[#B294D6]"></div>
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#B294D6]">All Properties</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-zinc-900">ประกาศทั้งหมด</h1>
            <p className="text-zinc-400 mt-2 text-sm">ค้นพบอสังหาริมทรัพย์ที่ตรงใจคุณจากประกาศทั้งหมดในระบบ</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อโครงการ หรือ ทำเล..."
                className="w-full pl-11 pr-10 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6] focus:ring-4 focus:ring-[#B294D6]/10 transition-all placeholder:text-zinc-300 hover:border-zinc-300"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-500 hover:bg-zinc-300 transition-colors">
                  <X size={12} />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(v => !v)}
              className={`flex items-center gap-2 px-5 py-3 border rounded-xl text-sm font-medium transition-all ${showFilters || activeFilterCount > 0 ? 'bg-[#B294D6] text-white border-[#B294D6]' : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}
            >
              <SlidersHorizontal size={16} />
              ตัวกรอง{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>

          {/* ── Active filter chips ─────────────────────────────────── */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {propertyType && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  {PROPERTY_TYPES.find(t => t.value === propertyType)?.label}
                  <button onClick={() => setPropertyType('')}><X size={11} /></button>
                </span>
              )}
              {listingType && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  {listingType === 'rent' ? 'เช่า' : 'ซื้อ'}
                  <button onClick={() => setListingType('')}><X size={11} /></button>
                </span>
              )}
              {station && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  <Train size={11} /> {station}
                  <button onClick={() => setStation('')}><X size={11} /></button>
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  ราคา {minPrice ? `฿${Number(minPrice).toLocaleString()}` : '0'} – {maxPrice ? `฿${Number(maxPrice).toLocaleString()}` : '∞'}
                  <button onClick={() => { setMinPrice(''); setMaxPrice(''); }}><X size={11} /></button>
                </span>
              )}
              {(minArea || maxArea) && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  พื้นที่ {minArea || 0}–{maxArea || '∞'} ตรม.
                  <button onClick={() => { setMinArea(''); setMaxArea(''); }}><X size={11} /></button>
                </span>
              )}
              {bedrooms && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  {bedrooms}+ ห้องนอน <button onClick={() => setBedrooms('')}><X size={11} /></button>
                </span>
              )}
              {bathrooms && (
                <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs">
                  {bathrooms}+ ห้องน้ำ <button onClick={() => setBathrooms('')}><X size={11} /></button>
                </span>
              )}
              <button onClick={clearAll} className="flex items-center gap-1 px-3 py-1 bg-red-50 text-red-400 rounded-full text-xs hover:bg-red-100 transition-colors">
                <X size={11} /> ล้างทั้งหมด
              </button>
            </div>
          )}

          {/* ── Expanded filter panel ───────────────────────────────── */}
          {showFilters && (
            <div className="mt-4 p-5 bg-zinc-50 rounded-2xl border border-zinc-100 animate-fade-in-up space-y-5" style={{ animationDelay: '0.1s' }}>

              {/* Row 1: Type + ListingType + Sort */}
              <div className="flex flex-col sm:flex-row gap-5 flex-wrap">
                <div className="flex-1 min-w-[180px]">
                  <p className="text-xs font-medium text-zinc-500 mb-2">ประเภทอสังหาฯ</p>
                  <div className="flex flex-wrap gap-2">
                    {PROPERTY_TYPES.map(t => (
                      <button key={t.value} onClick={() => setPropertyType(t.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${propertyType === t.value ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-500 mb-2">ประเภทการขาย</p>
                  <div className="flex gap-2">
                    {[{ label: 'ทั้งหมด', value: '' }, { label: 'เช่า', value: 'rent' }, { label: 'ซื้อ', value: 'buy' }].map(t => (
                      <button key={t.value} onClick={() => setListingType(t.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${listingType === t.value ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-500 mb-2">เรียงตาม</p>
                  <div className="flex flex-wrap gap-2">
                    {SORT_OPTIONS.map(opt => (
                      <button key={opt.value} onClick={() => setSortBy(opt.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${sortBy === opt.value ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Price + Area */}
              <div className="flex flex-col sm:flex-row gap-5 flex-wrap">
                <div className="flex-1 min-w-[180px]">
                  <p className="text-xs font-medium text-zinc-500 mb-2">ช่วงราคา</p>
                  <div className="flex flex-wrap gap-2">
                    {PRICE_RANGES.map(r => (
                      <button key={r.label} onClick={() => { setMinPrice(r.min !== null ? String(r.min) : ''); setMaxPrice(r.max !== null ? String(r.max) : ''); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${String(minPrice) === String(r.min ?? '') && String(maxPrice) === String(r.max ?? '') ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {r.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="ราคาต่ำสุด (บาท)"
                      className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-xs outline-none focus:border-[#B294D6] transition-all" />
                    <input value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="ราคาสูงสุด (บาท)"
                      className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-xs outline-none focus:border-[#B294D6] transition-all" />
                  </div>
                </div>
                <div className="flex-1 min-w-[180px]">
                  <p className="text-xs font-medium text-zinc-500 mb-2">พื้นที่ใช้สอย</p>
                  <div className="flex flex-wrap gap-2">
                    {AREA_RANGES.map(r => (
                      <button key={r.label} onClick={() => { setMinArea(r.min !== null ? String(r.min) : ''); setMaxArea(r.max !== null ? String(r.max) : ''); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${String(minArea) === String(r.min ?? '') && String(maxArea) === String(r.max ?? '') ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {r.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input value={minArea} onChange={e => setMinArea(e.target.value)} placeholder="ตรม. ต่ำสุด"
                      className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-xs outline-none focus:border-[#B294D6] transition-all" />
                    <input value={maxArea} onChange={e => setMaxArea(e.target.value)} placeholder="ตรม. สูงสุด"
                      className="flex-1 px-3 py-2 border border-zinc-200 rounded-lg text-xs outline-none focus:border-[#B294D6] transition-all" />
                  </div>
                </div>
              </div>

              {/* Row 3: Bedrooms + Bathrooms */}
              <div className="flex flex-col sm:flex-row gap-5 flex-wrap">
                <div>
                  <p className="text-xs font-medium text-zinc-500 mb-2">ห้องนอน (ขั้นต่ำ)</p>
                  <div className="flex gap-2">
                    {ROOM_OPTIONS.map(n => (
                      <button key={n} onClick={() => setBedrooms(n)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all min-w-[44px] ${bedrooms === n ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {n === '' ? 'ทั้งหมด' : `${n}+`}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-500 mb-2">ห้องน้ำ (ขั้นต่ำ)</p>
                  <div className="flex gap-2">
                    {ROOM_OPTIONS.map(n => (
                      <button key={n} onClick={() => setBathrooms(n)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all min-w-[44px] ${bathrooms === n ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'}`}>
                        {n === '' ? 'ทั้งหมด' : `${n}+`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* ── Results ─────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <p className="text-sm text-zinc-500">
            พบ <span className="font-medium text-zinc-800">{pagination.total || 0}</span> ประกาศ
          </p>
          {/* Quick sort */}
          <div className="hidden sm:flex gap-2">
            {SORT_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setSortBy(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${sortBy === opt.value ? 'bg-[#B294D6] text-white' : 'bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5 xl:gap-6">
            {[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-100 p-16 text-center">
            <p className="text-sm font-medium text-red-500">{error}</p>
          </div>
        ) : cards.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {cards.map((house, i) => (
                <div key={house.id} className="animate-fade-in-up" style={{ animationDelay: `${0.04 * i}s` }}>
                  <PropertyCard {...house} />
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-3">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm disabled:opacity-50 hover:border-zinc-300 transition-colors">
                <ChevronLeft size={15} /> ก่อนหน้า
              </button>
              <span className="text-sm text-zinc-500">หน้า {pagination.page} / {pagination.totalPages || 1}</span>
              <button onClick={() => setPage(p => Math.min(pagination.totalPages || 1, p + 1))} disabled={page >= (pagination.totalPages || 1)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm disabled:opacity-50 hover:border-zinc-300 transition-colors">
                ถัดไป <ChevronRight size={15} />
              </button>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-zinc-100 p-16 text-center animate-fade-in-up">
            <MapPin size={40} className="text-zinc-200 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm font-medium text-zinc-400">ไม่พบประกาศที่ตรงกับเงื่อนไข</p>
            <button onClick={clearAll}
              className="mt-3 px-4 py-2 bg-zinc-100 text-zinc-600 rounded-lg text-xs font-medium hover:bg-zinc-200 transition-all">
              ล้างตัวกรอง
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Listings;
