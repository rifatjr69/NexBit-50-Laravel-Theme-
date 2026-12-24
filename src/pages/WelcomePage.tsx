import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { formatBengaliCurrency, formatBengaliDate } from '../utils/bengali';
import { NetlifyBrandMark } from '../components/HostingShowcaseSection';
import {
  Check,
  Copy,
  Download,
  ArrowRight,
  ShieldCheck,
  CalendarClock,
  Clock,
  Layers,
  Server,
  Phone,
  Home,
  CheckCircle2
} from 'lucide-react';

export interface WelcomeOrderPayload {
  orderType: 'hosting' | 'theme';
  planOrItemName: string;
  amount: number;
  method: 'bkash' | 'nagad';
  trxId: string;
  senderNumber?: string;
  domainOrNote?: string;
  validityLabel: string;
  createdAt: string;
}

const WELCOME_STORAGE_KEY = 'nexbit_last_order_welcome';

export function saveWelcomeOrderState(payload: WelcomeOrderPayload): void {
  try {
    sessionStorage.setItem(WELCOME_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export const WelcomePage: React.FC = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const location = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copiedTrx, setCopiedTrx] = useState(false);

  const [orderData] = useState<WelcomeOrderPayload | null>(() => {
    const statePayload = location.state as WelcomeOrderPayload | null;
    if (statePayload && statePayload.trxId) {
      return statePayload;
    }
    try {
      const raw = sessionStorage.getItem(WELCOME_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as WelcomeOrderPayload;
      }
    } catch {
      // ignore
    }
    return null;
  });

  // Celebratory confetti animation on Welcome Page load
  useEffect(() => {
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
    const particleCount = 85;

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
    const originY = Math.min(height * 0.28, 240);

    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 11;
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
        p.vy += 0.25;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        if (frame > 55) {
          p.opacity = Math.max(0, p.opacity - 0.016);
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

      if (active && frame < 160) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const isHosting = orderData ? orderData.orderType === 'hosting' : true;
  const supportPhone = isHosting
    ? settings.hosting_bkash_number || settings.bkash_number || '01647651231'
    : settings.bkash_number || '01647651231';

  const handleCopyTrx = async () => {
    if (!orderData?.trxId) return;
    try {
      await navigator.clipboard.writeText(orderData.trxId);
      setCopiedTrx(true);
      showToast('TrxID ক্লিপবোর্ডে কপি করা হয়েছে!', 'success');
      setTimeout(() => setCopiedTrx(false), 2000);
    } catch {
      showToast('কপি করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleDownloadReceipt = () => {
    if (!orderData) return;
    const lines = [
      '==========================================',
      '        NEXBIT LIVE - অর্ডার রসিদ',
      '==========================================',
      `গ্রাহকের নাম : ${user?.full_name || 'সম্মানিত গ্রাহক'}`,
      `ইমেইল        : ${user?.email || 'N/A'}`,
      `অর্ডার ধরন  : ${isHosting ? 'Netlify প্রিমিয়াম হোস্টিং' : 'Laravel প্রিমিয়াম থিম প্যাক'}`,
      `প্যাকেজ      : ${orderData.planOrItemName}`,
      `পেমেন্ট মেথড: ${orderData.method === 'bkash' ? 'bKash' : 'Nagad'}`,
      `TrxID        : ${orderData.trxId}`,
      `প্রেরক নম্বর : ${orderData.senderNumber || 'N/A'}`,
      `প্রদেয় পরিমাণ: ৳${orderData.amount}`,
      `মেয়াদ        : ${orderData.validityLabel}`,
      `তারিখ        : ${formatBengaliDate(orderData.createdAt)}`,
      'স্ট্যাটাস    : অ্যাডমিন যাচাইয়ের অপেক্ষায়',
      '==========================================',
      `সাপোর্ট নম্বর: ${supportPhone}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexbit-receipt-${orderData.trxId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('অর্ডার রসিদ ডাউনলোড শুরু হয়েছে!', 'success');
  };

  return (
    <div className="relative py-8 sm:py-12 pb-16 animate-fade-in-up">
      {/* Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-40"
        aria-hidden="true"
      />

      <div className="space-y-6 sm:space-y-8">
        {/* Top Celebratory Hero Banner */}
        <section className="bg-[#0E1E25] text-white rounded-[24px] p-6 sm:p-10 border border-[#1E3A46] text-center space-y-4">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full border-2 ${
                isHosting ? 'border-[#00AD9F]' : 'border-[#14935F]'
              } animate-ring-burst`}
            />
            <div
              className={`w-16 h-16 rounded-full ${
                isHosting ? 'bg-[#00AD9F]' : 'bg-[#14935F]'
              } text-white flex items-center justify-center shadow-lg animate-check-pop`}
            >
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
          </div>

          <div className="space-y-2 max-w-2xl mx-auto">
            <p className="text-xs sm:text-sm font-bold text-[#5EEAD4] tracking-wide">
              স্বাগতম, {user?.full_name || 'সম্মানিত গ্রাহক'}!
            </p>
            <h1 className="fluid-h1 font-extrabold text-white tracking-tight">
              {orderData
                ? isHosting
                  ? 'আপনার Netlify হোস্টিং অর্ডার সফল হয়েছে!'
                  : 'আপনার থিম প্যাক পেমেন্ট সফল হয়েছে!'
                : 'Nexbit Live-এ আপনাকে স্বাগতম!'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {orderData
                ? isHosting
                  ? 'আপনার ১ বছর মেয়াদী Netlify প্রিমিয়াম হোস্টিং অর্ডারটি আমাদের সিস্টেমে সফলভাবে যুক্ত হয়েছে। অ্যাডমিন TrxID যাচাই করার সাথে সাথে আপনার প্রোফাইলে ২৯টি টুলের পূর্ণ Netlify Panel চালু হয়ে যাবে।'
                  : 'আপনার ৫০+ প্রিমিয়াম Laravel ওয়েবসাইট থিম প্যাকের পেমেন্টটি জমা হয়েছে। অ্যাডমিন অনুমোদন করার সাথে সাথেই সব থিমের ZIP ডাউনলোড আনলক হয়ে যাবে।'
                : 'আপনার অ্যাকাউন্ট থেকে প্রোফাইল, থিম সমূহ এবং হোস্টিং কন্ট্রোল প্যানেল সহজেই পরিচালনা করতে পারবেন।'}
            </p>
          </div>
        </section>

        {/* Main 2-Column Balanced Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: 3-Step Activation Roadmap & Action CTAs */}
          <div className="lg:col-span-7 bg-white border border-[#E4E7F0] rounded-[20px] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#12141C]">
                  পরবর্তী ধাপ ও অ্যাক্টিভেশন গাইড
                </h2>
                <p className="text-xs sm:text-sm text-[#7A819A] mt-1">
                  অর্ডার সম্পন্ন হওয়ার পর নিচের ধাপ অনুযায়ী আপনার সার্ভিস সক্রিয় হবে
                </p>
              </div>

              <div className="divide-y divide-[#F1F3F9] border border-[#E4E7F0] rounded-[16px]">
                <div className="p-4 sm:p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-[12px] bg-[#E3F5EC] text-[#14935F] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#12141C]">
                      ১. অর্ডার ও পেমেন্ট তথ্য জমা সম্পন্ন
                    </p>
                    <p className="text-xs text-[#4A5068] mt-0.5 leading-relaxed">
                      আপনার {orderData?.method === 'nagad' ? 'Nagad' : 'bKash'} TrxID এবং অর্ডার রিকোয়েস্ট আমাদের অ্যাডমিন ড্যাশবোর্ডে পৌঁছে গেছে।
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-[12px] bg-[#FFF3DB] text-[#B45309] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#12141C]">
                      ২. দ্রুত TrxID ভেরিফিকেশন (চলমান)
                    </p>
                    <p className="text-xs text-[#4A5068] mt-0.5 leading-relaxed">
                      সাধারণত ৫–১৫ মিনিটের মধ্যেই আমাদের টিম পেমেন্ট যাচাই করে অ্যাকাউন্ট অনুমোদন করে থাকে।
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-[12px] bg-[#E0F7F5] text-[#008A7E] flex items-center justify-center shrink-0">
                    {isHosting ? <Server className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#12141C]">
                      {isHosting
                        ? '৩. Netlify Panel ও ১ বছরের ভ্যালিডিটি চালু'
                        : '৩. ৫০+ থিম ZIP ডাউনলোড আনলক'}
                    </p>
                    <p className="text-xs text-[#4A5068] mt-0.5 leading-relaxed">
                      {isHosting
                        ? 'অনুমোদনের সাথে সাথে প্রোফাইল পেজ থেকেই ফাইল ম্যানেজার, কাস্টম ডোমেইন, DNS, SSL ও সব সার্ভার টুল ব্যবহার করতে পারবেন।'
                        : 'অনুমোদনের পর যেকোনো থিম পেজ থেকে সরাসরি প্রজেক্টের সোর্স কোড ডাউনলোড করতে পারবেন।'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Navigation CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                to="/profile"
                className={`flex-1 py-3.5 px-5 min-h-[50px] ${
                  isHosting ? 'bg-[#00AD9F] hover:bg-[#009488]' : 'bg-[#E8473F] hover:bg-[#d63b33]'
                } text-white rounded-[12px] font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap`}
              >
                <span>{isHosting ? 'প্রোফাইল ও Netlify Panel দেখুন' : 'প্রোফাইলে স্ট্যাটাস দেখুন'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {orderData && (
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="py-3.5 px-5 min-h-[50px] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4E7F0] text-[#12141C] rounded-[12px] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>রসিদ ডাউনলোড</span>
                </button>
              )}

              <Link
                to="/"
                className="py-3.5 px-5 min-h-[50px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[12px] font-bold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Home className="w-4 h-4" />
                <span>হোমপেজ</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Official Order Summary Receipt */}
          <div className="lg:col-span-5 bg-white border border-[#E4E7F0] rounded-[20px] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#F1F3F9] pb-4">
                <div className="flex items-center gap-2.5">
                  {isHosting ? (
                    <NetlifyBrandMark className="w-6 h-6 shrink-0" />
                  ) : (
                    <Layers className="w-5 h-5 text-[#E8473F] shrink-0" />
                  )}
                  <h2 className="text-base sm:text-lg font-extrabold text-[#12141C]">
                    অর্ডার রসিদ ও বিবরণ
                  </h2>
                </div>
                <span className="text-xs font-bold text-[#B45309]">যাচাই চলছে</span>
              </div>

              {orderData ? (
                <div className="space-y-3.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB]">
                    <span className="text-[#7A819A]">প্যাকেজ / আইটেম</span>
                    <span className="font-bold text-[#12141C] text-right">
                      {orderData.planOrItemName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB]">
                    <span className="text-[#7A819A]">পেমেন্ট মেথড</span>
                    <span
                      className={`font-bold ${
                        orderData.method === 'bkash' ? 'text-[#E2136E]' : 'text-[#D97706]'
                      }`}
                    >
                      {orderData.method === 'bkash' ? 'bKash (Send Money)' : 'Nagad (Send Money)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB]">
                    <span className="text-[#7A819A]">Transaction ID</span>
                    <button
                      type="button"
                      onClick={handleCopyTrx}
                      className="font-mono font-extrabold text-[#12141C] hover:text-[#008A7E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{orderData.trxId}</span>
                      {copiedTrx ? (
                        <Check className="w-3.5 h-3.5 text-[#14935F]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#7A819A]" />
                      )}
                    </button>
                  </div>

                  {orderData.senderNumber && (
                    <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB]">
                      <span className="text-[#7A819A]">প্রেরক নম্বর</span>
                      <span className="font-mono font-semibold text-[#12141C] tabular-nums">
                        {orderData.senderNumber}
                      </span>
                    </div>
                  )}

                  {orderData.domainOrNote && (
                    <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB]">
                      <span className="text-[#7A819A]">ডোমেইন / নোট</span>
                      <span className="font-mono font-semibold text-[#008A7E] truncate max-w-[190px]">
                        {orderData.domainOrNote}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB]">
                    <span className="text-[#7A819A]">অর্ডারের তারিখ</span>
                    <span className="font-medium text-[#12141C]">
                      {formatBengaliDate(orderData.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-1 border-b border-[#F6F7FB] text-[#14935F]">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CalendarClock className="w-4 h-4 shrink-0" />
                      <span>মেয়াদ</span>
                    </span>
                    <span className="font-bold">{orderData.validityLabel}</span>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#12141C]">মোট পরিশোধিত</span>
                    <span className="text-2xl font-extrabold text-[#12141C] font-mono tabular-nums">
                      {formatBengaliCurrency(orderData.amount)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center space-y-3">
                  <ShieldCheck className="w-10 h-10 text-[#00AD9F] mx-auto" />
                  <p className="text-sm text-[#4A5068]">
                    আপনার সাম্প্রতিক অর্ডারের বিবরণ প্রোফাইল পেজ থেকে দেখতে পারেন।
                  </p>
                </div>
              )}
            </div>

            {/* Direct Support Box */}
            <div className="p-4 rounded-[14px] bg-[#F8FAFC] border border-[#E4E7F0] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#12141C]">দ্রুত অনুমোদন বা সহায়তা প্রয়োজন?</p>
                <p className="text-[11px] text-[#7A819A]">সরাসরি কল বা হোয়াটসঅ্যাপ করুন</p>
              </div>
              <a
                href={`tel:${supportPhone}`}
                className="px-3.5 py-2 min-h-[42px] bg-white border border-[#E4E7F0] hover:border-[#00AD9F] text-[#12141C] rounded-[10px] text-xs font-mono font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-[#008A7E]" />
                <span>{supportPhone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
