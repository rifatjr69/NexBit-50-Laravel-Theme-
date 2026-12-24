import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { formatBengaliCurrency } from '../utils/bengali';
import { Check, ArrowRight, X, ShieldCheck, CalendarClock } from 'lucide-react';

interface PaymentWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  title: string;
  subtitle: string;
  planOrItemName: string;
  amount: number;
  method: 'bkash' | 'nagad';
  trxId: string;
  validityLabel?: string;
  accentColor?: 'teal' | 'coral';
  primaryActionTo?: string;
  primaryActionLabel?: string;
}

export const PaymentWelcomeModal: React.FC<PaymentWelcomeModalProps> = ({
  isOpen,
  onClose,
  userName,
  title,
  subtitle,
  planOrItemName,
  amount,
  method,
  trxId,
  validityLabel,
  accentColor = 'teal',
  primaryActionTo = '/profile',
  primaryActionLabel = 'প্রোফাইলে স্ট্যাটাস দেখুন'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Lock body scroll & Esc handler
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Smooth Canvas Confetti Burst (respects prefers-reduced-motion)
  useEffect(() => {
    if (!isOpen) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const colors = ['#00AD9F', '#E8473F', '#14935F', '#F6921E', '#E2136E', '#3B66D6'];
    const particleCount = 72;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      vRot: number;
      opacity: number;
      shape: 'rect' | 'circle';
    }

    const originX = width / 2;
    const originY = height * 0.42;

    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        opacity: 1,
        shape: Math.random() > 0.35 ? 'rect' : 'circle'
      };
    });

    let frame = 0;
    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      let active = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // gravity
        p.vx *= 0.985; // air drag
        p.rotation += p.vRot;
        if (frame > 45) {
          p.opacity = Math.max(0, p.opacity - 0.018);
        }

        if (p.opacity > 0.01 && p.y < height + 40) {
          active = true;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          if (p.shape === 'rect') {
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (active && frame < 140) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isTeal = accentColor === 'teal';
  const badgeBg = isTeal ? 'bg-[#00AD9F]' : 'bg-[#14935F]';
  const ringBorder = isTeal ? 'border-[#00AD9F]' : 'border-[#14935F]';
  const ctaBg = isTeal ? 'bg-[#00AD9F] hover:bg-[#009488]' : 'bg-[#E8473F] hover:bg-[#d63b33]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0E1E25]/70 backdrop-blur-xs transition-opacity"
        aria-hidden="true"
      />

      {/* Confetti Canvas Overlay */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div className="relative z-20 w-full max-w-md bg-white border border-[#E4E7F0] rounded-[24px] shadow-[0_24px_60px_rgba(14,30,37,0.3)] overflow-hidden animate-modal-pop">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-[#4A5068] flex items-center justify-center transition-colors cursor-pointer z-10"
          aria-label="বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Celebration Header */}
        <div className="pt-8 pb-5 px-6 text-center bg-gradient-to-b from-[#F6F9FB] to-white border-b border-[#F1F3F9]">
          {/* Animated Checkmark with Expanding Ring */}
          <div className="relative w-20 h-20 mx-auto mb-5 flex items-center justify-center">
            <div className={`absolute inset-0 rounded-full border-2 ${ringBorder} animate-ring-burst`} />
            <div
              className={`w-16 h-16 rounded-full ${badgeBg} text-white flex items-center justify-center shadow-lg animate-check-pop`}
            >
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
          </div>

          <p className="text-xs font-bold text-[#008A7E] tracking-wide mb-1">
            স্বাগতম, {userName || 'সম্মানিত গ্রাহক'}!
          </p>
          <h2
            id="welcome-modal-title"
            className="text-xl sm:text-2xl font-extrabold text-[#12141C] tracking-tight"
          >
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#4A5068] mt-2 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Receipt Summary */}
        <div className="p-6 space-y-5">
          <div className="bg-[#F8FAFC] border border-[#E4E7F0] rounded-[16px] p-4 space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7A819A]">প্যাকেজ</span>
              <span className="font-bold text-[#12141C] text-right">{planOrItemName}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7A819A]">পেমেন্ট মেথড</span>
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                  method === 'bkash'
                    ? 'bg-[#FDEAF3] text-[#E2136E]'
                    : 'bg-[#FEF1E0] text-[#F6921E]'
                }`}
              >
                {method === 'bkash' ? 'bKash' : 'Nagad'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7A819A]">TrxID</span>
              <span className="font-mono font-bold text-[#12141C]">{trxId}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7A819A]">প্রদেয় পরিমাণ</span>
              <span className="font-mono font-extrabold text-[#12141C] tabular-nums">
                {formatBengaliCurrency(amount)}
              </span>
            </div>

            {validityLabel && (
              <div className="pt-2.5 border-t border-[#E4E7F0] flex items-center justify-between gap-2 text-[#14935F]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <CalendarClock className="w-4 h-4 shrink-0" />
                  <span>মেয়াদ</span>
                </span>
                <span className="font-bold">{validityLabel}</span>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#4A5068] bg-[#E3F5EC]/50 border border-[#A7E5C7] rounded-[12px] p-3">
            <ShieldCheck className="w-4 h-4 text-[#14935F] shrink-0 mt-0.5" />
            <span>
              অ্যাডমিন আপনার TrxID যাচাই করার সাথে সাথেই এটি আপনার অ্যাকাউন্টে সক্রিয় হয়ে যাবে।
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch gap-2.5 pt-1">
            <Link
              to={primaryActionTo}
              onClick={onClose}
              className={`flex-1 py-3.5 px-5 min-h-[48px] ${ctaBg} text-white rounded-[12px] font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors`}
            >
              <span>{primaryActionLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="py-3.5 px-5 min-h-[48px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[12px] font-bold text-sm transition-colors cursor-pointer"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
