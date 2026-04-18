import React from 'react';
import { Link } from 'react-router-dom';
import { X, GitCompareArrows } from 'lucide-react';
import { useCompare } from '../context/CompareContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=400';
const toAssetUrl = (path) => {
  if (!path) return DEFAULT_IMAGE;
  if (path.startsWith('http')) return path;
  return `${API_ORIGIN}${path}`;
};

const CompareTray = () => {
  const { items, remove, clear, max } = useCompare();
  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-3xl font-['Prompt']">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl border border-zinc-200 shadow-2xl p-3 flex items-center gap-3">
        <div className="flex items-center gap-2 shrink-0 pl-2">
          <div className="w-9 h-9 rounded-full bg-[#B294D6]/15 flex items-center justify-center">
            <GitCompareArrows size={16} className="text-[#B294D6]" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-zinc-800">เปรียบเทียบ</p>
            <p className="text-[10px] text-zinc-400">{items.length}/{max}</p>
          </div>
        </div>

        <div className="flex-1 flex gap-2 overflow-x-auto">
          {items.map((p) => (
            <div key={p.id} className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 group">
              <img src={toAssetUrl(p.image)} alt={p.title} className="w-full h-full object-cover" />
              <button
                onClick={() => remove(p.id)}
                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                aria-label="remove"
              >
                <X size={10} />
              </button>
            </div>
          ))}
          {[...Array(Math.max(0, 2 - items.length))].map((_, i) => (
            <div key={i} className="shrink-0 w-16 h-16 rounded-xl border-2 border-dashed border-zinc-200 hidden sm:block" />
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={clear}
            className="px-3 py-2 text-xs text-zinc-500 hover:text-red-500 font-medium transition-colors hidden sm:inline"
          >
            ล้าง
          </button>
          <Link
            to="/compare"
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${items.length >= 2 ? 'bg-[#B294D6] text-white hover:bg-[#9a7bc0] shadow-lg shadow-[#B294D6]/30' : 'bg-zinc-100 text-zinc-400 cursor-not-allowed pointer-events-none'}`}
          >
            เปรียบเทียบ →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CompareTray;
