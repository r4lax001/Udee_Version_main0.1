import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import bgimage from '../assets/unnamed.png';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const LocationMap = () => {
  const [nearby, setNearby] = useState(null);

  useEffect(() => {
    // Default coords: Bangkok center
    const lat = 13.7563;
    const lng = 100.5018;

    fetch(`${API_BASE}/locations/nearby?lat=${lat}&lng=${lng}&radius=10`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        const items = data.data || [];
        if (items.length > 0) setNearby(items[0]);
      })
      .catch(() => {});
  }, []);

  const displayTitle = nearby?.title || 'Modern Luxury Villa';
  const displayAddress = nearby?.address || '93 ลุมพินีคอนโดทาวน์รามอินทรา-ลาดปลาเค้า, Lat Pla Khao Rd, Anusawari, Bang Khen, Bangkok 10220';
  const displayBadge = nearby?.is_mock_data === false ? 'Nearby' : 'Premium Listing';

  return (
    <section className="max-w-[1920px] mx-auto">
      <div className="relative h-[600px] xl:h-[700px] overflow-hidden " >
        {/* Placeholder for Map - Ultra Light Style */}
        <div style={{ backgroundImage: `url(${bgimage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} className="absolute inset-0"></div>
        
        {/* Animated Location Pin */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-32 h-32 bg-[#B294D6] rounded-full animate-ping duration-[3s]"></div>
            <div className="relative w-14 h-14 bg-[#B294D6] rounded-[22px] flex items-center justify-center text-white shadow-2xl border-4 border-white rotate-12 hover:rotate-0 transition-transform duration-500">
              <MapPin size={28} />
            </div>
          </div>
        </div>

        {/* Address Card */}
        <div className="relative bottom-10 border border-zinc-200 left-[54%] top-[200px] md:w-[420px] xl:w-[480px] bg-white/80 backdrop-blur-2xl p-8 xl:p-7  xl:rounded-[20px] shadow-[0_40px_80px_-15px_rgba(0,0,0,0.15)] group-hover:translate-y-[-10px] transition-transform duration-700">
          <div className="flex items-start gap-6">
            <div className="p-4 bg-[#B294D6] rounded-[9px] text-white shadow-md">
              <Navigation size={28} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-zinc-100 rounded-md text-[10px] font-black uppercase tracking-widest text-zinc-500">{displayBadge}</span>
              </div>
              <h4 className="text-2xl xl:text-3xl font-bold text-zinc-900 mb-1.5 tracking-tight leading-none font-['inter'] ">{displayTitle}</h4>
              <p className="text-zinc-500 text-sm xl:text-base font-medium leading-relaxed opacity-80 font-['Prompt']"> {displayAddress}</p>
              {nearby?.id && (
                <Link to={`/property/${nearby.id}`} className="inline-block mt-3 text-xs text-[#B294D6] font-medium hover:underline font-['Prompt']">
                  ดูรายละเอียด →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationMap;
