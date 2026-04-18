import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Plus, Eye, Edit3, Trash2, Bell, User, LogOut, ChevronRight, TrendingUp, Heart, Clock, CheckCircle, XCircle, AlertCircle, X, Save, History } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// ── Sub-components ──────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <div
    className="bg-white rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-shadow p-5 animate-fade-in-up"
    style={{ animationDelay: delay }}
  >
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 mb-4 ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <p className="text-2xl font-medium text-zinc-900 leading-none">{value}</p>
    <p className="text-xs font-medium text-zinc-500 mt-1">{label}</p>
    {sub && <p className="text-[10px] text-emerald-500 font-medium mt-1">{sub}</p>}
  </div>
);

const StatusBadge = ({ status }) => {
  const map = {
    active:             { label: 'เผยแพร่แล้ว', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: CheckCircle },
    pending:            { label: 'รอตรวจสอบ',   color: 'bg-amber-50 text-amber-600 border-amber-100',     icon: AlertCircle },
    inactive:           { label: 'ปิดใช้งาน',    color: 'bg-zinc-100 text-zinc-500 border-zinc-200',       icon: XCircle },
    deletion_requested: { label: 'รอลบ',          color: 'bg-red-50 text-red-500 border-red-100',           icon: Trash2 },
    update_requested:   { label: 'รอแก้ไข',       color: 'bg-blue-50 text-blue-500 border-blue-100',        icon: AlertCircle },
  };
  const { label, color, icon: Icon } = map[status] || map.inactive;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium ${color}`}>
      <Icon size={10} /> {label}
    </span>
  );
};

// ── Edit Modal ──────────────────────────────────────────────────
const EditListingModal = ({ listing, onClose, onSaved }) => {
  const [form, setForm] = React.useState({
    title:       listing.title || '',
    price:       listing.price || '',
    rentPrice:   listing.rentPrice || '',
    description: listing.description || '',
    status:      listing.status || 'AVAILABLE',
    bedrooms:    listing.bedrooms ?? '',
    bathrooms:   listing.bathrooms ?? '',
    area:        listing.area ?? '',
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError]   = React.useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    if (!form.title.trim()) { setError('กรุณากรอกชื่อประกาศ'); return; }
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/properties/${listing.id}/request-update`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: JSON.stringify(form),
      });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || 'ส่งคำขอไม่สำเร็จ'); }
      onSaved(listing.id);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h2 className="text-base font-medium text-zinc-900">แก้ไขประกาศ</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-400"><X size={16}/></button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          {error && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1 block">ชื่อประกาศ *</label>
            <input name="title" value={form.title} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">ราคาขาย (บาท)</label>
              <input name="price" type="number" value={form.price} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6]" />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">ราคาเช่า/เดือน</label>
              <input name="rentPrice" type="number" value={form.rentPrice} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6]" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">ห้องนอน</label>
              <input name="bedrooms" type="number" min="0" value={form.bedrooms} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6]" />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">ห้องน้ำ</label>
              <input name="bathrooms" type="number" min="0" value={form.bathrooms} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6]" />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">พื้นที่ (ตรม.)</label>
              <input name="area" type="number" min="0" value={form.area} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6]" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1 block">สถานะ</label>
            <select name="status" value={form.status} onChange={handleChange} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6] bg-white">
              <option value="AVAILABLE">เผยแพร่ / พร้อมขาย-เช่า</option>
              <option value="SOLD">ขายแล้ว</option>
              <option value="RENTED">เช่าแล้ว</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1 block">คำอธิบาย</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4} className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#B294D6] resize-none" />
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleSave} disabled={saving} className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#B294D6] text-white rounded-xl text-sm font-medium hover:bg-[#9a7bc0] transition-all disabled:opacity-50">
              <Save size={15}/> {saving ? 'กำลังส่งคำขอ...' : 'ส่งคำขอแก้ไข (รอ Admin อนุมัติ)'}
            </button>
            <button onClick={onClose} className="px-5 py-3 border border-zinc-200 text-zinc-500 rounded-xl text-sm font-medium hover:bg-zinc-50 transition-all">
              ยกเลิก
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Delete Confirm Modal ────────────────────────────────────────
const DeleteConfirmModal = ({ listing, onClose, onRequested }) => {
  const [loading, setLoading] = React.useState(false);
  const [error, setError]     = React.useState('');

  const handleConfirm = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/properties/${listing.id}/request-delete`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: '{}',
      });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || 'ส่งคำขอไม่สำเร็จ'); }
      onRequested(listing.id);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-50 mx-auto mb-4">
          <Trash2 size={20} className="text-red-400" />
        </div>
        <h2 className="text-base font-medium text-zinc-900 text-center mb-1">ส่งคำขอลบประกาศ?</h2>
        <p className="text-xs text-zinc-400 text-center mb-4">ประกาศจะถูกส่งให้ Admin พิจารณาก่อนลบ<br/>คุณยังสามารถยกเลิกคำขอได้ก่อน Admin อนุมัติ</p>
        <p className="text-sm font-medium text-zinc-700 text-center mb-5 px-2 truncate">"{listing.title}"</p>
        {error && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-3 text-center">{error}</p>}
        <div className="flex gap-2">
          <button onClick={handleConfirm} disabled={loading} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-all disabled:opacity-50">
            {loading ? 'กำลังส่ง...' : 'ยืนยันส่งคำขอลบ'}
          </button>
          <button onClick={onClose} className="flex-1 py-2.5 border border-zinc-200 text-zinc-500 rounded-xl text-sm font-medium hover:bg-zinc-50 transition-all">
            ยกเลิก
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Sidebar ────────────────────────────────────────────────────
const Sidebar = ({ active, setActive, user, onLogout, notificationCount }) => {
  const navItems = [
    { id: 'overview', icon: Home, label: 'ภาพรวม' },
    { id: 'listings', icon: Edit3, label: 'ประกาศของฉัน' },
    { id: 'notifications', icon: Bell, label: 'การแจ้งเตือน', badge: notificationCount },
    { id: 'view-history', icon: History, label: 'ประวัติการเข้าดู' },
    { id: 'profile', icon: User, label: 'โปรไฟล์' },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-zinc-100 shadow-sm flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 px-6 py-5 border-b border-zinc-50 group">
        <div className="w-9 h-9 bg-[#B294D6] rounded-xl flex items-center justify-center shadow-md shadow-[#B294D6]/30 transition-all duration-300 group-hover:scale-110">
          <span className="text-white font-medium text-lg italic">U</span>
        </div>
        <span className="text-xl font-medium tracking-tighter text-[#B294D6] uppercase">dee</span>
      </Link>

      {/* User info */}
      <div className="px-4 py-4 border-b border-zinc-50">
        <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-[#B294D6] flex items-center justify-center text-white text-sm font-medium shadow-sm flex-shrink-0">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-800 truncate">{user?.name}</p>
            <p className="text-[10px] text-zinc-400 truncate">{user?.email}</p>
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
                ? 'bg-[#B294D6]/10 text-[#643A97]'
                : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800'
            }`}
          >
            {active === id && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#B294D6] rounded-r-full" />}
            <Icon size={17} className={active === id ? 'text-[#643A97]' : ''} />
            <span className="flex-1 text-left">{label}</span>
            {badge > 0 && (
              <span className="w-5 h-5 bg-[#B294D6] text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                {badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Actions */}
      <div className="px-3 pb-5 flex flex-col gap-2">
        <Link
          to="/post-property"
          className="flex items-center justify-center gap-2 py-2.5 bg-[#B294D6] text-white rounded-xl text-sm font-medium hover:bg-[#9a7bc0] transition-all"
        >
          <Plus size={16} /> ลงประกาศใหม่
        </Link>
        <button
          onClick={onLogout}
          className="flex items-center justify-center gap-2 py-2.5 text-zinc-500 rounded-xl text-sm font-medium hover:bg-zinc-50 hover:text-red-400 transition-all"
        >
          <LogOut size={16} /> ออกจากระบบ
        </button>
      </div>
    </aside>
  );
};

// ── Views ──────────────────────────────────────────────────────
const OverviewView = ({ user }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/user/my-listings`, { headers: authH() })
      .then(r => r.json())
      .then(setData)
      .catch(err => console.error('OverviewView fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  const summary = data?.summary || { totalListings: 0, totalViews: 0, totalFavorites: 0 };
  const listings = data?.listings || [];
  const statusMap = { AVAILABLE: 'active', SOLD: 'inactive', RENTED: 'inactive', PENDING: 'pending' };

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome */}
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-medium text-zinc-900">สวัสดี, {user?.name} 👋</h1>
        <p className="text-sm text-zinc-400 mt-1">นี่คือภาพรวมประกาศและกิจกรรมของคุณ</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Edit3}         label="ประกาศทั้งหมด"   value={summary.totalListings}                        color="bg-[#B294D6]"   delay="0.05s" />
        <StatCard icon={Eye}           label="ยอดเข้าชมรวม"    value={summary.totalViews?.toLocaleString() || 0}    color="bg-blue-400"    delay="0.1s" />
        <StatCard icon={Heart}         label="ถูกใจรวม"         value={summary.totalFavorites?.toLocaleString() || 0} color="bg-rose-400"    delay="0.15s" />
      </div>

      {/* Recent listings */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-50">
          <h2 className="font-medium text-zinc-900 text-sm">ประกาศล่าสุด</h2>
          <span className="text-xs text-[#B294D6] font-medium cursor-pointer hover:text-[#643A97]">ดูทั้งหมด</span>
        </div>
        <div className="divide-y divide-zinc-50">
          {listings.slice(0, 2).map(l => (
            <div key={l.id} className="flex items-center gap-4 px-5 py-4">
              <div className="w-14 h-14 rounded-xl bg-zinc-100 flex items-center justify-center flex-shrink-0 text-zinc-400">
                <Home size={20} strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-800 truncate">{l.title}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{l.location || l.address}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <StatusBadge status={statusMap[l.status] || 'inactive'} />
                <p className="text-xs font-medium text-zinc-900 mt-1">฿ {Number(l.price).toLocaleString()}</p>
              </div>
            </div>
          ))}
          {listings.length === 0 && (
            <div className="text-center py-8 text-sm text-zinc-400">ยังไม่มีประกาศ</div>
          )}
        </div>
      </div>

      {/* Activity chart — views per listing */}
      {listings.length > 0 && (
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-medium text-zinc-900 text-sm flex items-center gap-2"><TrendingUp size={16} className="text-[#B294D6]" /> ยอดเข้าชมแต่ละประกาศ</h2>
          </div>
          <div className="flex items-end gap-2 h-28">
            {(() => {
              const maxViews = Math.max(...listings.map(l => l.views), 1);
              return listings.map((l, i) => (
                <div key={l.id} className="flex-1 flex flex-col items-center gap-1.5">
                  <p className="text-[9px] text-zinc-400 font-medium">{l.views}</p>
                  <div
                    className="w-full rounded-t-lg bg-[#B294D6]/20 hover:bg-[#B294D6] transition-all duration-500 cursor-default origin-bottom"
                    style={{ height: `${(l.views / maxViews) * 100}%`, minHeight: l.views > 0 ? '4px' : '0', transitionDelay: `${i * 60}ms` }}
                  ></div>
                  <span className="text-[9px] text-zinc-400 font-medium text-center truncate w-full px-1" title={l.title}>{l.title.slice(0, 8)}...</span>
                </div>
              ));
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

const ListingsView = () => {
  const [listings, setListings]           = useState([]);
  const [filter, setFilter]               = useState('all');
  const [loading, setLoading]             = useState(true);
  const [editListing, setEditListing]     = useState(null);
  const [deleteListing, setDeleteListing] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/user/my-listings`, { headers: authH() })
      .then(r => r.json())
      .then(data => setListings(data?.listings || []))
      .catch(err => console.error('ListingsView fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const resolveStatus = (l) => {
    if (l.deletionRequested) return 'deletion_requested';
    if (l.updateRequested) return 'update_requested';
    const map = { AVAILABLE: 'active', SOLD: 'inactive', RENTED: 'inactive', PENDING: 'pending' };
    return map[l.status] || 'inactive';
  };

  const filtered = filter === 'all'
    ? listings
    : filter === 'deletion_requested'
      ? listings.filter(l => l.deletionRequested)
      : filter === 'update_requested'
        ? listings.filter(l => l.updateRequested)
        : listings.filter(l => {
            if (l.deletionRequested || l.updateRequested) return false;
            const filterMap = { active: 'AVAILABLE', pending: 'PENDING', inactive: 'SOLD' };
            return l.status === filterMap[filter];
          });

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-medium text-zinc-900">ประกาศของฉัน</h1>
          <p className="text-sm text-zinc-400 mt-1">จัดการประกาศอสังหาฯ ทั้งหมดของคุณ</p>
        </div>
        <Link to="/post-property" className="flex items-center gap-2 px-4 py-2.5 bg-[#B294D6] text-white rounded-xl text-sm font-medium hover:bg-[#9a7bc0] transition-all">
          <Plus size={16} /> ลงประกาศใหม่
        </Link>
      </div>

      {editListing && (
        <EditListingModal
          listing={editListing}
          onClose={() => setEditListing(null)}
          onSaved={(id) => setListings(prev => prev.map(l => l.id === id ? { ...l, updateRequested: true } : l))}
        />
      )}
      {deleteListing && (
        <DeleteConfirmModal
          listing={deleteListing}
          onClose={() => setDeleteListing(null)}
          onRequested={(id) => setListings(prev => prev.map(l => l.id === id ? { ...l, deletionRequested: true } : l))}
        />
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 bg-zinc-100 p-1 rounded-xl w-fit animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
        {[['all','ทั้งหมด'],['active','เผยแพร่แล้ว'],['pending','รอตรวจสอบ'],['inactive','ปิดใช้งาน'],['update_requested','รอแก้ไข'],['deletion_requested','รอลบ']].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setFilter(v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === v ? 'bg-white text-[#643A97] shadow-sm' : 'text-zinc-500 hover:text-zinc-700'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Listing cards */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center text-sm text-zinc-400">ไม่มีประกาศในหมวดนี้</div>
        )}
        {filtered.map((l, i) => (
          <div key={l.id} className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-4 flex gap-4 items-center animate-fade-in-up" style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
            <div className="w-16 h-16 rounded-xl bg-zinc-100 flex items-center justify-center flex-shrink-0 text-zinc-300">
              <Home size={24} strokeWidth={1} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={resolveStatus(l)} />
                <span className="text-[10px] text-zinc-400">{new Date(l.createdAt).toLocaleDateString('th-TH')}</span>
              </div>
              <p className="text-sm font-medium text-zinc-800 truncate">{l.title}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{l.location || l.address}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-[10px] text-zinc-500 flex items-center gap-1"><Eye size={10}/> {l.views} ครั้ง</span>
              </div>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-sm font-medium text-zinc-900">฿ {Number(l.price).toLocaleString()}</p>
              <p className="text-[10px] text-zinc-400 mb-2">{l.type}</p>
              <div className="flex gap-1.5 justify-end items-center">
                {!l.deletionRequested && !l.updateRequested && (
                  <button
                    onClick={() => setEditListing(l)}
                    title="แก้ไขประกาศ"
                    className="w-7 h-7 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-[#B294D6] hover:border-[#B294D6]/30 transition-all"
                  >
                    <Edit3 size={13} />
                  </button>
                )}
                {l.updateRequested && (
                  <span className="text-[10px] text-blue-400 font-medium px-2 py-1 bg-blue-50 rounded-lg border border-blue-100 whitespace-nowrap">รอ Admin แก้ไข</span>
                )}
                {l.deletionRequested ? (
                  <span className="text-[10px] text-red-400 font-medium px-2 py-1 bg-red-50 rounded-lg border border-red-100 whitespace-nowrap">รอ Admin ลบ</span>
                ) : (
                  <button
                    onClick={() => setDeleteListing(l)}
                    title="ขอลบประกาศ"
                    className="w-7 h-7 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-red-400 hover:border-red-100 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const NotificationsView = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/connector/notifications`, { headers: authH() })
      .then(async (r) => {
        if (!r.ok) throw new Error('ไม่สามารถโหลดการแจ้งเตือนได้');
        const data = await r.json();
        return data.notifications || [];
      })
      .then(setNotifications)
      .catch(err => {
        console.error('Notifications fetch error:', err);
        setError(err.message || 'เกิดข้อผิดพลาด');
      })
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    try {
      await fetch(`${API_BASE}/connector/notifications/${id}/read`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authH() }, body: '{}' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) { console.error('Mark read error:', err); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  if (error) return (
    <div className="bg-white rounded-2xl border border-red-100 text-red-600 p-6 text-sm">{error}</div>
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-medium text-zinc-900">การแจ้งเตือน</h1>
        <p className="text-sm text-zinc-400 mt-1">{unreadCount} รายการที่ยังไม่ได้อ่าน</p>
      </div>
      <div className="flex flex-col gap-2">
        {notifications.length === 0 && (
          <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center text-sm text-zinc-400">ไม่มีการแจ้งเตือน</div>
        )}
        {notifications.map((n, i) => (
          <div
            key={n.id}
            onClick={() => !n.read && markRead(n.id)}
            className={`flex items-start gap-3 p-4 rounded-2xl border transition-all animate-fade-in-up cursor-pointer ${n.read ? 'bg-white border-zinc-100' : 'bg-[#B294D6]/5 border-[#B294D6]/20'}`}
            style={{ animationDelay: `${0.05 * i}s` }}
          >
            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.read ? 'bg-zinc-300' : 'bg-[#B294D6]'}`}></div>
            <div className="flex-1">
              <p className={`text-sm ${n.read ? 'text-zinc-500' : 'text-zinc-800 font-medium'}`}>{n.text}</p>
              <p className="text-[10px] text-zinc-400 mt-1 flex items-center gap-1"><Clock size={9}/> {new Date(n.createdAt).toLocaleDateString('th-TH')}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const toAssetUrl = (path) => {
  if (!path) return 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=400';
  if (path.startsWith('http')) return path;
  return `${API_ORIGIN}${path}`;
};

// ── ประวัติการเข้าดูอสังหา ──────────────────────────────────────
const ViewHistoryView = () => {
  const [views, setViews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/connector/views`, { headers: authH() })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setViews(data.views || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-2 border-[#B294D6] border-t-transparent rounded-full" />
    </div>
  );

  const typeLabel = { HOUSE: 'บ้าน', CONDO: 'คอนโด', APARTMENT: 'อพาร์ตเมนต์', TOWNHOUSE: 'ทาวน์เฮาส์', LAND: 'ที่ดิน', COMMERCIAL: 'พาณิชย์' };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-medium text-zinc-900">ประวัติการเข้าดู</h1>
        <p className="text-sm text-zinc-400 mt-1">{views.length} รายการล่าสุด</p>
      </div>
      {views.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-100 p-12 text-center text-sm text-zinc-400">
          <Eye size={32} className="mx-auto mb-3 text-zinc-200" />
          ยังไม่มีประวัติการเข้าดู
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {views.map((v, i) => {
            const p = v.property;
            if (!p) return null;
            const img = Array.isArray(p.images) ? p.images[0] : (typeof p.images === 'string' ? JSON.parse(p.images || '[]')[0] : null);
            const price = p.listingType === 'RENT'
              ? `฿${Number(p.rentPrice || p.price || 0).toLocaleString('th-TH')}/เดือน`
              : `฿${Number(p.price || 0).toLocaleString('th-TH')}`;
            return (
              <a key={v.id} href={`/property/${p.id}`}
                className="flex items-center gap-4 bg-white border border-zinc-100 rounded-2xl p-4 hover:shadow-md transition-all animate-fade-in-up"
                style={{ animationDelay: `${0.04 * i}s` }}>
                <img src={toAssetUrl(img)} alt={p.title}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-zinc-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-800 truncate">{p.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{typeLabel[p.type] || p.type} · {p.city}, {p.province}</p>
                  <p className="text-xs font-medium text-[#B294D6] mt-1">{price}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[10px] text-zinc-400">{new Date(v.viewedAt).toLocaleDateString('th-TH')}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full mt-1 inline-block ${p.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'}`}>
                    {p.status === 'AVAILABLE' ? 'เผยแพร่' : p.status}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── ประวัติการค้นหา ─────────────────────────────────────────────
const ProfileView = ({ user: authUser }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/user/profile`, { headers: authH() })
      .then(r => r.json())
      .then(data => {
        setProfile(data);
        setForm({ name: data.name || '', phone: data.phone || '' });
      })
      .catch(err => console.error('Profile fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/user/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authH() },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      setProfile(prev => ({ ...prev, ...result.user }));
      setEditing(false);
    } catch (err) { console.error('Profile update error:', err); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin w-8 h-8 border-3 border-[#B294D6] border-t-transparent rounded-full"></div>
    </div>
  );

  const data = profile || authUser;

  return (
    <div className="flex flex-col gap-5 max-w-lg">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-medium text-zinc-900">โปรไฟล์ของฉัน</h1>
        <p className="text-sm text-zinc-400 mt-1">จัดการข้อมูลส่วนตัวของคุณ</p>
      </div>
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-50">
          <div className="w-16 h-16 rounded-full bg-[#B294D6] flex items-center justify-center text-white text-xl font-medium shadow-lg shadow-[#B294D6]/30">
            {data?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-medium text-zinc-900">{data?.name}</p>
            <p className="text-sm text-zinc-400">{data?.email}</p>
            <span className="mt-1 inline-flex items-center px-2 py-0.5 bg-[#B294D6]/10 text-[#643A97] text-[10px] font-medium rounded-full">
              {data?.role === 'ADMIN' ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป'}
            </span>
          </div>
        </div>

        {editing ? (
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">ชื่อ-นามสกุล</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#B294D6]" />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1 block">เบอร์โทร</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#B294D6]" />
            </div>
            <div className="flex gap-2 mt-2">
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-[#B294D6] text-white rounded-xl text-sm font-medium hover:bg-[#9a7bc0] transition-all disabled:opacity-50">
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
              <button onClick={() => setEditing(false)} className="flex-1 py-2.5 border border-zinc-200 text-zinc-500 rounded-xl text-sm font-medium hover:bg-zinc-50 transition-all">
                ยกเลิก
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {[['ชื่อ-นามสกุล', data?.name], ['อีเมล', data?.email], ['เบอร์โทร', data?.phone || 'ยังไม่ได้ระบุ']].map(([label, val]) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-zinc-50 last:border-0">
                  <span className="text-xs font-medium text-zinc-500">{label}</span>
                  <span className="text-sm font-medium text-zinc-800">{val}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setEditing(true)} className="mt-6 w-full py-3 border border-[#B294D6]/30 text-[#B294D6] rounded-xl text-sm font-medium hover:bg-[#B294D6]/5 transition-all">
              แก้ไขโปรไฟล์
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────
const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('overview');
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/connector/notifications`, { headers: authH() })
      .then(async (r) => {
        if (!r.ok) return 0;
        const data = await r.json();
        const items = Array.isArray(data.notifications) ? data.notifications : [];
        return items.filter(n => !n.read).length;
      })
      .then(setNotificationCount)
      .catch(() => {});
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const renderView = () => {
    switch (activeView) {
      case 'overview':       return <OverviewView user={user} />;
      case 'listings':       return <ListingsView />;
      case 'notifications':  return <NotificationsView />;
      case 'view-history':   return <ViewHistoryView />;

      case 'profile':        return <ProfileView user={user} />;
      default:               return <OverviewView user={user} />;
    }
  };

  const viewTitles = {
    overview: 'ภาพรวม',
    listings: 'ประกาศของฉัน',
    notifications: 'การแจ้งเตือน',
    'view-history': 'ประวัติการเข้าดู',

    profile: 'โปรไฟล์',
  };

  return (
    <div className="min-h-screen flex bg-[#f7f7f9] font-['Prompt']">
      <Sidebar active={activeView} setActive={setActiveView} user={user} onLogout={handleLogout} notificationCount={notificationCount} />
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-zinc-100 flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-10">
          <p className="text-sm font-medium text-zinc-800">{viewTitles[activeView]}</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setActiveView('notifications')} className="relative w-8 h-8 rounded-full hover:bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-700 transition-colors">
              <Bell size={16} />
              {notificationCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-[#B294D6] rounded-full"></span>}
            </button>
            <div className="w-8 h-8 rounded-full bg-[#B294D6] flex items-center justify-center text-white text-xs font-medium shadow-sm">
              {user?.name?.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-8 py-8">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
