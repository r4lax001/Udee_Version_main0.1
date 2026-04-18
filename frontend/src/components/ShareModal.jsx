import React, { useState } from 'react';
import { X, Copy, Check, Facebook, MessageCircle, QrCode } from 'lucide-react';

const ShareModal = ({ open, onClose, url, title = 'ประกาศนี้', onCopy }) => {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!open) return null;

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (onCopy) onCopy();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: create temp textarea
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); setCopied(true); if (onCopy) onCopy(); setTimeout(() => setCopied(false), 2000); } catch (_) {}
      document.body.removeChild(ta);
    }
  };

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodedUrl}`;

  const socials = [
    {
      name: 'Line',
      href: `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`,
      bg: 'bg-green-500 hover:bg-green-600',
      iconSvg: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 10.304c0-5.369-5.383-9.738-12-9.738S0 4.935 0 10.304c0 4.815 4.268 8.846 10.034 9.608.39.084.923.258 1.058.592.121.302.079.776.039 1.082l-.171 1.03c-.053.305-.242 1.187 1.039.648 1.281-.54 6.911-4.069 9.428-6.967C23.163 14.5 24 12.509 24 10.304z"/></svg>
      ),
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      bg: 'bg-blue-600 hover:bg-blue-700',
      iconSvg: <Facebook size={22} />,
    },
    {
      name: 'Messenger',
      href: `https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=291494419107518&redirect_uri=${encodedUrl}`,
      bg: 'bg-sky-500 hover:bg-sky-600',
      iconSvg: <MessageCircle size={22} />,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      bg: 'bg-zinc-900 hover:bg-black',
      iconSvg: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-['Prompt']">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 md:p-8 animate-fade-in-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-400 hover:text-zinc-700 transition-all"
          aria-label="close"
        >
          <X size={18} />
        </button>

        <h3 className="text-lg font-medium text-zinc-900 mb-1">แชร์ประกาศ</h3>
        <p className="text-xs text-zinc-400 mb-5 line-clamp-1">{title}</p>

        {/* Social row */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {socials.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 group"
            >
              <div className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-md transition-all group-hover:scale-110 group-active:scale-95 ${s.bg}`}>
                {s.iconSvg}
              </div>
              <span className="text-[11px] font-medium text-zinc-600">{s.name}</span>
            </a>
          ))}
        </div>

        {/* Copy link */}
        <div className="flex items-center gap-2 p-2 bg-zinc-50 border border-zinc-200 rounded-xl mb-4">
          <div className="flex-1 min-w-0 px-3 py-2 text-xs text-zinc-600 truncate">{shareUrl}</div>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${copied ? 'bg-emerald-500 text-white' : 'bg-[#B294D6] text-white hover:bg-[#9a7bc0]'}`}
          >
            {copied ? <><Check size={14} /> คัดลอกแล้ว</> : <><Copy size={14} /> คัดลอก</>}
          </button>
        </div>

        {/* QR toggle */}
        <button
          onClick={() => setShowQR((s) => !s)}
          className="w-full flex items-center justify-center gap-2 py-2.5 border border-zinc-200 hover:border-[#B294D6] hover:text-[#B294D6] text-zinc-600 rounded-xl text-sm font-medium transition-all"
        >
          <QrCode size={16} />
          {showQR ? 'ซ่อน QR Code' : 'แสดง QR Code'}
        </button>

        {showQR && (
          <div className="flex flex-col items-center mt-4 p-4 bg-zinc-50 rounded-2xl animate-fade-in-up">
            <img src={qrSrc} alt="QR Code" width={220} height={220} className="rounded-lg bg-white p-2" />
            <p className="text-xs text-zinc-400 mt-2">สแกนเพื่อเปิดประกาศ</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareModal;
