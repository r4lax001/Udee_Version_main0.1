import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, X, Home, Bed, Bath, Maximize2, MapPin, GitCompareArrows } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import useSeo from '../utils/useSeo';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800';
const toAssetUrl = (path) => {
  if (!path) return DEFAULT_IMAGE;
  if (path.startsWith('http')) return path;
  return `${API_ORIGIN}${path}`;
};

const fmt = (v) => (v == null || v === '' ? '-' : v);
const fmtPrice = (v) => (v ? `฿${Number(v).toLocaleString('th-TH')}` : '-');

const Compare = () => {
  const { items, remove, clear } = useCompare();

  useSeo({ title: 'เปรียบเทียบประกาศ — UDEE' });

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#f7f7f9] pt-24 pb-20 font-['Prompt']">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="w-20 h-20 rounded-full bg-[#B294D6]/10 flex items-center justify-center mx-auto mb-5">
            <GitCompareArrows size={32} className="text-[#B294D6]" />
          </div>
          <h1 className="text-2xl font-medium text-zinc-900 mb-2">ยังไม่มีประกาศให้เปรียบเทียบ</h1>
          <p className="text-sm text-zinc-500 mb-8">เลือกประกาศอย่างน้อย 2 รายการจากหน้ารายการประกาศ</p>
          <Link to="/listings" className="inline-block px-6 py-3 bg-[#B294D6] text-white rounded-xl font-medium hover:bg-[#9a7bc0] transition-all">
            ไปเลือกประกาศ
          </Link>
        </div>
      </div>
    );
  }

  const rows = [
    { label: 'ราคาขาย',   key: 'price', render: (p) => fmtPrice(p.price) },
    { label: 'ค่าเช่า',   key: 'rentPrice', render: (p) => p.rentPrice ? `${fmtPrice(p.rentPrice)}/เดือน` : '-' },
    { label: 'ประเภท',    key: 'type', render: (p) => fmt(p.type) },
    { label: 'สถานะ',     key: 'status', render: (p) => fmt(p.status) },
    { label: 'ห้องนอน',   key: 'bedrooms', icon: Bed, render: (p) => fmt(p.bedrooms) },
    { label: 'ห้องน้ำ',   key: 'bathrooms', icon: Bath, render: (p) => fmt(p.bathrooms) },
    { label: 'พื้นที่',   key: 'area', icon: Maximize2, render: (p) => p.area ? `${p.area} ตร.ม.` : '-' },
    { label: 'ที่ตั้ง',   key: 'location', icon: MapPin, render: (p) => fmt(p.city && p.province ? `${p.city}, ${p.province}` : p.location) },
  ];

  return (
    <div className="min-h-screen bg-[#f7f7f9] pt-20 pb-20 font-['Prompt']">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between py-4">
          <Link to="/listings" className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 font-medium">
            <ArrowLeft size={16} /> กลับไปหน้ารายการ
          </Link>
          <button onClick={clear} className="text-sm text-zinc-500 hover:text-red-500 font-medium transition-colors">
            ล้างทั้งหมด
          </button>
        </div>

        <h1 className="text-2xl md:text-3xl font-medium text-zinc-900 mb-6">เปรียบเทียบประกาศ ({items.length})</h1>

        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-zinc-100">
                <th className="w-32 md:w-40 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider px-4 py-3 bg-zinc-50">หัวข้อ</th>
                {items.map((p) => (
                  <th key={p.id} className="text-left p-4 align-top min-w-[200px]">
                    <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-3 bg-zinc-100">
                      <img src={toAssetUrl(p.image)} alt={p.title} className="w-full h-full object-cover" />
                      <button
                        onClick={() => remove(p.id)}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 hover:bg-red-500 hover:text-white text-zinc-700 flex items-center justify-center shadow-md transition-all"
                        aria-label="remove"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <Link to={`/property/${p.id}`} className="block text-sm font-medium text-zinc-900 hover:text-[#B294D6] line-clamp-2 transition-colors">
                      {p.title || 'ไม่มีชื่อ'}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const Icon = row.icon || Home;
                return (
                  <tr key={row.key} className="border-b border-zinc-50 last:border-0">
                    <td className="px-4 py-3 text-xs font-medium text-zinc-500 bg-zinc-50/50">
                      <div className="flex items-center gap-2">
                        <Icon size={14} className="text-[#B294D6]" />
                        {row.label}
                      </div>
                    </td>
                    {items.map((p) => (
                      <td key={p.id} className="px-4 py-3 text-sm text-zinc-800 font-medium">
                        {row.render(p)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Compare;
