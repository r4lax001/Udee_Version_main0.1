import React, { useState, useRef, useEffect } from 'react';
import { Plus, LogOut, User, ChevronDown, LayoutDashboard, Shield, Lock, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loginModal, setLoginModal] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const initials = user?.name
    ? user.name.slice(0, 2).toUpperCase()
    : '??';

  return (
    <>
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100 font-['Inter']">
      <div className="max-w-[106.25rem] mx-auto px-6 h-20 flex items-center justify-between">

        {/* Left Side: Logo */}
        <Link to="/" className="flex items-center gap-1 cursor-pointer shrink-0 group relative">
          <div className="relative w-12 h-12 xl:w-14 xl:h-14 bg-[#B294D6] rounded-xl flex items-center justify-center shadow-lg shadow-[#B294D6]/30 overflow-hidden transition-all duration-700 group-hover:scale-110 group-hover:rotate-[10deg] group-hover:shadow-[#B294D6]/50">
            <div className="absolute inset-0 animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <span className="relative text-white font-bold text-2xl xl:text-3xl italic leading-none transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-[10deg]">U</span>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl xl:text-3xl font-black tracking-tighter text-[#B294D6] uppercase transition-all duration-500 group-hover:tracking-widest group-hover:translate-x-1">dee</span>
            <div className="h-[2px] w-0 bg-[#B294D6] transition-all duration-500 group-hover:w-full rounded-full"></div>
          </div>
        </Link>

        {/* Right Side */}
        <div className="hidden md:flex items-center gap-6">

          {/* Sell Button */}
          <button
            onClick={() => user ? navigate('/post-property') : setLoginModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white transition-all duration-300 group font-['Prompt'] font-bold text-sm"
          >
            <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
            ลงขาย
          </button>

          <div className="h-8 w-[1px] bg-zinc-100"></div>

          {/* Notification Bell (only when logged in) */}
          {user && <NotificationBell />}

          {/* Auth */}
          {user ? (
            /* ── Logged-in: Avatar + Dropdown ── */
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(p => !p)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-50 border border-transparent hover:border-zinc-100 transition-all"
              >
                <div className="w-9 h-9 rounded-full bg-[#B294D6] flex items-center justify-center text-white text-xs font-bold shadow-md shadow-[#B294D6]/30">
                  {initials}
                </div>
                <span className="text-sm font-semibold text-zinc-700 max-w-[120px] truncate font-['Prompt']">
                  {user.name}
                </span>
                <ChevronDown size={14} className={`text-zinc-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-zinc-100 shadow-xl shadow-zinc-200/60 overflow-hidden py-1.5">
                  <div className="px-4 py-3 border-b border-zinc-50">
                    <p className="text-xs font-bold text-zinc-900 truncate font-['Prompt']">{user.name}</p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">{user.email}</p>
                  </div>
                  <Link
                    to={user?.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors font-['Prompt']"
                  >
                    {user?.role === 'admin'
                      ? <Shield size={15} className="text-[#B294D6]" />
                      : <LayoutDashboard size={15} className="text-zinc-400" />
                    }
                    {user?.role === 'admin' ? 'Admin Panel' : 'แดชบอร์ด'}
                  </Link>
                  <Link
                    to="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className={`flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors font-['Prompt'] ${user?.role === 'admin' ? '' : 'hidden'}`}
                  >
                    <LayoutDashboard size={15} className="text-zinc-400" />
                    User Dashboard
                  </Link>
                  <Link
                    to="/favorites"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors font-['Prompt']"
                  >
                    <Heart size={15} className="text-red-400" />
                    รายการโปรด
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition-colors font-['Prompt']"
                  >
                    <User size={15} className="text-zinc-400" />
                    โปรไฟล์ของฉัน
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-50 transition-colors font-['Prompt']"
                  >
                    <LogOut size={15} />
                    ออกจากระบบ
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* ── Logged-out: Login / Signup ── */
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-semibold px-4 py-2 rounded-[8px] text-zinc-500 hover:text-zinc-900 transition-colors uppercase tracking-widest font-['Inter']"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-6 py-2.5 bg-[#B294D6] text-white rounded-[8px] text-xs font-bold uppercase tracking-widest hover:bg-[#643A97] transition-all active:scale-95 shadow-xl shadow-black/5 font-['Inter']"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>

    {/* Login Required Modal */}
    {loginModal && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setLoginModal(false)}
        />
        {/* Modal Card */}
        <div className="relative bg-white rounded-2xl shadow-2xl w-[90%] max-w-sm p-8 flex flex-col items-center gap-5 animate-fade-in-up">
          {/* Icon */}
          <div className="w-16 h-16 rounded-full bg-[#F3EBFC] flex items-center justify-center">
            <Lock size={28} className="text-[#B294D6]" />
          </div>
          {/* Text */}
          <div className="text-center">
            <h3 className="text-lg font-bold text-zinc-900 font-['Prompt']">กรุณาเข้าสู่ระบบก่อน</h3>
            <p className="text-sm text-zinc-500 mt-1 font-['Prompt']">คุณต้องเข้าสู่ระบบเพื่อลงประกาศขาย/เช่าอสังหาริมทรัพย์</p>
          </div>
          {/* Buttons */}
          <div className="flex flex-col gap-2 w-full">
            <button
              onClick={() => { setLoginModal(false); navigate('/login'); }}
              className="w-full py-3 bg-[#B294D6] hover:bg-[#643A97] text-white font-bold rounded-xl transition-all duration-200 font-['Prompt'] text-sm"
            >
              ไปหน้าเข้าสู่ระบบ
            </button>
            <button
              onClick={() => setLoginModal(false)}
              className="w-full py-3 border border-zinc-200 text-zinc-500 hover:bg-zinc-50 font-semibold rounded-xl transition-all duration-200 font-['Prompt'] text-sm"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default Navbar;
