import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Bell, Check, Inbox } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const POLL_INTERVAL_MS = 30_000;

const authH = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const formatTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'เมื่อสักครู่';
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} ชั่วโมงที่แล้ว`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} วันที่แล้ว`;
  return d.toLocaleDateString('th-TH');
};

const NotificationBell = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const unread = items.filter((n) => !n.read).length;

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/user/notifications`, { headers: authH() });
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.items || data.notifications || []);
      setItems(list);
    } catch (_) { /* silent */ }
  }, [user]);

  // Poll every 30s (and on focus)
  useEffect(() => {
    if (!user) { setItems([]); return; }
    fetchNotifications();
    const interval = setInterval(fetchNotifications, POLL_INTERVAL_MS);
    const onFocus = () => fetchNotifications();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [user, fetchNotifications]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const markRead = async (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await fetch(`${API_BASE}/user/notifications/${id}/read`, {
        method: 'PATCH',
        headers: authH(),
      });
    } catch (_) { /* silent */ }
  };

  const markAllRead = async () => {
    const unreadIds = items.filter((n) => !n.read).map((n) => n.id);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await Promise.all(
      unreadIds.map((id) =>
        fetch(`${API_BASE}/user/notifications/${id}/read`, { method: 'PATCH', headers: authH() }).catch(() => {})
      )
    );
  };

  if (!user) return null;

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-10 h-10 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-600 transition-all"
        aria-label="การแจ้งเตือน"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-md animate-pulse">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-white rounded-2xl border border-zinc-100 shadow-2xl shadow-zinc-300/40 overflow-hidden font-['Prompt'] animate-fade-in-up">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-50">
            <div>
              <p className="text-sm font-medium text-zinc-900">การแจ้งเตือน</p>
              <p className="text-[11px] text-zinc-400">{unread} รายการที่ยังไม่ได้อ่าน</p>
            </div>
            {unread > 0 && (
              <button onClick={markAllRead} className="flex items-center gap-1 text-[11px] text-[#B294D6] hover:text-[#643A97] font-medium transition-colors">
                <Check size={12} /> อ่านทั้งหมด
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Inbox size={28} className="text-zinc-300 mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-xs text-zinc-400">ยังไม่มีการแจ้งเตือน</p>
              </div>
            ) : (
              items.slice(0, 20).map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    if (!n.read) markRead(n.id);
                    setOpen(false);
                    navigate('/dashboard');
                  }}
                  className={`w-full text-left px-4 py-3 border-b border-zinc-50 last:border-0 hover:bg-zinc-50 transition-colors flex gap-3 ${!n.read ? 'bg-[#B294D6]/5' : ''}`}
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${!n.read ? 'bg-[#B294D6]' : 'bg-transparent'}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${!n.read ? 'text-zinc-900 font-medium' : 'text-zinc-600'}`}>
                      {n.text || n.message}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-1">{formatTime(n.createdAt)}</p>
                  </div>
                </button>
              ))
            )}
          </div>

          {items.length > 0 && (
            <button
              onClick={() => { setOpen(false); navigate('/dashboard'); }}
              className="w-full text-center py-2.5 text-xs text-[#B294D6] hover:bg-zinc-50 font-medium border-t border-zinc-50 transition-colors"
            >
              ดูทั้งหมด →
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
