import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Users, Edit3, CheckCircle, XCircle, AlertCircle, LogOut, BarChart2, Shield, Trash2, Eye, Search, ChevronDown, TrendingUp, TrendingDown, Bell, X, MapPin, Bed, Bath, Maximize2, Phone, Mail, Calendar, Tag, DollarSign, Image } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// ── Sub-components ──────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, growth, color, prefix, delay }) => (
  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-shadow p-5 animate-fade-in-up" style={{ animationDelay: delay }}>
    <div className="flex items-center justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={19} className="text-white" />
      </div>
      {growth !== undefined && (
        <span className={`flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-full ${growth >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
          {growth >= 0 ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}
          {Math.abs(growth)}%
        </span>
      )}
    </div>
    <p className="text-2xl font-medium text-zinc-900 leading-none">{prefix}{value}</p>
    <p className="text-xs font-medium text-zinc-400 mt-1">{label}</p>
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    active:             { label: 'ใช้งาน',       color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    inactive:           { label: 'ปิดใช้งาน',    color: 'bg-zinc-100 text-zinc-500 border-zinc-200' },
    pending:            { label: 'รอตรวจสอบ',    color: 'bg-amber-50 text-amber-600 border-amber-100' },
    suspended:          { label: 'ระงับ',         color: 'bg-red-50 text-red-500 border-red-100' },
    deletion_requested: { label: 'รอลบ',          color: 'bg-red-50 text-red-500 border-red-100' },
    update_requested:   { label: 'รอแก้ไข',       color: 'bg-blue-50 text-blue-500 border-blue-100' },
  };
  const { label, color } = map[status] || map.inactive;
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-medium ${color}`}>{label}</span>;
};

// ── Admin Sidebar ───────────────────────────────────────────────
const AdminSidebar = ({ active, setActive, user, onLogout, pendingCount }) => {
  const navItems = [
    { id: 'overview',  icon: BarChart2, label: 'ภาพรวม' },
    { id: 'approval',  icon: AlertCircle, label: 'รออนุมัติ', badge: pendingCount },
    { id: 'listings',  icon: Edit3,     label: 'ประกาศทั้งหมด' },
    { id: 'users',     icon: Users,     label: 'สมาชิก' },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-[#1a1128] flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 px-6 py-5 border-b border-white/5 group">
        <div className="w-9 h-9 bg-[#B294D6] rounded-xl flex items-center justify-center shadow-md shadow-[#B294D6]/30 transition-all duration-300 group-hover:scale-110">
          <span className="text-white font-medium text-lg italic">U</span>
        </div>
        <div>
          <span className="text-xl font-medium tracking-tighter text-white uppercase">dee</span>
          <span className="block text-[9px] font-medium text-[#B294D6] uppercase tracking-widest -mt-0.5">Admin Panel</span>
        </div>
      </Link>

      {/* Admin badge */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
          <div className="w-9 h-9 rounded-full bg-[#B294D6] flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">{user?.name}</p>
            <span className="inline-flex items-center gap-1 text-[9px] font-medium text-[#B294D6]">
              <Shield size={9}/> Administrator
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ id, icon: Icon, label, badge }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
              active === id
                ? 'bg-[#B294D6]/20 text-[#B294D6]'
                : 'text-white/50 hover:bg-white/5 hover:text-white'
            }`}
          >
            {active === id && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#B294D6] rounded-r-full" />}
            <Icon size={16} className={active === id ? 'text-[#B294D6]' : ''} />
            <span className="flex-1 text-left">{label}</span>
            {badge > 0 && (
              <span className="px-1.5 py-0.5 bg-rose-500 text-white text-[9px] font-medium rounded-full">{badge}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-white/40 rounded-xl text-sm font-medium hover:bg-white/5 hover:text-red-400 transition-all"
        >
          <LogOut size={15} /> ออกจากระบบ
        </button>
      </div>
    </aside>
  );
};

// ── Overview View ───────────────────────────────────────────────
const OverviewView = () => {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [dailyStats, setDailyStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/admin/stats`, { headers: authH() }).then(r => r.json()),
      fetch(`${API_BASE}/admin/properties/pending`, { headers: authH() }).then(r => r.json()),
      fetch(`${API_BASE}/admin/stats/daily`, { headers: authH() }).then(r => r.json()),
    ])
      .then(([statsData, pendingData, dailyData]) => {
        setStats(statsData);
        setPending(pendingData);
        setDailyStats(dailyData);
      })
      .catch(err => console.error('OverviewView fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  const pendingCount = stats?.propertiesByStatus?.find(s => s.status === 'PENDING')?.count || 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-medium text-zinc-900">Admin Dashboard</h1>
        <p className="text-sm text-zinc-400 mt-1">ภาพรวมระบบ Udee ทั้งหมด</p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="สมาชิกทั้งหมด"  value={stats?.totalUsers?.toLocaleString() || 0}      color="bg-[#B294D6]"   delay="0.05s" />
        <StatCard icon={Edit3}       label="ประกาศทั้งหมด"  value={stats?.totalProperties?.toLocaleString() || 0} color="bg-blue-400"    delay="0.1s" />
        <StatCard icon={AlertCircle} label="รออนุมัติ"      value={pendingCount}                                   color="bg-amber-400"   delay="0.15s" />
        <StatCard icon={Eye}         label="ยอดชมรวม"       value={stats?.totalViews?.toLocaleString() || 0}       color="bg-emerald-500" delay="0.2s" />
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-5 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-zinc-900 text-sm flex items-center gap-2"><TrendingUp size={16} className="text-[#B294D6]" /> ประกาศใหม่รายวัน (7 วันล่าสุด)</h2>
        </div>
        <div className="flex items-end gap-2 h-32">
          {(() => {
            const maxCount = Math.max(...dailyStats.map(d => d.count), 1);
            return dailyStats.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <p className="text-[9px] text-zinc-400 font-medium">{d.count}</p>
                <div
                  className="w-full rounded-t-lg bg-[#B294D6]/20 hover:bg-[#B294D6] transition-all duration-500 cursor-default"
                  style={{ height: `${(d.count / maxCount) * 100}%`, minHeight: d.count > 0 ? '4px' : '0', transitionDelay: `${i * 60}ms` }}
                ></div>
                <span className="text-[9px] text-zinc-400 font-medium">{d.day}</span>
              </div>
            ));
          })()}
        </div>
      </div>

      {/* Pending quick list */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-50">
          <h2 className="font-medium text-zinc-900 text-sm flex items-center gap-2">
            <AlertCircle size={14} className="text-amber-400" /> รออนุมัติล่าสุด
          </h2>
          <span className="text-xs font-medium text-amber-500 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">{pending.length} รายการ</span>
        </div>
        <div className="divide-y divide-zinc-50">
          {pending.slice(0, 3).map(l => (
            <div key={l.id} className="flex items-center gap-4 px-5 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-800 truncate">{l.title}</p>
                <p className="text-[10px] text-zinc-400 mt-0.5">{l.owner?.email} · {new Date(l.createdAt).toLocaleDateString('th-TH')}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-xs font-medium hover:bg-emerald-100 transition-all">
                  <CheckCircle size={12}/> อนุมัติ
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-500 border border-red-100 rounded-lg text-xs font-medium hover:bg-red-100 transition-all">
                  <XCircle size={12}/> ปฏิเสธ
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Property Detail Modal ───────────────────────────────────────
const TYPE_LABEL = { HOUSE: 'บ้านเดี่ยว', CONDO: 'คอนโด', APARTMENT: 'อพาร์ทเมนท์', TOWNHOUSE: 'ทาวน์เฮ้าส์', LAND: 'ที่ดิน', COMMERCIAL: 'เชิงพาณิชย์' };

const toImgUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_ORIGIN}${path}`;
};

const parseImages = (images) => {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  try { const p = JSON.parse(images); return Array.isArray(p) ? p : []; } catch { return []; }
};

const PropertyDetailModal = ({ property, onClose, onApprove, onReject }) => {
  const [imgIdx, setImgIdx] = useState(0);
  const images = parseImages(property.images).map(toImgUrl).filter(Boolean);

  // ปิดด้วย Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in-up font-['Prompt']"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-zinc-100 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
          <div>
            <h2 className="font-medium text-zinc-900 text-base leading-tight">{property.title}</h2>
            <p className="text-[11px] text-zinc-400 mt-0.5">ID #{property.id} · {new Date(property.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:bg-zinc-200 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          {/* Images */}
          {images.length > 0 ? (
            <div className="flex flex-col gap-2">
              <div className="w-full h-52 rounded-xl overflow-hidden bg-zinc-100 relative">
                <img src={images[imgIdx]} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.display='none'; }} />
                {images.length > 1 && (
                  <>
                    <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors text-sm">‹</button>
                    <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors text-sm">›</button>
                    <span className="absolute bottom-2 right-3 bg-black/40 text-white text-[10px] px-2 py-0.5 rounded-full">{imgIdx + 1}/{images.length}</span>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setImgIdx(i)}
                      className={`w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${i === imgIdx ? 'border-[#B294D6]' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-36 rounded-xl bg-zinc-100 flex flex-col items-center justify-center text-zinc-300 gap-2">
              <Image size={32} strokeWidth={1} />
              <span className="text-xs">ไม่มีรูปภาพ</span>
            </div>
          )}

          {/* Key info chips */}
          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#B294D6]/10 text-[#7B5EA7] rounded-full text-xs font-medium">
              <Tag size={12} /> {TYPE_LABEL[property.type] || property.type}
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
              <DollarSign size={12} /> ฿{Number(property.price).toLocaleString('th-TH')}
            </span>
            {property.bedrooms != null && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-600 rounded-full text-xs font-medium">
                <Bed size={12} /> {property.bedrooms} ห้องนอน
              </span>
            )}
            {property.bathrooms != null && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-600 rounded-full text-xs font-medium">
                <Bath size={12} /> {property.bathrooms} ห้องน้ำ
              </span>
            )}
            {property.area != null && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-600 rounded-full text-xs font-medium">
                <Maximize2 size={12} /> {property.area} ตรม.
              </span>
            )}
          </div>

          {/* Location */}
          <div className="flex items-start gap-2 p-3 bg-zinc-50 rounded-xl">
            <MapPin size={15} className="text-[#B294D6] mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-zinc-700">{property.address}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{property.city}, {property.province}</p>
            </div>
          </div>

          {/* Description */}
          {property.description && (
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1.5">รายละเอียด</p>
              <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">{property.description}</p>
            </div>
          )}

          {/* Owner */}
          <div className="border border-zinc-100 rounded-xl p-4">
            <p className="text-xs font-medium text-zinc-500 mb-3">ข้อมูลผู้ลงประกาศ</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#B294D6]/15 flex items-center justify-center text-[#643A97] text-sm font-medium flex-shrink-0">
                {property.owner?.name?.slice(0, 2) || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-800">{property.owner?.name || '-'}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-0.5">
                  {property.owner?.email && (
                    <span className="flex items-center gap-1 text-xs text-zinc-400">
                      <Mail size={10} /> {property.owner.email}
                    </span>
                  )}
                  {property.owner?.phone && (
                    <span className="flex items-center gap-1 text-xs text-zinc-400">
                      <Phone size={10} /> {property.owner.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="sticky bottom-0 bg-white border-t border-zinc-100 px-6 py-4 flex gap-3 rounded-b-2xl">
          <button onClick={() => { onReject(property.id); onClose(); }}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-500 border border-red-100 rounded-xl text-sm font-medium hover:bg-red-100 transition-all active:scale-95">
            <XCircle size={16} /> ปฏิเสธ
          </button>
          <button onClick={() => { onApprove(property.id); onClose(); }}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 transition-all active:scale-95 shadow-sm">
            <CheckCircle size={16} /> อนุมัติ
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Approval View ───────────────────────────────────────────────
const ApprovalView = () => {
  const [allProps, setAllProps] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [tab, setTab]           = useState('new');

  useEffect(() => {
    fetch(`${API_BASE}/admin/properties`, { headers: authH() })
      .then(r => r.json())
      .then(setAllProps)
      .catch(err => console.error('ApprovalView fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const pendingNew    = allProps.filter(l => l.status === 'PENDING' && !l.deletionRequested && !l.updateRequested);
  const pendingUpdate = allProps.filter(l => l.updateRequested);
  const pendingDelete = allProps.filter(l => l.deletionRequested);

  const removeItem = (id) => setAllProps(prev => prev.filter(l => l.id !== id));
  const patchItem  = (id, data) => setAllProps(prev => prev.map(l => l.id === id ? { ...l, ...data } : l));

  const approve = async (id) => {
    try {
      await fetch(`${API_BASE}/admin/properties/${id}/approve`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      removeItem(id);
    } catch (err) { console.error('Approve error:', err); }
  };

  const reject = async (id) => {
    try {
      await fetch(`${API_BASE}/admin/properties/${id}/reject`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      removeItem(id);
    } catch (err) { console.error('Reject error:', err); }
  };

  const approveUpdate = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/properties/${id}/approve-update`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      const data = await res.json();
      patchItem(id, { ...data.property, updateRequested: false, pendingUpdate: null });
    } catch (err) { console.error('Approve update error:', err); }
  };

  const rejectUpdate = async (id) => {
    try {
      await fetch(`${API_BASE}/admin/properties/${id}/reject-update`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      patchItem(id, { updateRequested: false, pendingUpdate: null });
    } catch (err) { console.error('Reject update error:', err); }
  };

  const approveDelete = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/properties/${id}/approve-delete`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `ลบไม่สำเร็จ (HTTP ${res.status})`);
      }
      removeItem(id);
    } catch (err) {
      console.error('Approve delete error:', err);
      alert('เกิดข้อผิดพลาดในการลบประกาศ: ' + err.message);
    }
  };

  const rejectDelete = async (id) => {
    try {
      await fetch(`${API_BASE}/admin/properties/${id}/reject-update`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      patchItem(id, { deletionRequested: false });
    } catch (err) { console.error('Reject delete error:', err); }
  };

  const tabs = [
    { id: 'new',    label: 'ประกาศใหม่',  count: pendingNew.length,    color: 'text-amber-600 bg-amber-50 border-amber-200' },
    { id: 'update', label: 'รอแก้ไข',     count: pendingUpdate.length, color: 'text-blue-600 bg-blue-50 border-blue-200' },
    { id: 'delete', label: 'รอลบ',        count: pendingDelete.length, color: 'text-red-500 bg-red-50 border-red-200' },
  ];

  const currentItems = tab === 'new' ? pendingNew : tab === 'update' ? pendingUpdate : pendingDelete;
  const totalCount   = pendingNew.length + pendingUpdate.length + pendingDelete.length;

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <>
      {selected && (
        <PropertyDetailModal
          property={selected}
          onClose={() => setSelected(null)}
          onApprove={approve}
          onReject={reject}
        />
      )}
      <div className="flex flex-col gap-5">
        <div className="animate-fade-in-up">
          <h1 className="text-2xl font-medium text-zinc-900">รออนุมัติ</h1>
          <p className="text-sm text-zinc-400 mt-1">{totalCount} รายการรอดำเนินการทั้งหมด</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-zinc-100 p-1 rounded-xl w-fit animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                tab === t.id ? 'bg-white text-zinc-800 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
              }`}
            >
              {t.label}
              {t.count > 0 && (
                <span className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold border ${t.color}`}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {currentItems.length === 0 && (
            <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center">
              <CheckCircle size={40} className="text-emerald-300 mx-auto mb-3" strokeWidth={1} />
              <p className="text-sm font-medium text-zinc-400">ไม่มีรายการในหมวดนี้</p>
            </div>
          )}
          {currentItems.map((l, i) => (
            <div key={l.id} className={`bg-white rounded-2xl border shadow-sm p-5 animate-fade-in-up transition-colors ${
              tab === 'update' ? 'border-blue-100 hover:border-blue-200' :
              tab === 'delete' ? 'border-red-100 hover:border-red-200' :
              'border-zinc-100 hover:border-[#B294D6]/30'
            }`} style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
              <div className="flex items-start gap-4">
                <button onClick={() => tab === 'new' && setSelected(l)} className={`w-14 h-14 rounded-xl bg-zinc-100 flex items-center justify-center flex-shrink-0 text-zinc-300 overflow-hidden ${tab === 'new' ? 'hover:opacity-80 transition-opacity cursor-pointer' : 'cursor-default'}`}>
                  {parseImages(l.images)[0]
                    ? <img src={toImgUrl(parseImages(l.images)[0])} alt="" className="w-full h-full object-cover" onError={e => { e.target.style.display='none'; }} />
                    : <Home size={22} strokeWidth={1} />
                  }
                </button>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-900">{l.title}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-[10px] text-zinc-500 bg-zinc-50 px-2 py-0.5 rounded-full border border-zinc-100">{TYPE_LABEL[l.type] || l.type}</span>
                    <span className="text-xs font-medium text-zinc-800">฿ {Number(l.price).toLocaleString()}</span>
                    {l.bedrooms != null && <span className="text-[10px] text-zinc-400">{l.bedrooms} นอน</span>}
                    <span className="text-[10px] text-zinc-400">{l.owner?.email}</span>
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-1">{l.city}, {l.province} · {new Date(l.createdAt).toLocaleDateString('th-TH')}</p>
                  {tab === 'update' && l.pendingUpdate && (
                    <div className="mt-2 p-2.5 bg-blue-50 rounded-lg border border-blue-100 text-[11px] text-blue-700">
                      <p className="font-medium mb-1">📝 ข้อมูลที่ขอแก้ไข:</p>
                      {Object.entries(l.pendingUpdate).map(([k, v]) => (
                        <span key={k} className="inline-flex items-center gap-1 mr-2 px-1.5 py-0.5 bg-white rounded border border-blue-100">
                          <b>{k}</b>: {String(v)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                  {tab === 'new' && (
                    <>
                      <button onClick={() => setSelected(l)} className="flex items-center gap-1.5 px-3 py-2 bg-zinc-50 border border-zinc-200 text-zinc-600 rounded-xl text-xs font-medium hover:bg-zinc-100 transition-all active:scale-95">
                        <Eye size={13}/> ดูรายละเอียด
                      </button>
                      <button onClick={() => approve(l.id)} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-xl text-xs font-medium hover:bg-emerald-600 transition-all active:scale-95">
                        <CheckCircle size={13}/> อนุมัติ
                      </button>
                      <button onClick={() => reject(l.id)} className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-500 border border-red-100 rounded-xl text-xs font-medium hover:bg-red-100 transition-all active:scale-95">
                        <XCircle size={13}/> ปฏิเสธ
                      </button>
                    </>
                  )}
                  {tab === 'update' && (
                    <>
                      <button onClick={() => approveUpdate(l.id)} className="flex items-center gap-1.5 px-3 py-2 bg-blue-500 text-white rounded-xl text-xs font-medium hover:bg-blue-600 transition-all active:scale-95">
                        <CheckCircle size={13}/> อนุมัติแก้ไข
                      </button>
                      <button onClick={() => rejectUpdate(l.id)} className="flex items-center gap-1.5 px-3 py-2 bg-zinc-100 text-zinc-600 border border-zinc-200 rounded-xl text-xs font-medium hover:bg-zinc-200 transition-all active:scale-95">
                        <XCircle size={13}/> ปฏิเสธ
                      </button>
                    </>
                  )}
                  {tab === 'delete' && (
                    <>
                      <button onClick={() => approveDelete(l.id)} className="flex items-center gap-1.5 px-3 py-2 bg-red-500 text-white rounded-xl text-xs font-medium hover:bg-red-600 transition-all active:scale-95">
                        <Trash2 size={13}/> ยืนยันลบ
                      </button>
                      <button onClick={() => rejectDelete(l.id)} className="flex items-center gap-1.5 px-3 py-2 bg-zinc-100 text-zinc-600 border border-zinc-200 rounded-xl text-xs font-medium hover:bg-zinc-200 transition-all active:scale-95">
                        <XCircle size={13}/> ยกเลิกคำขอ
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ── All Listings View ───────────────────────────────────────────
const AllListingsView = () => {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/admin/properties`, { headers: authH() })
      .then(r => r.json())
      .then(setListings)
      .catch(err => console.error('AllListingsView fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const deleteProperty = async (id) => {
    if (!confirm('คุณต้องการลบประกาศนี้หรือไม่?')) return;
    try {
      const res = await fetch(`${API_BASE}/admin/properties/${id}`, { 
        method: 'DELETE', 
        headers: { 'Content-Type': 'application/json', ...authH() }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Delete failed');
      }
      setListings(prev => prev.filter(l => l.id !== id));
    } catch (err) { 
      console.error('Delete error:', err);
      alert('เกิดข้อผิดพลาดในการลบประกาศ: ' + err.message);
    }
  };

  const approveDelete = async (id) => {
    if (!confirm('ยืนยันการลบประกาศที่ user ร้องขอ?')) return;
    try {
      const res = await fetch(`${API_BASE}/admin/properties/${id}/approve-delete`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: '{}',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed');
      }
      setListings(prev => prev.filter(l => l.id !== id));
    } catch (err) {
      console.error('Approve delete error:', err);
      alert('เกิดข้อผิดพลาด: ' + err.message);
    }
  };

  const resolveStatus = (l) => {
    if (l.deletionRequested) return 'deletion_requested';
    if (l.updateRequested) return 'update_requested';
    const map = { AVAILABLE: 'active', SOLD: 'inactive', RENTED: 'inactive', PENDING: 'pending' };
    return map[l.status] || 'inactive';
  };

  const approveUpdate = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/properties/${id}/approve-update`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: '{}',
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Failed'); }
      const data = await res.json();
      setListings(prev => prev.map(l => l.id === id ? { ...l, ...data.property, updateRequested: false, pendingUpdate: null } : l));
    } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
  };

  const rejectUpdate = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/properties/${id}/reject-update`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: '{}',
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Failed'); }
      setListings(prev => prev.map(l => l.id === id ? { ...l, updateRequested: false, pendingUpdate: null } : l));
    } catch (err) { alert('เกิดข้อผิดพลาด: ' + err.message); }
  };

  const filtered = listings.filter(l =>
    !l.deletionRequested && !l.updateRequested &&
    (l.title.toLowerCase().includes(search.toLowerCase()) || l.owner?.email?.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-medium text-zinc-900">ประกาศทั้งหมด</h1>
        <p className="text-sm text-zinc-400 mt-1">{listings.length} ประกาศในระบบ</p>
      </div>
      <div className="relative animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ค้นหาชื่อประกาศ หรืออีเมลเจ้าของ..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6] focus:ring-4 focus:ring-[#B294D6]/10 transition-all"
        />
      </div>
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-50 bg-zinc-50/50">
              {['ชื่อประกาศ','เจ้าของ','ประเภท','ราคา','ยอดชม','สถานะ','จัดการ'].map(h => (
                <th key={h} className="text-left text-[10px] font-medium text-zinc-400 uppercase tracking-wider px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-50">
            {filtered.map(l => (
              <tr key={l.id} className="hover:bg-zinc-50/50 transition-colors group">
                <td className="px-4 py-3.5 text-sm font-medium text-zinc-800 max-w-[180px]">
                  <p className="truncate">{l.title}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-zinc-500 max-w-[120px] truncate">{l.owner?.email}</td>
                <td className="px-4 py-3.5">
                  <span className="text-[10px] font-medium text-zinc-600 bg-zinc-50 border border-zinc-100 px-2 py-0.5 rounded-full">{l.type}</span>
                </td>
                <td className="px-4 py-3.5 text-xs font-medium text-zinc-800">฿{Number(l.price).toLocaleString()}</td>
                <td className="px-4 py-3.5">
                  <span className="text-xs text-zinc-500 flex items-center gap-1"><Eye size={11} className="text-zinc-400"/>{l.views}</span>
                </td>
                <td className="px-4 py-3.5"><StatusBadge status={resolveStatus(l)} /></td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                    {l.updateRequested && (
                      <>
                        <button
                          onClick={() => approveUpdate(l.id)}
                          title="อนุมัติการแก้ไข"
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-500 text-white text-[10px] font-medium hover:bg-blue-600 transition-all active:scale-95"
                        >
                          <CheckCircle size={10}/> อนุมัติแก้ไข
                        </button>
                        <button
                          onClick={() => rejectUpdate(l.id)}
                          title="ปฏิเสธการแก้ไข"
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-200 text-zinc-600 text-[10px] font-medium hover:bg-zinc-300 transition-all active:scale-95"
                        >
                          <XCircle size={10}/> ปฏิเสธ
                        </button>
                      </>
                    )}
                    {l.deletionRequested && (
                      <button
                        onClick={() => approveDelete(l.id)}
                        title="ยืนยันลบ (user ร้องขอ)"
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500 text-white text-[10px] font-medium hover:bg-red-600 transition-all active:scale-95"
                      >
                        <Trash2 size={10}/> ยืนยันลบ
                      </button>
                    )}
                    {!l.updateRequested && (
                      <button 
                        onClick={() => deleteProperty(l.id)}
                        title="ลบทันที (Admin)"
                        className="w-7 h-7 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-400 hover:bg-red-100 transition-all active:scale-95"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-sm text-zinc-400 font-medium">ไม่พบประกาศที่ค้นหา</div>
        )}
      </div>
    </div>
  );
};

// ── Users View ──────────────────────────────────────────────────
const UsersView = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/admin/users`, { headers: authH() })
      .then(r => r.json())
      .then(setUsers)
      .catch(err => console.error('UsersView fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const toggleSuspend = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}/suspend`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      const result = await res.json();
      setUsers(prev => prev.map(u =>
        u.id === id ? { ...u, suspended: result.user.suspended } : u
      ));
    } catch (err) { console.error('Suspend error:', err); }
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-medium text-zinc-900">สมาชิกทั้งหมด</h1>
        <p className="text-sm text-zinc-400 mt-1">{users.length} บัญชีในระบบ</p>
      </div>
      <div className="relative animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ค้นหาชื่อ หรืออีเมล..."
          className="w-full pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6] focus:ring-4 focus:ring-[#B294D6]/10 transition-all"
        />
      </div>
      <div className="flex flex-col gap-3">
        {filtered.map((u, i) => (
          <div key={u.id} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-4 flex items-center gap-4 animate-fade-in-up" style={{ animationDelay: `${0.05 + i * 0.04}s` }}>
            <div className="w-11 h-11 rounded-full bg-[#B294D6]/15 flex items-center justify-center text-[#643A97] text-sm font-medium flex-shrink-0">
              {u.name.slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-800">{u.name}</p>
              <p className="text-xs text-zinc-400">{u.email}</p>
            </div>
            <div className="text-center flex-shrink-0 hidden sm:block">
              <p className="text-sm font-medium text-zinc-900">{u._count?.properties || 0}</p>
              <p className="text-[10px] text-zinc-400">ประกาศ</p>
            </div>
            <div className="text-center flex-shrink-0 hidden md:block">
              <p className="text-xs text-zinc-500">{new Date(u.createdAt).toLocaleDateString('th-TH')}</p>
              <p className="text-[10px] text-zinc-400">วันที่สมัคร</p>
            </div>
            <div className="flex-shrink-0 flex items-center gap-2">
              <StatusBadge status={u.suspended ? 'suspended' : 'active'} />
              <button
                onClick={() => toggleSuspend(u.id)}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-medium transition-all ${
                  u.suspended
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100'
                    : 'bg-red-50 border-red-100 text-red-400 hover:bg-red-100'
                }`}
              >
                {u.suspended ? 'ปลดแบน' : 'ระงับ'}
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center text-sm text-zinc-400 font-medium">
            ไม่พบสมาชิกที่ค้นหา
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('overview');
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/admin/properties`, { headers: authH() })
      .then(r => r.json())
      .then(data => {
        const count = data.filter(l =>
          (l.status === 'PENDING' && !l.deletionRequested && !l.updateRequested) ||
          l.deletionRequested || l.updateRequested
        ).length;
        setPendingCount(count);
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const renderView = () => {
    switch (activeView) {
      case 'overview': return <OverviewView />;
      case 'approval': return <ApprovalView />;
      case 'listings': return <AllListingsView />;
      case 'users':    return <UsersView />;
      default:         return <OverviewView />;
    }
  };

  const viewTitles = { overview: 'ภาพรวม', approval: 'รออนุมัติ', listings: 'ประกาศทั้งหมด', users: 'จัดการสมาชิก' };

  return (
    <div className="min-h-screen flex bg-[#f7f7f9] font-['Prompt']">
      <AdminSidebar active={activeView} setActive={setActiveView} user={user} onLogout={handleLogout} pendingCount={pendingCount} />
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-zinc-100 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium text-zinc-800">{viewTitles[activeView]}</p>
            {activeView === 'approval' && pendingCount > 0 && (
              <span className="px-2 py-0.5 bg-amber-100 text-amber-600 text-[10px] font-medium rounded-full border border-amber-200">{pendingCount} รายการ</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#B294D6] bg-[#B294D6]/10 border border-[#B294D6]/20 px-3 py-1.5 rounded-full">
              <Shield size={10} /> Administrator
            </span>
            <div className="w-8 h-8 rounded-full bg-[#B294D6] flex items-center justify-center text-white text-xs font-medium shadow-sm">
              {user?.name?.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-8 py-8">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
