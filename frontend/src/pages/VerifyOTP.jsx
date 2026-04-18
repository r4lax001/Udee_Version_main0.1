import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const VerifyOTP = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  const email = state?.email || '';

  useEffect(() => {
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    if (isNaN(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    // Move to next input automatically
    if (value !== '' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Move to previous input on backspace if current is empty
    if (e.key === 'Backspace' && index > 0 && otp[index] === '') {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = otp.join('');
    if (token.length !== 6) {
      setError('กรุณากรอกรหัส OTP ให้ครบ 6 หลัก');
      return;
    }

    setLoading(true);
    const result = await verifyOtp(email, token);
    setLoading(false);
    
    if (result.success) {
      // สามารถปรับไปหน้าล็อกอินได้เลย
      alert('ยืนยันอีเมลสำเร็จ! กรุณาเข้าสู่ระบบ');
      navigate('/login');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen flex font-['Prompt']">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-zinc-50 relative overflow-hidden">
        {/* Subtle bg blobs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#B294D6]/8 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#B294D6]/6 rounded-full blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-sm relative z-10">
          {/* Logo */}
          <div className="flex justify-center mb-8 animate-fade-in-up">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-11 h-11 bg-[#B294D6] rounded-xl flex items-center justify-center shadow-lg shadow-[#B294D6]/30 transition-all duration-500 group-hover:scale-110">
                <span className="text-white font-bold text-xl italic">U</span>
              </div>
              <span className="text-2xl font-black tracking-tighter text-[#B294D6] uppercase group-hover:tracking-widest transition-all">Udee</span>
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-xl shadow-zinc-200/60 border border-zinc-100 p-8 animate-fade-in-up">
            <div className="mb-6 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[#B294D6]/10 text-[#B294D6] rounded-full flex items-center justify-center mb-4">
                <ShieldCheck size={32} />
              </div>
              <h1 className="text-2xl font-bold text-zinc-900">ยืนยันอีเมลของคุณ</h1>
              <p className="text-sm text-zinc-500 mt-2">
                เราได้ส่งรหัส OTP 6 หลักไปที่<br/>
                <span className="font-semibold text-zinc-700">{email}</span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="flex justify-between gap-2">
                {otp.map((data, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    ref={(el) => (inputRefs.current[index] = el)}
                    value={data}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-14 bg-zinc-50 border border-zinc-200 rounded-xl text-center text-xl font-bold text-zinc-900 outline-none focus:bg-white focus:border-[#B294D6] focus:ring-4 focus:ring-[#B294D6]/10 transition-all"
                  />
                ))}
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-xs font-bold text-red-500">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#B294D6] text-white rounded-xl font-bold text-sm hover:bg-[#9a7bc0] hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? 'กำลังตรวจสอบ...' : 'ยืนยันรหัส OTP'}
              </button>
            </form>

            <p className="text-center text-sm text-zinc-500 mt-6">
              ยังไม่ได้รับอีเมล?{' '}
              <button onClick={() => alert('ฟังก์ชันการร้องขออีเมลใหม่กำลังพัฒนา')} className="text-[#B294D6] font-bold hover:text-[#643A97] transition-colors">
                ส่งรหัสอีกครั้ง
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
