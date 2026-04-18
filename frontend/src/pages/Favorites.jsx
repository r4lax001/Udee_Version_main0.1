import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, Maximize2, ArrowLeft, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800';

const toAssetUrl = (path) => {
  if (!path) return DEFAULT_IMAGE;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path}`;
};

const TYPE_LABELS = {
  HOUSE: 'บ้านเดี่ยว', CONDO: 'คอนโด', APARTMENT: 'อพาร์ตเมนต์',
  TOWNHOUSE: 'ทาวน์เฮาส์', LAND: 'ที่ดิน', COMMERCIAL: 'เชิงพาณิชย์',
};

const STATUS_MAP = {
  AVAILABLE: { label: 'พร้อมขาย/เช่า', color: 'bg-emerald-50 text-emerald-600' },
  PENDING:   { label: 'รอตรวจสอบ',     color: 'bg-amber-50 text-amber-600' },
  SOLD:      { label: 'ขายแล้ว',        color: 'bg-zinc-100 text-zinc-500' },
  RENTED:    { label: 'เช่าแล้ว',       color: 'bg-zinc-100 text-zinc-500' },
};

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-zinc-100 overflow-hidden animate-pulse">
    <div className="h-48 bg-zinc-100" />
    <div className="p-4 flex flex-col gap-2.5">
      <div className="h-3.5 bg-zinc-100 rounded-full w-3/4" />
      <div className="h-3 bg-zinc-100 rounded-full w-1/2" />
      <div className="flex gap-2 mt-1">
        <div className="h-3 bg-zinc-100 rounded-full w-12" />
        <div className="h-3 bg-zinc-100 rounded-full w-12" />
        <div className="h-3 bg-zinc-100 rounded-full w-16" />
      </div>
      <div className="flex justify-between mt-2">
        <div className="h-4 bg-zinc-100 rounded-full w-24" />
        <div className="h-4 bg-zinc-100 rounded-full w-16" />
      </div>
    </div>
  </div>
);

function Favorites() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [search, setSearch]         = useState('');
  const [exiting, setExiting]       = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetch(`${API_BASE}/connector/favorites`, { headers: authH() })
      .then(r => r.json())
      .then(data => setFavorites(data?.favorites || []))
      .catch(err => console.error('Favorites fetch error:', err))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (propertyId) => {
    setExiting(propertyId);
    setRemovingId(propertyId);
    setTimeout(async () => {
      try {
        await fetch(`${API_BASE}/connector/favorites/${propertyId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authH() },
          body: '{}',
        });
        setFavorites(prev => prev.filter(p => p.id !== propertyId));
      } catch (err) {
        console.error('Remove favorite error:', err);
        setExiting(null);
      } finally {
        setRemovingId(null);
      }
    }, 300);
  };

  const filtered = favorites.filter(p =>
    !search ||
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.city?.toLowerCase().includes(search.toLowerCase()) ||
    p.province?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f7f7f9] font-['Prompt'] pt-20">

      {/* Hero Header */}
      <div className="bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-start justify-between gap-4 animate-fade-in-up">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="w-9 h-9 rounded-xl border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 hover:border-zinc-400 transition-all"
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <Heart size={20} className="text-red-400 fill-red-400" />
                  <h1 className="text-2xl font-medium text-zinc-900">รายการโปรด</h1>
                </div>
                <p className="text-sm text-zinc-400">
                  {loading ? 'กำลังโหลด...' : `${favorites.length} รายการที่บันทึกไว้`}
                </p>
              </div>
            </div>

            {/* Search bar */}
            {!loading && favorites.length > 0 && (
              <div className="relative hidden sm:flex items-center animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <Search size={15} className="absolute left-3.5 text-zinc-400 pointer-events-none" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="ค้นหาในรายการโปรด..."
                  className="pl-10 pr-9 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6] focus:bg-white focus:ring-4 focus:ring-[#B294D6]/10 transition-all w-64"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 text-zinc-400 hover:text-zinc-700">
                    <X size={14} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Empty state */}
        {!loading && favorites.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 gap-5 animate-fade-in-up">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center">
                <Heart size={36} className="text-red-200" />
              </div>
              <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-white border border-zinc-100 shadow flex items-center justify-center text-base">
                💔
              </div>
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-zinc-700">ยังไม่มีรายการโปรด</p>
              <p className="text-sm text-zinc-400 mt-1">กดไอคอน ❤️ ที่ประกาศที่ชอบเพื่อบันทึกไว้ที่นี่</p>
            </div>
            <Link
              to="/listings"
              className="flex items-center gap-2 px-6 py-3 bg-[#B294D6] text-white rounded-xl text-sm font-medium hover:bg-[#9a7bc0] active:scale-95 transition-all shadow-lg shadow-[#B294D6]/25"
            >
              <Search size={15} /> ค้นหาประกาศ
            </Link>
          </div>
        )}

        {/* No search results */}
        {!loading && favorites.length > 0 && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 animate-fade-in-up">
            <Search size={32} className="text-zinc-300" />
            <p className="text-sm text-zinc-400">ไม่พบรายการที่ตรงกับ "{search}"</p>
            <button onClick={() => setSearch('')} className="text-xs text-[#B294D6] hover:underline">ล้างการค้นหา</button>
          </div>
        )}

        {/* Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((property, i) => {
              const img = toAssetUrl(property.images?.[0]);
              const status = STATUS_MAP[property.status] || STATUS_MAP.AVAILABLE;
              const isExiting = exiting === property.id;
              return (
                <div
                  key={property.id}
                  className="group bg-white rounded-2xl border border-zinc-100 shadow-sm hover:shadow-xl overflow-hidden transition-all hover:-translate-y-1.5 duration-300 animate-fade-in-up"
                  style={{
                    animationDelay: `${i * 0.05}s`,
                    opacity: isExiting ? 0 : 1,
                    transform: isExiting ? 'scale(0.92)' : undefined,
                    transition: isExiting ? 'opacity 0.25s ease, transform 0.25s ease' : undefined,
                  }}
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <Link to={`/property/${property.id}`}>
                      <img
                        src={img}
                        alt={property.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={e => { e.target.src = DEFAULT_IMAGE; }}
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </Link>

                    {/* Type badge */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-[10px] font-medium text-zinc-700 shadow-sm">
                        {TYPE_LABELS[property.type] || property.type}
                      </span>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() => handleRemove(property.id)}
                      disabled={removingId === property.id}
                      title="นำออกจากรายการโปรด"
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md hover:scale-110 hover:bg-white transition-all duration-200 disabled:opacity-60 group/btn"
                    >
                      {removingId === property.id ? (
                        <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Heart size={15} className="fill-red-400 text-red-400 group-hover/btn:fill-red-600 group-hover/btn:text-red-600 transition-colors" />
                      )}
                    </button>

                    {/* Price overlay on hover */}
                    <div className="absolute bottom-3 left-3 right-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="text-white text-sm font-medium drop-shadow-lg">
                        ฿{Number(property.price || 0).toLocaleString('th-TH')}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <Link to={`/property/${property.id}`} className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-800 line-clamp-2 group-hover:text-[#B294D6] transition-colors duration-200 leading-snug">
                          {property.title}
                        </p>
                      </Link>
                    </div>

                    <p className="flex items-center gap-1 text-[11px] text-zinc-400 mb-3">
                      <MapPin size={10} className="flex-shrink-0 text-[#B294D6]" />
                      {property.city}, {property.province}
                    </p>

                    {/* Stats row */}
                    <div className="flex items-center gap-2.5 text-[11px] text-zinc-500 mb-3 pb-3 border-b border-zinc-50">
                      {property.bedrooms != null && (
                        <span className="flex items-center gap-1">
                          <Bed size={11} className="text-zinc-400" /> {property.bedrooms} นอน
                        </span>
                      )}
                      {property.bathrooms != null && (
                        <span className="flex items-center gap-1">
                          <Bath size={11} className="text-zinc-400" /> {property.bathrooms} น้ำ
                        </span>
                      )}
                      {property.area != null && (
                        <span className="flex items-center gap-1">
                          <Maximize2 size={11} className="text-zinc-400" /> {property.area} ตร.ม.
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          ฿{Number(property.price || 0).toLocaleString('th-TH')}
                        </p>
                        <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <Link
                        to={`/property/${property.id}`}
                        className="text-[11px] font-medium text-[#B294D6] hover:text-[#643A97] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#B294D6]/8 border border-transparent hover:border-[#B294D6]/20"
                      >
                        ดูรายละเอียด →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;
