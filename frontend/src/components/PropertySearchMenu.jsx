import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronDown, Train, SlidersHorizontal, ArrowLeft, X } from 'lucide-react';
import btsLogo from '../assets/logo/BTS.png';
import mrtLogo from '../assets/logo/mrt.png';
import arlLogo from '../assets/logo/arl.png';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const BTSLogo = () => <img src={btsLogo} className='w-12 h-12 xl:w-14 xl:h-14' alt="BTS" />;
const MRTLogo = () => <img src={mrtLogo} className='w-12 h-12 xl:w-14 xl:h-14' alt="MRT" />;
const ARLLogo = () => <img src={arlLogo} className='w-12 h-12 xl:w-14 xl:h-14' alt="ARL" />;

// ── Popup wrapper ─────────────────────────────────────────────────────────────
const Popup = ({ open, onClose, anchorRef, children }) => {
  const popupRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (
        popupRef.current && !popupRef.current.contains(e.target) &&
        anchorRef.current && !anchorRef.current.contains(e.target)
      ) onClose();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, onClose, anchorRef]);
  if (!open) return null;
  return (
    <div
      ref={popupRef}
      className="absolute z-50 mt-3 bg-white rounded-[20px] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18)] border border-zinc-100 overflow-hidden"
      style={{ minWidth: 280 }}
    >
      {children}
    </div>
  );
};

// ── Property Type popup ───────────────────────────────────────────────────────
const PROPERTY_TYPE_OPTIONS = [
  { label: 'อสังหาทั้งหมด', value: '' },
  { label: 'คอนโด', value: 'CONDO' },
  { label: 'บ้านเดี่ยว', value: 'HOUSE' },
  { label: 'ที่ดิน', value: 'LAND' },
  { label: 'ตึกแถว', value: 'COMMERCIAL' },
  { label: 'อพาร์ทเมนท์', value: 'APARTMENT' },
  { label: 'ทาวน์เฮ้าส์', value: 'TOWNHOUSE' },
];

const PropertyTypePopup = ({ selected, onSelect, onClose }) => (
  <div className="p-5 w-72">
    <div className="flex items-center gap-3 mb-5">
      <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 transition-colors">
        <ArrowLeft size={18} />
      </button>
      <span className="font-medium text-zinc-800 text-sm font-['Prompt']">ประเภทอสังหาริมทรัพย์</span>
    </div>
    <div className="flex flex-wrap gap-2">
      {PROPERTY_TYPE_OPTIONS.map((t) => (
        <button
          key={t.value}
          onClick={() => { onSelect(t.value); onClose(); }}
          className={`px-4 py-2 rounded-full text-xs border transition-all duration-300 font-['Prompt'] ${
            selected === t.value
              ? 'bg-[#B294D6] border-[#B294D6] text-white shadow-[0_4px_12px_-4px_rgba(178,148,214,0.6)]'
              : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6] hover:text-[#B294D6]'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  </div>
);

// ── BTS/MRT popup ─────────────────────────────────────────────────────────────
const TrainPopup = ({ selectedStation, onSelect }) => {
  const [query, setQuery] = useState('');
  const [stations, setStations] = useState([]);
  const [filterType, setFilterType] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filterType) params.set('type', filterType);
    if (query) params.set('q', query);
    fetch(`${API_BASE}/locations/transport?${params.toString()}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setStations(data.data || []))
      .catch(() => setStations([]));
  }, [filterType, query]);

  return (
    <div className="p-5 w-72">
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="font-medium text-zinc-800 text-sm font-['Prompt']">รถไฟฟ้า</span>
        {selectedStation && (
          <button onClick={() => onSelect('')} className="text-xs text-[#B294D6] underline font-['Prompt']">ล้าง</button>
        )}
      </div>
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="text"
          placeholder="ค้นหาสถานี BTS MRT ARL..."
          className="w-full pl-8 pr-3 py-2.5 bg-zinc-50 rounded-full text-xs text-zinc-700 outline-none border border-transparent focus:border-[#B294D6]/40 transition-all font-['Prompt'] placeholder:text-zinc-300"
        />
      </div>
      <div className="flex gap-4 justify-center py-2">
        {[{ Logo: BTSLogo, label: 'BTS' }, { Logo: MRTLogo, label: 'MRT' }, { Logo: ARLLogo, label: 'ARL' }].map(({ Logo, label }) => (
          <button
            key={label}
            onClick={() => setFilterType(prev => prev === label ? null : label)}
            className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-colors group ${filterType === label ? 'bg-[#B294D6]/10' : 'hover:bg-zinc-50'}`}
          >
            <Logo />
            <span className={`text-[10px] font-['Prompt'] transition-colors ${filterType === label ? 'text-[#B294D6]' : 'text-zinc-500 group-hover:text-[#B294D6]'}`}>{label}</span>
          </button>
        ))}
      </div>
      {stations.length > 0 && (
        <div className="mt-2 max-h-48 overflow-y-auto space-y-1">
          {stations.map(s => (
            <button
              key={s.id}
              onClick={() => onSelect(s.name)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-['Prompt'] transition-colors ${selectedStation === s.name ? 'bg-[#B294D6]/10 text-[#B294D6]' : 'text-zinc-600 hover:bg-zinc-50'}`}
            >
              <span>{s.name}</span>
              <span className="text-[10px] text-zinc-400">{s.type}{s.distanceKm ? ` · ${s.distanceKm} km` : ''}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Filter popup ──────────────────────────────────────────────────────────────
const PRICE_RANGES = [
  { label: '0 – 5,000 บาท',          min: 0,       max: 5000 },
  { label: '5,000 – 15,000 บาท',      min: 5000,    max: 15000 },
  { label: '15,000 – 30,000 บาท',     min: 15000,   max: 30000 },
  { label: '30,000 – 50,000 บาท',     min: 30000,   max: 50000 },
  { label: '50,000 – 100,000 บาท',    min: 50000,   max: 100000 },
  { label: '1,000,000 – 5,000,000 บาท', min: 1000000, max: 5000000 },
  { label: '5,000,000 บาท ขึ้นไป',   min: 5000000, max: null },
];

const AREA_RANGES = [
  { label: '0 – 30 ตรม.',    min: 0,   max: 30 },
  { label: '30 – 60 ตรม.',   min: 30,  max: 60 },
  { label: '60 – 120 ตรม.',  min: 60,  max: 120 },
  { label: '120 – 300 ตรม.', min: 120, max: 300 },
  { label: '300 ตรม. ขึ้นไป', min: 300, max: null },
];

const ROOM_OPTIONS = [1, 2, 3, 4, 5];

const FILTER_SECTIONS = [
  { key: 'price',    label: 'ราคา' },
  { key: 'area',     label: 'พื้นที่ใช้สอย' },
  { key: 'bedroom',  label: 'ห้องนอน' },
  { key: 'bathroom', label: 'ห้องน้ำ' },
];

const FilterPopup = ({ filters, onFiltersChange, onClose }) => {
  const [activeSection, setActiveSection] = useState(null);
  const [priceMin, setPriceMin] = useState(filters.minPrice || '');
  const [priceMax, setPriceMax] = useState(filters.maxPrice || '');
  const [areaMin, setAreaMin] = useState(filters.minArea || '');
  const [areaMax, setAreaMax] = useState(filters.maxArea || '');

  const activeCount = [
    filters.minPrice, filters.maxPrice,
    filters.minArea, filters.maxArea,
    filters.bedrooms, filters.bathrooms,
  ].filter(v => v !== '' && v !== null && v !== undefined).length;

  const applyCustomPrice = () => {
    onFiltersChange({ minPrice: priceMin, maxPrice: priceMax });
    setActiveSection(null);
  };

  const applyCustomArea = () => {
    onFiltersChange({ minArea: areaMin, maxArea: areaMax });
    setActiveSection(null);
  };

  const clearAll = () => {
    onFiltersChange({ minPrice: '', maxPrice: '', minArea: '', maxArea: '', bedrooms: '', bathrooms: '' });
    setPriceMin(''); setPriceMax(''); setAreaMin(''); setAreaMax('');
  };

  if (activeSection === 'price') return (
    <div className="p-5 w-72">
      <button onClick={() => setActiveSection(null)} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-800 mb-4 transition-colors">
        <ArrowLeft size={16} /><span className="text-sm font-['Prompt']">ราคา</span>
      </button>
      <div className="flex gap-2 mb-4">
        <div className="flex-1">
          <div className="text-[10px] text-zinc-400 mb-1 font-['Prompt']">ตั้งแต่</div>
          <input value={priceMin} onChange={e => setPriceMin(e.target.value)} placeholder="บาท"
            className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#B294D6] font-['Prompt'] transition-all" />
        </div>
        <div className="flex-1">
          <div className="text-[10px] text-zinc-400 mb-1 font-['Prompt']">ไม่เกิน</div>
          <input value={priceMax} onChange={e => setPriceMax(e.target.value)} placeholder="บาท"
            className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#B294D6] font-['Prompt'] transition-all" />
        </div>
      </div>
      <button onClick={applyCustomPrice} className="w-full mb-3 py-2 bg-[#B294D6] text-white rounded-xl text-xs font-['Prompt'] hover:bg-[#A382C9] transition-colors">
        ใช้ช่วงนี้
      </button>
      <div className="text-[10px] text-zinc-400 mb-2 font-['Prompt']">ช่วงราคาแนะนำ</div>
      <div className="flex flex-col gap-1.5">
        {PRICE_RANGES.map(r => (
          <button key={r.label}
            onClick={() => { onFiltersChange({ minPrice: r.min ?? '', maxPrice: r.max ?? '' }); setActiveSection(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs border text-left transition-all font-['Prompt'] ${
              String(filters.minPrice) === String(r.min) && String(filters.maxPrice) === String(r.max ?? '')
                ? 'bg-[#B294D6]/10 border-[#B294D6] text-[#B294D6]'
                : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6]/50'
            }`}>
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );

  if (activeSection === 'area') return (
    <div className="p-5 w-72">
      <button onClick={() => setActiveSection(null)} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-800 mb-4 transition-colors">
        <ArrowLeft size={16} /><span className="text-sm font-['Prompt']">พื้นที่ใช้สอย</span>
      </button>
      <div className="flex gap-2 mb-4">
        <div className="flex-1">
          <div className="text-[10px] text-zinc-400 mb-1 font-['Prompt']">ตั้งแต่</div>
          <input value={areaMin} onChange={e => setAreaMin(e.target.value)} placeholder="ตรม."
            className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#B294D6] font-['Prompt'] transition-all" />
        </div>
        <div className="flex-1">
          <div className="text-[10px] text-zinc-400 mb-1 font-['Prompt']">ไม่เกิน</div>
          <input value={areaMax} onChange={e => setAreaMax(e.target.value)} placeholder="ตรม."
            className="w-full border border-zinc-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#B294D6] font-['Prompt'] transition-all" />
        </div>
      </div>
      <button onClick={applyCustomArea} className="w-full mb-3 py-2 bg-[#B294D6] text-white rounded-xl text-xs font-['Prompt'] hover:bg-[#A382C9] transition-colors">
        ใช้ช่วงนี้
      </button>
      <div className="text-[10px] text-zinc-400 mb-2 font-['Prompt']">ขนาดพื้นที่แนะนำ</div>
      <div className="flex flex-col gap-1.5">
        {AREA_RANGES.map(r => (
          <button key={r.label}
            onClick={() => { onFiltersChange({ minArea: r.min ?? '', maxArea: r.max ?? '' }); setActiveSection(null); }}
            className={`px-4 py-2.5 rounded-xl text-xs border text-left transition-all font-['Prompt'] ${
              String(filters.minArea) === String(r.min) && String(filters.maxArea) === String(r.max ?? '')
                ? 'bg-[#B294D6]/10 border-[#B294D6] text-[#B294D6]'
                : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6]/50'
            }`}>
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );

  if (activeSection === 'bedroom') return (
    <div className="p-5 w-72">
      <button onClick={() => setActiveSection(null)} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-800 mb-4 transition-colors">
        <ArrowLeft size={16} /><span className="text-sm font-['Prompt']">ห้องนอน (ขั้นต่ำ)</span>
      </button>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => { onFiltersChange({ bedrooms: '' }); setActiveSection(null); }}
          className={`px-5 py-2.5 rounded-xl text-xs border transition-all font-['Prompt'] ${!filters.bedrooms ? 'bg-[#B294D6]/10 border-[#B294D6] text-[#B294D6]' : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6]/50'}`}>
          ทั้งหมด
        </button>
        {ROOM_OPTIONS.map(n => (
          <button key={n} onClick={() => { onFiltersChange({ bedrooms: n }); setActiveSection(null); }}
            className={`px-5 py-2.5 rounded-xl text-xs border transition-all font-['Prompt'] ${String(filters.bedrooms) === String(n) ? 'bg-[#B294D6]/10 border-[#B294D6] text-[#B294D6]' : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6]/50'}`}>
            {n}+ ห้อง
          </button>
        ))}
      </div>
    </div>
  );

  if (activeSection === 'bathroom') return (
    <div className="p-5 w-72">
      <button onClick={() => setActiveSection(null)} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-800 mb-4 transition-colors">
        <ArrowLeft size={16} /><span className="text-sm font-['Prompt']">ห้องน้ำ (ขั้นต่ำ)</span>
      </button>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => { onFiltersChange({ bathrooms: '' }); setActiveSection(null); }}
          className={`px-5 py-2.5 rounded-xl text-xs border transition-all font-['Prompt'] ${!filters.bathrooms ? 'bg-[#B294D6]/10 border-[#B294D6] text-[#B294D6]' : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6]/50'}`}>
          ทั้งหมด
        </button>
        {ROOM_OPTIONS.map(n => (
          <button key={n} onClick={() => { onFiltersChange({ bathrooms: n }); setActiveSection(null); }}
            className={`px-5 py-2.5 rounded-xl text-xs border transition-all font-['Prompt'] ${String(filters.bathrooms) === String(n) ? 'bg-[#B294D6]/10 border-[#B294D6] text-[#B294D6]' : 'border-zinc-200 text-zinc-600 hover:border-[#B294D6]/50'}`}>
            {n}+ ห้อง
          </button>
        ))}
      </div>
    </div>
  );

  // Default menu
  return (
    <div className="p-5 w-64">
      <div className="flex items-center justify-between mb-4">
        <span className="font-medium text-zinc-800 text-sm font-['Prompt']">กรอง</span>
        {activeCount > 0 && (
          <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-600 transition-colors font-['Prompt']">
            ล้างทั้งหมด ({activeCount})
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {FILTER_SECTIONS.map(s => {
          const hasValue =
            (s.key === 'price' && (filters.minPrice || filters.maxPrice)) ||
            (s.key === 'area' && (filters.minArea || filters.maxArea)) ||
            (s.key === 'bedroom' && filters.bedrooms) ||
            (s.key === 'bathroom' && filters.bathrooms);
          return (
            <button key={s.key} onClick={() => setActiveSection(s.key)}
              className={`flex items-center justify-between px-4 py-3 border rounded-xl text-sm transition-all font-['Prompt'] ${
                hasValue
                  ? 'border-[#B294D6] text-[#B294D6] bg-[#B294D6]/5'
                  : 'border-zinc-200 text-zinc-700 hover:border-[#B294D6] hover:text-[#B294D6]'
              }`}>
              <span>{s.label}</span>
              <div className="flex items-center gap-2">
                {hasValue && <div className="w-2 h-2 rounded-full bg-[#B294D6]" />}
                <ChevronDown size={14} className="-rotate-90" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const PropertySearchMenu = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('rent');
  const [openPopup, setOpenPopup] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  // Filter state
  const [propertyType, setPropertyType] = useState('');
  const [selectedStation, setSelectedStation] = useState('');
  const [filters, setFilters] = useState({
    minPrice: '', maxPrice: '',
    minArea: '', maxArea: '',
    bedrooms: '', bathrooms: '',
  });

  const propertyRef = useRef(null);
  const trainRef = useRef(null);
  const filterRef = useRef(null);

  const toggle = (name) => setOpenPopup(prev => prev === name ? null : name);
  const close = () => setOpenPopup(null);

  const handleFiltersChange = useCallback((patch) => {
    setFilters(prev => ({ ...prev, ...patch }));
  }, []);

  // Autocomplete
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      fetch(`${API_BASE}/locations/search?q=${encodeURIComponent(searchQuery)}`)
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(data => setSuggestions(data.data || []))
        .catch(() => setSuggestions([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // ── Build URL params and navigate ─────────────────────────────────────────
  const buildParams = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (propertyType) params.set('type', propertyType);
    if (activeTab) params.set('listingType', activeTab);
    if (selectedStation) params.set('station', selectedStation);
    if (filters.minPrice !== '') params.set('minPrice', filters.minPrice);
    if (filters.maxPrice !== '') params.set('maxPrice', filters.maxPrice);
    if (filters.minArea !== '') params.set('minArea', filters.minArea);
    if (filters.maxArea !== '') params.set('maxArea', filters.maxArea);
    if (filters.bedrooms !== '') params.set('bedrooms', filters.bedrooms);
    if (filters.bathrooms !== '') params.set('bathrooms', filters.bathrooms);
    return params;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = buildParams();
    // Log the search
    fetch(`${API_BASE}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}) },
      body: JSON.stringify({
        mode: 'log',
        query: searchQuery.trim() || null,
        propertyType: propertyType || null,
        listingType: activeTab,
        station: selectedStation || null,
        minPrice: filters.minPrice || null,
        maxPrice: filters.maxPrice || null,
        minArea: filters.minArea || null,
        maxArea: filters.maxArea || null,
        bedrooms: filters.bedrooms || null,
        bathrooms: filters.bathrooms || null,
      }),
    }).catch(() => {});
    navigate(`/listings?${params.toString()}`);
  };

  // Active filter count badge
  const filterCount = [
    filters.minPrice, filters.maxPrice,
    filters.minArea, filters.maxArea,
    filters.bedrooms, filters.bathrooms,
  ].filter(v => v !== '' && v !== null && v !== undefined).length;

  const propertyTypeLabel = PROPERTY_TYPE_OPTIONS.find(o => o.value === propertyType)?.label || 'อสังหาทั้งหมด';

  return (
    <div className="w-full relative top-[-100px] max-w-4xl xl:max-w-5xl mx-auto bg-white/95 backdrop-blur-2xl rounded-[30px] xl:rounded-[36px] shadow-[0_32px_80px_-16px_rgba(0,0,0,0.12)] p-5 md:p-5 xl:p-6 border border-white flex flex-col items-center transition-all duration-700 hover:shadow-[0_48px_96px_-24px_rgba(0,0,0,0.15)] font-['Prompt']">

      {/* Tab */}
      <div className="flex justify-center mb-5">
        <div className="flex bg-zinc-100/80 p-1.5 max-w-full rounded-full shadow-inner relative overflow-hidden">
          <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-[#B294D6] rounded-full shadow-[0_8px_20px_-4px_rgba(178,148,214,0.6)] transition-all duration-500 ease-out z-0 ${activeTab === 'rent' ? 'left-1.5' : 'left-[calc(50%+3px)]'}`}></div>
          <button onClick={() => setActiveTab('rent')} className={`px-8 md:px-12 xl:px-14 py-3 xl:py-4 rounded-full text-xs md:text-sm xl:text-base font-medium uppercase tracking-[0.2em] transition-all duration-500 relative z-10 ${activeTab === 'rent' ? 'text-white' : 'text-zinc-400 hover:text-zinc-600'}`}>เช่า</button>
          <button onClick={() => setActiveTab('buy')} className={`px-8 md:px-12 xl:px-14 py-3 xl:py-4 rounded-full text-xs md:text-sm xl:text-base font-medium uppercase tracking-[0.2em] transition-all duration-500 relative z-10 ${activeTab === 'buy' ? 'text-white' : 'text-zinc-400 hover:text-zinc-600'}`}>ซื้อ</button>
        </div>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="relative w-full mb-5 group">
        <div className="absolute inset-y-0 left-6 md:left-10 flex items-center pointer-events-none z-10">
          <Search className="h-6 w-6 text-zinc-400 group-focus-within:text-[#B294D6] group-focus-within:scale-110 transition-all duration-500" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-zinc-20 border-2 border-zinc-100 text-zinc-900 text-md md:text-lg xl:text-xl md:rounded-[38px] block pl-15 md:pl-20 xl:pl-24 pr-32 md:pr-44 xl:pr-48 py-5 md:py-8 xl:py-6 shadow-sm transition-all duration-500 focus:bg-white focus:border-[#B294D6]/30 focus:shadow-[0_24px_48px_-12px_rgba(178,148,214,0.1)] outline-none placeholder:text-zinc-300 font-['Prompt']"
          placeholder="ทำเล, จังหวัด, ย่าน, รถไฟฟ้า..."
          autoComplete="off"
        />
        {/* Autocomplete */}
        {suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-zinc-100 z-50 overflow-hidden">
            {suggestions.map((s, i) => (
              <button key={i} type="button"
                onClick={() => { setSearchQuery(s.address); setSuggestions([]); }}
                className="w-full text-left px-6 py-3 text-sm text-zinc-700 hover:bg-[#B294D6]/5 hover:text-[#B294D6] transition-colors font-['Prompt']">
                {s.address}
              </button>
            ))}
          </div>
        )}
        <div className="absolute right-2 md:right-4 inset-y-2 md:inset-y-4 flex items-center">
          <button type="submit" className="bg-[#B294D6] text-white h-full px-6 md:px-12 xl:px-14 rounded-[18px] md:rounded-[32px] xl:rounded-[36px] text-sm md:text-base xl:text-lg uppercase tracking-widest hover:bg-[#A382C9] hover:shadow-[0_12px_24px_-8px_rgba(178,148,214,0.5)] transition-all active:scale-95 flex items-center justify-center font-['Prompt']">
            <span className="hidden md:inline">ค้นหา</span>
            <Search className="md:hidden h-5 w-5" />
          </button>
        </div>
      </form>

      {/* Active filter chips */}
      {(propertyType || selectedStation || filterCount > 0) && (
        <div className="flex flex-wrap gap-2 mb-3 w-full justify-center">
          {propertyType && (
            <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs font-['Prompt']">
              {propertyTypeLabel}
              <button onClick={() => setPropertyType('')}><X size={12} /></button>
            </span>
          )}
          {selectedStation && (
            <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs font-['Prompt']">
              <Train size={11} /> {selectedStation}
              <button onClick={() => setSelectedStation('')}><X size={12} /></button>
            </span>
          )}
          {(filters.minPrice || filters.maxPrice) && (
            <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs font-['Prompt']">
              ราคา {filters.minPrice ? `฿${Number(filters.minPrice).toLocaleString()}` : '0'} – {filters.maxPrice ? `฿${Number(filters.maxPrice).toLocaleString()}` : '∞'}
              <button onClick={() => handleFiltersChange({ minPrice: '', maxPrice: '' })}><X size={12} /></button>
            </span>
          )}
          {(filters.minArea || filters.maxArea) && (
            <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs font-['Prompt']">
              พื้นที่ {filters.minArea || 0}–{filters.maxArea || '∞'} ตรม.
              <button onClick={() => handleFiltersChange({ minArea: '', maxArea: '' })}><X size={12} /></button>
            </span>
          )}
          {filters.bedrooms && (
            <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs font-['Prompt']">
              {filters.bedrooms}+ ห้องนอน
              <button onClick={() => handleFiltersChange({ bedrooms: '' })}><X size={12} /></button>
            </span>
          )}
          {filters.bathrooms && (
            <span className="flex items-center gap-1 px-3 py-1 bg-[#B294D6]/10 text-[#B294D6] rounded-full text-xs font-['Prompt']">
              {filters.bathrooms}+ ห้องน้ำ
              <button onClick={() => handleFiltersChange({ bathrooms: '' })}><X size={12} /></button>
            </span>
          )}
        </div>
      )}

      {/* Filter buttons row */}
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5">

        {/* Property Type */}
        <div className="relative">
          <button
            ref={propertyRef}
            onClick={() => toggle('property')}
            className={`flex items-center gap-2 md:gap-3 px-5 md:px-8 py-3 md:py-4 bg-white border rounded-full text-[10px] md:text-xs uppercase tracking-[0.2em] transition-all duration-500 group shadow-sm hover:shadow-xl hover:-translate-y-1 font-['Prompt'] ${openPopup === 'property' || propertyType ? 'border-[#B294D6] text-[#B294D6] bg-[#B294D6]/5 shadow-xl -translate-y-1' : 'border-zinc-100 text-zinc-500 hover:border-[#B294D6] hover:text-[#B294D6] hover:bg-[#B294D6]/5'}`}
          >
            <span>{propertyTypeLabel}</span>
            <ChevronDown size={16} className={`transition-transform duration-500 ${openPopup === 'property' ? 'rotate-180' : 'group-hover:rotate-180'}`} />
          </button>
          <Popup open={openPopup === 'property'} onClose={close} anchorRef={propertyRef}>
            <PropertyTypePopup selected={propertyType} onSelect={setPropertyType} onClose={close} />
          </Popup>
        </div>

        {/* Train */}
        <div className="relative">
          <button
            ref={trainRef}
            onClick={() => toggle('train')}
            className={`flex items-center gap-2 md:gap-3 px-5 md:px-8 py-3 md:py-4 bg-white border rounded-full text-[10px] md:text-xs uppercase tracking-[0.2em] transition-all duration-500 group shadow-sm hover:shadow-xl hover:-translate-y-1 font-['Prompt'] ${openPopup === 'train' || selectedStation ? 'border-[#B294D6] text-[#B294D6] bg-[#B294D6]/5 shadow-xl -translate-y-1' : 'border-zinc-100 text-zinc-500 hover:border-[#B294D6] hover:text-[#B294D6] hover:bg-[#B294D6]/5'}`}
          >
            <Train size={16} className={openPopup === 'train' ? '' : 'group-hover:animate-bounce'} />
            <span>{selectedStation || 'รถไฟฟ้า'}</span>
          </button>
          <Popup open={openPopup === 'train'} onClose={close} anchorRef={trainRef}>
            <TrainPopup selectedStation={selectedStation} onSelect={(s) => { setSelectedStation(s); close(); }} />
          </Popup>
        </div>

        {/* Filter */}
        <div className="relative">
          <button
            ref={filterRef}
            onClick={() => toggle('filter')}
            className={`flex items-center gap-2 md:gap-3 px-5 md:px-8 py-3 md:py-4 bg-white border rounded-full text-[10px] md:text-xs uppercase tracking-[0.2em] transition-all duration-500 group shadow-sm hover:shadow-xl hover:-translate-y-1 font-['Prompt'] ${openPopup === 'filter' || filterCount > 0 ? 'border-[#B294D6] text-[#B294D6] bg-[#B294D6]/5 shadow-xl -translate-y-1' : 'border-zinc-100 text-zinc-500 hover:border-[#B294D6] hover:text-[#B294D6] hover:bg-[#B294D6]/5'}`}
          >
            <SlidersHorizontal size={16} className={`transition-transform duration-500 ${openPopup === 'filter' ? 'rotate-90' : 'group-hover:rotate-90'}`} />
            <span>กรองเพิ่มเติม{filterCount > 0 ? ` (${filterCount})` : ''}</span>
          </button>
          <Popup open={openPopup === 'filter'} onClose={close} anchorRef={filterRef}>
            <FilterPopup filters={filters} onFiltersChange={handleFiltersChange} onClose={close} />
          </Popup>
        </div>

      </div>
    </div>
  );
};

export default PropertySearchMenu;
