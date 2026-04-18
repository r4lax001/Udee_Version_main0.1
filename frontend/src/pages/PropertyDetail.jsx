import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Heart, Share2, MapPin, Bed, Bath,
  Maximize2, Phone, ChevronLeft, ChevronRight,
  Eye, Calendar, Shield, Home, GitCompareArrows
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCompare } from '../context/CompareContext';
import useSeo from '../utils/useSeo';
import ShareModal from '../components/ShareModal';
import { PropertyDetailSkeleton } from '../components/ui/Skeleton';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1200';

const toAssetUrl = (path) => {
  if (!path) return DEFAULT_IMAGE;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path}`;
};

function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const { toggle: toggleCompare, has: inCompare, items: compareItems, max: compareMax } = useCompare();

  const [property, setProperty] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [liked, setLiked] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [imgFading, setImgFading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // SEO meta tags (updates document.title + og:* / twitter:*)
  useSeo(property ? {
    title: `${property.title} — UDEE`,
    description: (property.description || '').slice(0, 160),
    image: (property.images?.[0] || '').startsWith('http') ? property.images[0] : `${API_ORIGIN}${property.images?.[0] || ''}`,
    url: typeof window !== 'undefined' ? window.location.href : '',
    type: 'article',
  } : { title: 'กำลังโหลด... — UDEE' });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');

        const detailRes = await fetch(`${API_BASE}/properties/${id}`, { headers: authH() });
        if (!detailRes.ok) throw new Error('ไม่พบประกาศนี้');
        const detail = await detailRes.json();
        setProperty(detail);
        setLiked(Boolean(detail.isFavorited));

        const relRes = await fetch(`${API_BASE}/properties?excludeId=${id}&city=${encodeURIComponent(detail.city)}&limit=3&sort=latest`, { headers: authH() });
        const rel = relRes.ok ? await relRes.json() : { items: [] };
        setRelated(rel.items || []);
      } catch (err) {
        setError(err.message || 'โหลดรายละเอียดประกาศไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    };

    load();

    const trackView = async () => {
      try {
        await fetch(`${API_BASE}/connector/properties/${id}/view`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authH() },
          body: JSON.stringify({}),
        });
      } catch (error) {
        console.error('Track property view error:', error);
      }
    };

    trackView();
  }, [id]);


  const images = useMemo(() => {
    const list = (property?.images || []).map(toAssetUrl).filter(Boolean);
    return list.length > 0 ? list : [DEFAULT_IMAGE];
  }, [property]);

  const changeImg = (newIdx) => {
    setImgFading(true);
    setTimeout(() => {
      setImgIdx(newIdx);
      setImgFading(false);
    }, 180);
  };

  const prevImg = () => changeImg(imgIdx === 0 ? images.length - 1 : imgIdx - 1);
  const nextImg = () => changeImg(imgIdx === images.length - 1 ? 0 : imgIdx + 1);

  const toggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/connector/favorites/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: JSON.stringify({}),
      });
      const result = await res.json();
      const nextLiked = Boolean(result.isFavorited || result.liked);
      setLiked(nextLiked);
      setProperty((prev) => (prev ? { ...prev, favoritesCount: result.favoritesCount ?? prev.favoritesCount } : prev));
      toast.success(nextLiked ? 'เพิ่มในรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว');
    } catch (err) {
      toast.error(err.message || 'ไม่สามารถกดถูกใจได้');
    }
  };

  const handleCompare = () => {
    if (!property) return;
    const comparing = inCompare(property.id);
    if (!comparing && compareItems.length >= compareMax) {
      toast.warning(`เปรียบเทียบได้สูงสุด ${compareMax} รายการ`);
      return;
    }
    toggleCompare({
      id: property.id,
      title: property.title,
      image: property.images?.[0],
      price: property.price,
      rentPrice: property.rentPrice,
      listingType: property.listingType,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      area: property.area,
      type: property.type,
      status: property.status,
      city: property.city,
      province: property.province,
    });
    toast.info(comparing ? 'เอาออกจากการเปรียบเทียบ' : 'เพิ่มในการเปรียบเทียบ');
  };

  if (loading) {
    return <PropertyDetailSkeleton />;
  }

  if (error || !property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f7f7f9] font-['Prompt'] gap-4 pt-20">
        <Home size={48} className="text-zinc-300" strokeWidth={1} />
        <p className="text-lg font-medium text-zinc-500">{error || 'ไม่พบประกาศนี้'}</p>
        <Link to="/" className="px-5 py-2 bg-[#B294D6] text-white rounded-xl text-sm font-medium hover:bg-[#9a7bc0] transition-all">
          กลับหน้าหลัก
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f9] font-['Prompt'] pt-20">
      <div className="max-w-7xl mx-auto px-6 py-4 animate-fade-in-up">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors font-medium"
        >
          <ArrowLeft size={16} /> ย้อนกลับ
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-20 flex flex-col xl:flex-row gap-8">
        <div className="flex-1 min-w-0 flex flex-col gap-6">
          <div className="relative rounded-2xl xl:rounded-3xl overflow-hidden bg-zinc-100 aspect-[16/9] shadow-xl group">
            <img
              src={images[imgIdx]}
              alt={property.title}
              className={`w-full h-full object-cover transition-opacity duration-200 ${imgFading ? 'opacity-0' : 'opacity-100'}`}
            />

            <button
              onClick={prevImg}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft size={20} className="text-zinc-700" />
            </button>
            <button
              onClick={nextImg}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronRight size={20} className="text-zinc-700" />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => changeImg(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${i === imgIdx ? 'bg-white w-5' : 'bg-white/50'}`}
                />
              ))}
            </div>

            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={toggleFavorite}
                className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:scale-110 transition-all"
                aria-label="favorite"
              >
                <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : 'text-zinc-600'} />
              </button>
              <button
                onClick={handleCompare}
                className={`w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center shadow-lg hover:scale-110 transition-all ${inCompare(property.id) ? 'bg-[#B294D6] text-white' : 'bg-white/90 text-zinc-600'}`}
                aria-label="compare"
                title="เปรียบเทียบ"
              >
                <GitCompareArrows size={18} />
              </button>
              <button
                onClick={() => setShareOpen(true)}
                className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:scale-110 transition-all"
                aria-label="share"
              >
                <Share2 size={18} className="text-zinc-600" />
              </button>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            {images.map((img, i) => (
              <button
                key={`${img}-${i}`}
                onClick={() => changeImg(i)}
                className={`w-20 h-14 xl:w-24 xl:h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-200 ${i === imgIdx ? 'border-[#B294D6] shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={img} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h1 className="text-2xl xl:text-3xl font-medium text-zinc-900 leading-tight mb-2">{property.title}</h1>
            <p className="flex items-center gap-2 text-zinc-500 font-medium mb-5">
              <MapPin size={15} className="text-[#B294D6] flex-shrink-0" />
              {property.address}, {property.city}, {property.province}
            </p>

            <div className="flex flex-wrap gap-4 py-4 border-y border-zinc-50 mb-5">
              {[
                { icon: Bed, label: 'ห้องนอน', value: `${property.bedrooms ?? '-'} ห้อง` },
                { icon: Bath, label: 'ห้องน้ำ', value: `${property.bathrooms ?? '-'} ห้อง` },
                { icon: Maximize2, label: 'พื้นที่', value: `${property.area ?? '-'} ตร.ม.` },
                { icon: Home, label: 'ประเภท', value: property.type },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 bg-zinc-50 rounded-xl px-4 py-2.5">
                  <Icon size={16} className="text-[#B294D6]" />
                  <div>
                    <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">{label}</p>
                    <p className="text-sm font-medium text-zinc-800">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-sm font-medium text-zinc-800 mb-2">รายละเอียด</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-medium">{property.description}</p>
          </div>

          {property.latitude && property.longitude && (
            <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
              <div className="flex items-center gap-2 px-5 py-4 border-b border-zinc-50">
                <MapPin size={15} className="text-[#B294D6]" />
                <h2 className="text-sm font-medium text-zinc-800">ตำแหน่งที่ตั้ง</h2>
              </div>
              <div className="relative h-72 xl:h-80">
                <iframe
                  title="property-location"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://maps.google.com/maps?q=${property.latitude},${property.longitude}&z=15&output=embed`}
                />
              </div>
              <div className="px-5 py-3 bg-zinc-50/50 border-t border-zinc-50 flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                <MapPin size={11} className="text-[#B294D6] flex-shrink-0" />
                {property.address}, {property.city}, {property.province}
              </div>
            </div>
          )}

          <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-lg font-medium text-zinc-900 mb-4">ประกาศที่คล้ายกัน</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/property/${item.id}`}
                  className="group bg-white rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md overflow-hidden transition-all hover:-translate-y-1 duration-300"
                >
                  <div className="h-36 overflow-hidden">
                    <img src={toAssetUrl(item.images?.[0])} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-zinc-800 line-clamp-1 group-hover:text-[#B294D6] transition-colors">{item.title}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">{item.city}, {item.province}</p>
                    <p className="text-sm font-medium text-zinc-900 mt-1">฿{Number(item.price || 0).toLocaleString('th-TH')}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full xl:w-80 flex-shrink-0">
          <div className="sticky top-24 flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 animate-fade-in-up" style={{ animationDelay: '0.12s' }}>
              <div className="flex items-baseline gap-1 mb-1">
                {property.listingType === 'RENT' ? (
                  <>
                    <span className="text-3xl font-medium text-zinc-900">฿{Number(property.rentPrice || property.price || 0).toLocaleString('th-TH')}</span>
                    <span className="text-sm text-zinc-400">/เดือน</span>
                  </>
                ) : property.listingType === 'SELL_AND_RENT' ? (
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-medium text-zinc-900">฿{Number(property.price || 0).toLocaleString('th-TH')}</span>
                      <span className="text-sm text-zinc-400">ราคาขาย</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xl font-medium text-[#B294D6]">฿{Number(property.rentPrice || 0).toLocaleString('th-TH')}</span>
                      <span className="text-sm text-zinc-400">/เดือน</span>
                    </div>
                  </div>
                ) : (
                  <span className="text-3xl font-medium text-zinc-900">฿{Number(property.price || 0).toLocaleString('th-TH')}</span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mb-5">{property.status} · {property.type}</p>

              <div className="flex flex-col gap-2 text-xs text-zinc-500 mb-5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Eye size={12}/> ยอดเข้าชม</span>
                  <span className="font-medium text-zinc-800">{property.views || 0} ครั้ง</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Calendar size={12}/> ลงประกาศ</span>
                  <span className="font-medium text-zinc-800">{new Date(property.createdAt).toLocaleDateString('th-TH')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Heart size={12}/> คนถูกใจ</span>
                  <span className="font-medium text-zinc-800">{property.favoritesCount || 0}</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-5 animate-fade-in-up">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-[#B294D6]/15 flex items-center justify-center text-[#643A97] font-medium text-sm">
                    {(property.owner?.name || 'NA').slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-zinc-800">{property.owner?.name || 'ไม่ระบุ'}</p>
                      <Shield size={12} className="text-[#B294D6]" />
                    </div>
                    <p className="text-[10px] text-zinc-400">เจ้าของประกาศ</p>
                  </div>
                </div>
                <a
                  href={`tel:${property.phone || property.owner?.phone || ''}`}
                  className="flex items-center gap-2 w-full py-2.5 px-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm font-medium hover:bg-emerald-100 transition-all mb-2"
                >
                  <Phone size={14} /> {property.phone || property.owner?.phone || 'ไม่มีเปิดเผยเบอร์โทร'}
                </a>
                {(property.lineId || property.owner?.lineId) && (
                  <div className="flex items-center gap-2 w-full py-2.5 px-4 bg-green-50 border border-green-100 text-green-700 rounded-xl text-sm font-medium">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.145 2 11.243c0 3.022 1.516 5.71 3.887 7.461V22l3.562-1.966c.952.265 1.959.408 3 .408 5.523 0 10-4.145 10-9.257C22 6.145 17.523 2 12 2z"/></svg>
                    Line: {property.lineId || property.owner?.lineId}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={typeof window !== 'undefined' ? window.location.href : ''}
        title={property.title}
        onCopy={() => toast.success('คัดลอกลิงก์เรียบร้อย')}
      />
    </div>
  );
}

export default PropertyDetail;