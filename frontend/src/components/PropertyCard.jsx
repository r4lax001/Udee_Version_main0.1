import { useState } from 'react';
import { Heart, Star, GitCompareArrows } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBed } from "react-icons/fa";
import { FaBath } from "react-icons/fa";
import { BiSolidArea } from "react-icons/bi";
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// PropertyCard.jsx
function PropertyCard({ id, title, location, price, rentPrice, listingType, badge, bed, bath, area, rating, image, isFavorited }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { toggle: toggleCompare, has: inCompare, items: compareItems, max: compareMax } = useCompare();
  const [liked, setLiked] = useState(Boolean(isFavorited));
  const [saving, setSaving] = useState(false);

  const comparing = inCompare(id);

  const handleFavorite = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/connector/favorites/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: '{}',
      });
      const data = await res.json();
      const nextLiked = Boolean(data.isFavorited);
      setLiked(nextLiked);
      toast.success(nextLiked ? 'เพิ่มในรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว');
    } catch (err) {
      toast.error('ไม่สามารถบันทึกรายการโปรดได้');
    } finally {
      setSaving(false);
    }
  };

  const handleCompare = (e) => {
    e.preventDefault();
    if (!comparing && compareItems.length >= compareMax) {
      toast.warning(`เปรียบเทียบได้สูงสุด ${compareMax} รายการ`);
      return;
    }
    toggleCompare({ id, title, image, price, rentPrice, listingType, bedrooms: bed, bathrooms: bath, area, location });
    toast.info(comparing ? 'เอาออกจากรายการเปรียบเทียบ' : 'เพิ่มในรายการเปรียบเทียบ');
  };

  return (
    <Link to={`/property/${id}`} className="group rounded-2xl xl:rounded-3xl border border-zinc-200 overflow-hidden hover:-translate-y-2 transition-all duration-500 bg-white shadow-lg hover:shadow-2xl cursor-pointer font-['Inter'] hover:border-[#B294D6]/30 block">
      {/* Image */}
      <div className="relative h-48 md:h-52 xl:h-56 overflow-hidden">
        <img src={image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        <span className="absolute top-3 left-3 text-xs px-3 py-1.5 rounded-full bg-zinc-900 text-white font-semibold uppercase tracking-wider font-['Inter'] opacity-0 group-hover:opacity-100 transition-opacity duration-300">{badge || 'Featured'}</span>
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={handleFavorite}
            disabled={saving}
            className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-300 shadow-lg disabled:opacity-70"
            aria-label="favorite"
          >
            {saving
              ? <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
              : <Heart size={16} className={`transition-colors duration-300 ${liked ? "fill-red-500 text-red-500 scale-110" : "text-zinc-600 hover:text-red-400"}`} />
            }
          </button>
          <button
            onClick={handleCompare}
            className={`w-9 h-9 rounded-full backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-lg ${comparing ? 'bg-[#B294D6] text-white' : 'bg-white/90 text-zinc-600 hover:bg-white hover:text-[#B294D6]'}`}
            aria-label="compare"
            title={comparing ? 'เอาออกจากการเปรียบเทียบ' : 'เพิ่มในการเปรียบเทียบ'}
          >
            <GitCompareArrows size={15} />
          </button>
        </div>
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          {listingType === 'RENT' ? (
            <>
              <span className="text-lg xl:text-xl font-medium text-zinc-900 font-['Inter']">{rentPrice || price}</span>
              <span className="text-zinc-400 text-sm ml-1 font-medium font-['Inter']">/เดือน</span>
            </>
          ) : listingType === 'SELL_AND_RENT' ? (
            <>
              <span className="text-lg xl:text-xl font-medium text-zinc-900 font-['Inter']">{price}</span>
              <span className="text-zinc-400 text-xs ml-1 font-medium font-['Inter']"> | เช่า {rentPrice}/เดือน</span>
            </>
          ) : (
            <>
              <span className="text-lg xl:text-xl font-medium text-zinc-900 font-['Inter']">{price}</span>
              <span className="text-zinc-400 text-sm ml-1 font-medium font-['Inter']"> บาท</span>
            </>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 xl:p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-lg xl:text-xl text-zinc-900 line-clamp-1 font-['Inter'] group-hover:text-[#B294D6] transition-colors duration-300">{title}</h3>
          {rating && (
            <div className="flex items-center gap-1 bg-[#B294D6]/10 px-2 py-1 rounded-lg group-hover:bg-[#B294D6]/20 transition-colors duration-300">
              <Star size={12} className="text-[#B294D6] fill-[#B294D6] group-hover:rotate-12 transition-transform duration-300" />
              <span className="text-xs font-medium text-[#B294D6] font-['Inter']">{rating}</span>
            </div>
          )}
        </div>
        <p className="text-zinc-500 text-sm xl:text-base font-medium mb-4 flex items-center font-['Prompt'] group-hover:text-zinc-700 transition-colors duration-300">
          <span className="w-1.5 h-1.5 bg-[#B294D6] rounded-full mr-2 group-hover:scale-150 transition-transform duration-300"></span>
          {location}
        </p>
        <div className="flex items-center gap-4 xl:gap-6 text-sm xl:text-base text-zinc-600 font-medium font-['Prompt']">
          <span className="flex items-center gap-1 hover:text-zinc-900 transition-colors duration-300">
            <span className="w-8 h-8 rounded flex items-center justify-center text-xs transition-colors duration-300"><FaBed /></span>
            {bed || 3} 
          </span>
          <span className="flex items-center gap-1 hover:text-zinc-900 transition-colors duration-300">
            <span className="w-8 h-8 rounded flex items-center justify-center text-xs transition-colors duration-300"><FaBath /></span>
            {bath || 2} 
          </span>
          <span className="flex items-center gap-1 hover:text-zinc-900 transition-colors duration-300">
            <span className="w-8 h-8 rounded flex items-center justify-center text-xs transition-colors duration-300"><BiSolidArea /></span>
            {area || 120} 
          </span>
        </div>
      </div>
    </Link>
  );
}

export default PropertyCard