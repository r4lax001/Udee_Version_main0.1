import { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import PropertySearchMenu from '../components/PropertySearchMenu';
import LocationMap from '../components/LocationMap';
import PropertyCard from '../components/PropertyCard';
import PopularLocation from '../components/PopularLocation';
import About from '../components/About';
import News from '../components/News';
import { Link } from 'react-router-dom';
import { FaArrowRightLong } from "react-icons/fa6";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800';

const toAssetUrl = (path) => {
  if (!path) return DEFAULT_IMAGE;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path}`;
};

const mapApiProperty = (p) => ({
  id: p.id,
  title: p.title,
  location: `${p.city}, ${p.province}`,
  price: Number(p.price || 0).toLocaleString('th-TH'),
  rentPrice: p.rentPrice ? Number(p.rentPrice).toLocaleString('th-TH') : null,
  listingType: p.listingType || 'SELL',
  bed: p.bedrooms,
  bath: p.bathrooms,
  area: p.area,
  badge: p.status === 'AVAILABLE' ? 'Available' : p.status,
  image: toAssetUrl(p.images?.[0]),
  isFavorited: Boolean(p.isFavorited),
});

function Home() {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/properties?limit=8&sort=latest`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        const items = data.data || data.items || [];
        setHouses(items.map(mapApiProperty));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
<div>
      <div className="overflow-x-hidden min-h-screen relative">

      {/* Hero & Search Integration */}
      <div className="relative">
        <Hero />
        <div className="absolute left-1/2 -bottom-20 md:-bottom-24 lg:-bottom-28 xl:-bottom-32 -translate-x-1/2 w-full px-6 flex justify-center z-20">
          <PropertySearchMenu />
        </div>
      </div>

      <div className='relative top-[-80px]'>
        <LocationMap />
      </div>

      <div className="relative top-[-200px]">

        {/* Popular Locations Section */}
        <div className='mb-5'>
          <PopularLocation />
        </div>
        {/* Explore Section */}
        <section className="max-w-7xl mx-auto px-6 pb-24 xl:pb-32">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
            <div className="max-w-2xl xl:max-w-3xl">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-12 h-[2px] bg-[#B294D6]"></div>
                <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#B294D6] font-['prompt']">Handpicked for you</span>
              </div>
              <h2 className="text-5xl md:text-6xl xl:text-7xl font-bold tracking-tighter font-['inter'] text-zinc-900 leading-none">Explore more</h2>
              <p className="text-zinc-400 font-medium mt-4 font-['prompt'] text-lg">ค้นพบผลงานสถาปัตยกรรมชิ้นเอกที่ไม่เหมือนใครทั่วโลก</p>
            </div>
            <Link to="/listings" className="px-8 py-3 rounded-3xl xl:rounded-4xl bg-zinc-50 border border-zinc-200 font-black text-xs xl:text-sm uppercase tracking-widest hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all duration-500 shadow-sm active:scale-95 flex items-center gap-2">
              View all <span className='text-[20px]'><FaArrowRightLong /></span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {houses.slice(0, 8).map(house => (
              <PropertyCard key={house.id} {...house} />
            ))}
          </div>


        </section>
        {/* News Section */}
        <div className='relative top-[-100px]'>
          <News />
        </div>

        {/* About Company Section */}
        <div className='relative top-[-100px]'>
          <About />
        </div>

      </div>

    </div>
</div>
  );
}

export default Home;
