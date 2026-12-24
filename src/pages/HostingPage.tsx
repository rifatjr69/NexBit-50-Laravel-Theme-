import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { HOSTING_PACKAGES } from '../lib/supabase';
import { HostingPackage } from '../types';
import { submitHostingOrder } from '../services/dataService';
import { formatBengaliCurrency, formatBengaliDate, formatShortBengaliDate, toBengaliNumber } from '../utils/bengali';
import { NetlifyBrandMark } from '../components/HostingShowcaseSection';
import { PaymentWelcomeModal } from '../components/PaymentWelcomeModal';
import {
  Check,
  CheckCircle2,
  Copy,
  AlertCircle,
  Lock,
  Loader2,
  ShieldCheck,
  Zap,
  Globe,
  Star,
  CalendarClock,
  ArrowRight,
  LogIn,
  UserPlus,
  Server
} from 'lucide-react';

export const HostingPage: React.FC = () => {
  const { user, loading: authLoading, userHostingOrders, activeHostingOrder, hasActiveHosting, hostingDaysRemaining, refreshHostingOrders } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPlanParam = searchParams.get('plan');
  const defaultPkg =
    HOSTING_PACKAGES.find((p) => p.id === initialPlanParam) ||
    HOSTING_PACKAGES.find((p) => p.popular) ||
    HOSTING_PACKAGES[0];

  const [selectedPkgId, setSelectedPkgId] = useState<string>(defaultPkg.id);
  const [method, setMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [domainOrNote, setDomainOrNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [welcomeModalData, setWelcomeModalData] = useState<{
    planName: string;
    amount: number;
    method: 'bkash' | 'nagad';
    trxId: string;
  } | null>(null);

  const checkoutSectionRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const planFromUrl = searchParams.get('plan');
    if (planFromUrl && HOSTING_PACKAGES.some((p) => p.id === planFromUrl)) {
      setSelectedPkgId(planFromUrl);
    }
  }, [searchParams]);

  const selectedPkg: HostingPackage =
    HOSTING_PACKAGES.find((p) => p.id === selectedPkgId) || HOSTING_PACKAGES[1];

  const targetNumber =
    method === 'bkash'
      ? settings.hosting_bkash_number || settings.bkash_number || '01647651231'
      : settings.hosting_nagad_number || settings.nagad_number || '01647651231';

  const handleSelectPackage = (pkg: HostingPackage, shouldScroll = true) => {
    setSelectedPkgId(pkg.id);
    setSearchParams({ plan: pkg.id }, { replace: true });
    setErrorMsg('');
    if (shouldScroll) {
      setTimeout(() => {
        checkoutSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(targetNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/hosting?plan=${selectedPkg.id}`)}`);
      return;
    }

    if (!senderNumber.trim()) {
      setErrorMsg('অনুগ্রহ করে যে নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন।');
      return;
    }
    if (!trxId.trim()) {
      setErrorMsg('অনুগ্রহ করে Transaction ID (TrxID) লিখুন।');
      return;
    }

    try {
      setSubmitting(true);
      const res = await submitHostingOrder({
        user_id: user.id,
        package_id: selectedPkg.id,
        package_name: selectedPkg.name,
        storage_gb: selectedPkg.storage_gb,
        amount: selectedPkg.price,
        method,
        sender_number: senderNumber.trim(),
        trx_id: trxId.trim().toUpperCase(),
        domain_or_note: domainOrNote.trim(),
        user_info: {
          full_name: user.full_name,
          email: user.email,
          phone: user.phone
        }
      });

      if (!res.success) {
        setErrorMsg(res.error || 'হোস্টিং অর্ডার জমা দিতে সমস্যা হয়েছে।');
      } else {
        const submittedTrx = trxId.trim().toUpperCase();
        setSuccessMsg(
          'হোস্টিং অর্ডার সফলভাবে জমা হয়েছে! অ্যাডমিন অনুমোদন করলেই আপনার প্রোফাইলে ১ বছরের মেয়াদ সক্রিয় হয়ে যাবে।'
        );
        setWelcomeModalData({
          planName: `${selectedPkg.name} (${selectedPkg.storage_label})`,
          amount: selectedPkg.price,
          method,
          trxId: submittedTrx
        });
        setSenderNumber('');
        setTrxId('');
        setDomainOrNote('');
        await refreshHostingOrders();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'একটি ত্রুটি ঘটেছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(`/hosting?plan=${selectedPkg.id}`)}`;
  const signupRedirectUrl = `/login?mode=signup&redirect=${encodeURIComponent(`/hosting?plan=${selectedPkg.id}`)}`;

  return (
    <div className="py-6 sm:py-10 space-y-10 sm:space-y-12 pb-16 animate-fade-in-up">
      {/* ------------------------------------------------------------------ */}
      {/* 1) Hero Banner                                                     */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-gradient-to-br from-[#0E1E25] via-[#132933] to-[#0E1E25] text-white rounded-[24px] p-6 sm:p-10 shadow-[0_12px_36px_rgba(14,30,37,0.18)] border border-[#1E3A46]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3 flex-wrap">
              <NetlifyBrandMark className="w-9 h-9 shrink-0" />
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Netlify
              </span>
              <span className="text-slate-500" aria-hidden="true">|</span>
              <span className="px-3 py-1 rounded-[8px] bg-[#00AD9F] text-white text-xs font-bold tracking-wide">
                প্রিমিয়াম হোস্টিং
              </span>
            </div>

            <h1 className="fluid-h1 font-extrabold text-white tracking-tight">
              Fast. Reliable. Scalable.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              ১ বছর মেয়াদী প্রিমিয়াম Netlify ক্লাউড হোস্টিং প্যাকেজ বেছে নিন। লগইন করে শুধুমাত্র bKash অথবা Nagad-এ পেমেন্ট করলেই অ্যাডমিন অনুমোদনের সাথে সাথে আপনার প্রোফাইলে ১ বছরের ভ্যালিডিটি যুক্ত হবে।
            </p>
          </div>

          {/* Key Hosting Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 shrink-0 lg:w-[290px]">
            <div className="bg-white/5 border border-white/10 rounded-[14px] p-3.5 flex items-center gap-3">
              <Zap className="w-5 h-5 text-[#00AD9F] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">সুপার ফাস্ট CDN</p>
                <p className="text-[11px] text-slate-400">৯৯.৯% আপটাইম ও গ্লোবাল এজ</p>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-[14px] p-3.5 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#00AD9F] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">ফ্রি SSL ও সিকিউরিটি</p>
                <p className="text-[11px] text-slate-400">১ বছর সম্পূর্ণ মেয়াদ ও সাপোর্ট</p>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-[14px] p-3.5 flex items-center gap-3">
              <Globe className="w-5 h-5 text-[#00AD9F] shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">bKash ও Nagad পেমেন্ট</p>
                <p className="text-[11px] text-slate-400">সহজ সেন্ড মানি ও দ্রুত অ্যাক্টিভেশন</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Hosting Status Notice if user already has an active 1-year plan */}
      {hasActiveHosting && activeHostingOrder && (
        <div className="bg-[#E3F5EC] border border-[#A7E5C7] text-[#14935F] rounded-[18px] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#14935F] text-white flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm sm:text-base">
                আপনার {activeHostingOrder.storage_gb} GB Netlify হোস্টিং সক্রিয় রয়েছে!
              </p>
              <p className="text-xs sm:text-sm text-[#14935F]/90 mt-0.5">
                মেয়াদ শেষ: <strong>{formatBengaliDate(activeHostingOrder.expires_at)}</strong> ({toBengaliNumber(hostingDaysRemaining)} দিন বাকি)
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="w-full sm:w-auto text-center px-5 py-2.5 bg-[#14935F] text-white rounded-[10px] text-xs font-bold hover:bg-[#10794e] shrink-0 min-h-[44px] flex items-center justify-center gap-1.5"
          >
            <span>প্রোফাইলে মেয়াদ দেখুন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 2) 3 Packages Grid                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="fluid-h2 font-bold text-[#12141C] tracking-tight">
              আপনার পছন্দের প্যাকেজ বেছে নিন
            </h2>
            <p className="text-xs sm:text-sm text-[#7A819A] mt-1">
              সবগুলো প্যাকেজে ১ বছরের সম্পূর্ণ মেয়াদ ও ফ্রি SSL সার্টিফিকেট অন্তর্ভুক্ত
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {HOSTING_PACKAGES.map((pkg) => {
            const isSelected = pkg.id === selectedPkg.id;
            const isPopular = Boolean(pkg.popular);

            return (
              <div
                key={pkg.id}
                onClick={() => handleSelectPackage(pkg, false)}
                className={`relative rounded-[20px] flex flex-col justify-between transition-all duration-200 overflow-hidden cursor-pointer ${
                  isSelected
                    ? 'bg-white border-2 border-[#00AD9F] shadow-[0_12px_32px_rgba(0,173,159,0.16)]'
                    : isPopular
                    ? 'bg-white border-2 border-[#0E1E25]/30 hover:border-[#00AD9F]'
                    : 'bg-white border border-[#E4E7F0] hover:border-[#CBD2E1] hover:shadow-md'
                }`}
              >
                <div>
                  {/* Navy Header Block */}
                  <div className="bg-[#0E1E25] text-white px-6 pt-7 pb-6 text-center relative">
                    {isPopular && (
                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#00AD9F] text-white text-[11px] font-bold tracking-wide mb-3 shadow-xs">
                        <Star className="w-3 h-3 fill-white" />
                        <span>সবচেয়ে জনপ্রিয়</span>
                      </div>
                    )}
                    {!isPopular && (
                      <div className="flex justify-center mb-2">
                        <NetlifyBrandMark className="w-6 h-6" />
                      </div>
                    )}

                    <div className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono tabular-nums text-white">
                      {pkg.storage_label}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                      স্টোরেজ · ১ বছর মেয়াদ
                    </p>
                  </div>

                  {/* Feature List */}
                  <div className="p-5 sm:p-6 space-y-3">
                    {pkg.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-sm text-[#2E3445]">
                        <span className="w-5 h-5 rounded-full bg-[#00AD9F]/15 text-[#008A7E] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                        <span className="font-medium">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price & Select Action */}
                <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-[#F1F3F9] text-center space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#008A7E]">
                      ১ বছরের প্ল্যান (1 Year Plan)
                    </p>
                    <div className="text-3xl sm:text-4xl font-extrabold text-[#0E1E25] mt-1 font-mono tabular-nums">
                      {formatBengaliCurrency(pkg.price)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPackage(pkg, true);
                    }}
                    className={`w-full py-3.5 px-5 min-h-[48px] rounded-[12px] font-bold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? 'bg-[#00AD9F] hover:bg-[#009488] text-white shadow-md'
                        : 'bg-[#0E1E25] hover:bg-[#19323d] text-white'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>নির্বাচিত প্যাকেজ</span>
                      </>
                    ) : (
                      <>
                        <span>এই প্যাকেজটি কিনুন</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 3) Checkout & Payment Section (Auth Required, bKash & Nagad Only)  */}
      {/* ------------------------------------------------------------------ */}
      <section ref={checkoutSectionRef} id="hosting-checkout" className="scroll-mt-24">
        {!authLoading && !user ? (
          /* Login Gate when user is NOT logged in */
          <div className="bg-white border border-[#E4E7F0] rounded-[22px] p-6 sm:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] text-center max-w-2xl mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#0E1E25] text-[#00AD9F] flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#00AD9F]/10 text-[#008A7E] text-xs font-bold">
                নির্বাচিত: {selectedPkg.storage_label} · {formatBengaliCurrency(selectedPkg.price)} (১ বছর)
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#12141C]">
                হোস্টিং কিনতে আগে লগইন করুন
              </h2>
              <p className="text-sm text-[#4A5068] max-w-md mx-auto leading-relaxed">
                পেমেন্ট সম্পন্ন করার পর আপনার অ্যাকাউন্টের প্রোফাইলে ১ বছরের হোস্টিং ভ্যালিডিটি যুক্ত হবে। তাই আগে লগইন বা নতুন অ্যাকাউন্ট তৈরি করুন।
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <Link
                to={loginRedirectUrl}
                className="px-6 py-3.5 min-h-[52px] bg-[#E8473F] hover:bg-[#d63b33] text-white rounded-[12px] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>লগইন করে পেমেন্ট করুন</span>
              </Link>
              <Link
                to={signupRedirectUrl}
                className="px-6 py-3.5 min-h-[52px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[12px] font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>নতুন অ্যাকাউন্ট খুলুন</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Logged-in Checkout Flow (bKash & Nagad Only) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Left Column: 3-Step Payment Flow */}
            <div className="lg:col-span-8 space-y-5 sm:space-y-6">
              {/* STEP 1: Select Payment Method (Only bKash & Nagad) */}
              <div className="bg-white border border-[#E4E7F0] rounded-[18px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#0E1E25] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    ১
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[#12141C]">
                    পেমেন্ট মেথড বেছে নিন (শুধুমাত্র bKash ও Nagad)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* bKash */}
                  <button
                    type="button"
                    onClick={() => setMethod('bkash')}
                    className={`p-4 rounded-[14px] border-2 text-left transition-all cursor-pointer flex items-center justify-between min-h-[72px] active:scale-[0.99] ${
                      method === 'bkash'
                        ? 'border-[#E2136E] bg-[#FDEAF3]'
                        : 'border-[#E4E7F0] bg-white hover:border-[#CBD2E1]'
                    }`}
                  >
                    <div>
                      <div className="inline-block px-3 py-1 bg-[#E2136E] text-white text-xs font-bold rounded-[6px] tracking-wide mb-1.5">
                        bKash
                      </div>
                      <p className="text-xs text-[#4A5068] font-medium">
                        bKash অ্যাপ থেকে Send Money
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        method === 'bkash'
                          ? 'border-[#E2136E] bg-white'
                          : 'border-[#CBD2E1]'
                      }`}
                    >
                      {method === 'bkash' && <div className="w-2.5 h-2.5 rounded-full bg-[#E2136E]" />}
                    </div>
                  </button>

                  {/* Nagad */}
                  <button
                    type="button"
                    onClick={() => setMethod('nagad')}
                    className={`p-4 rounded-[14px] border-2 text-left transition-all cursor-pointer flex items-center justify-between min-h-[72px] active:scale-[0.99] ${
                      method === 'nagad'
                        ? 'border-[#F6921E] bg-[#FEF1E0]'
                        : 'border-[#E4E7F0] bg-white hover:border-[#CBD2E1]'
                    }`}
                  >
                    <div>
                      <div className="inline-block px-3 py-1 bg-[#F6921E] text-white text-xs font-bold rounded-[6px] tracking-wide mb-1.5">
                        Nagad
                      </div>
                      <p className="text-xs text-[#4A5068] font-medium">
                        Nagad অ্যাপ থেকে Send Money
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        method === 'nagad'
                          ? 'border-[#F6921E] bg-white'
                          : 'border-[#CBD2E1]'
                      }`}
                    >
                      {method === 'nagad' && <div className="w-2.5 h-2.5 rounded-full bg-[#F6921E]" />}
                    </div>
                  </button>
                </div>
              </div>

              {/* STEP 2: Send Money to Number */}
              <div className="bg-white border border-[#E4E7F0] rounded-[18px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#0E1E25] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    ২
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[#12141C]">
                    এই নম্বরে Send Money করুন
                  </h2>
                </div>

                <div
                  className={`rounded-[16px] p-4 sm:p-5 border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 transition-colors ${
                    method === 'bkash'
                      ? 'bg-[#FDEAF3]/70 border-[#FBCFE8]'
                      : 'bg-[#FEF1E0]/70 border-[#FED7AA]'
                  }`}
                >
                  <div>
                    <p className="text-xs text-[#4A5068] font-semibold">
                      {method === 'bkash' ? 'bKash নম্বর (Personal)' : 'Nagad নম্বর (Personal)'}
                    </p>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#12141C] tracking-tight mt-1 font-mono tabular-nums">
                      {targetNumber}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className="w-full sm:w-auto px-5 py-3 min-h-[48px] bg-white border border-[#E4E7F0] hover:border-[#12141C] active:scale-[0.98] text-[#12141C] rounded-[12px] text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#14935F]" />
                        <span className="text-[#14935F]">কপি হয়েছে ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#4A5068]" />
                        <span>নম্বর কপি</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 px-1 border-t border-[#E4E7F0]/60">
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-[#4A5068] block">
                      প্রদেয় মোট পরিমাণ
                    </span>
                    <span className="text-[11px] text-[#7A819A]">
                      {selectedPkg.name} ({selectedPkg.storage_label} · ১ বছর)
                    </span>
                  </div>
                  <span className="text-2xl font-extrabold text-[#12141C] font-mono tabular-nums">
                    {formatBengaliCurrency(selectedPkg.price)}
                  </span>
                </div>
              </div>

              {/* STEP 3: Submit Payment Info */}
              <div className="bg-white border border-[#E4E7F0] rounded-[18px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#0E1E25] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    ৩
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[#12141C]">
                    পেমেন্ট ও হোস্টিং তথ্য জমা দিন
                  </h2>
                </div>

                <div ref={alertRef}>
                  {errorMsg && (
                    <div className="mb-4 bg-[#FDE9E7] border border-[#F8B4B4] text-[#B8322B] rounded-xl p-3.5 text-xs sm:text-sm flex items-center gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div className="mb-4 bg-[#E3F5EC] border border-[#A7E5C7] text-[#14935F] rounded-xl p-3.5 text-xs sm:text-sm flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold">{successMsg}</p>
                        <Link to="/profile" className="inline-flex items-center gap-1 text-xs font-bold underline">
                          <span>প্রোফাইলে স্ট্যাটাস দেখুন</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hosting_sender_number" className="block text-xs sm:text-sm font-semibold text-[#12141C]">
                      যে নম্বর থেকে টাকা পাঠিয়েছেন <span className="text-[#E8473F]">*</span>
                    </label>
                    <input
                      id="hosting_sender_number"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="01XXXXXXXXX"
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      className="w-full px-4 py-3 min-h-[52px] rounded-[12px] border border-[#E4E7F0] bg-white text-base text-[#12141C] placeholder:text-slate-400 focus:outline-none focus:border-[#12141C] focus:ring-1 focus:ring-[#12141C] transition-colors font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="hosting_trx_id" className="block text-xs sm:text-sm font-semibold text-[#12141C]">
                      Transaction ID (TrxID) <span className="text-[#E8473F]">*</span>
                    </label>
                    <input
                      id="hosting_trx_id"
                      type="text"
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck="false"
                      placeholder="যেমন: 9A7B3C2D1E"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                      className="w-full px-4 py-3 min-h-[52px] rounded-[12px] border border-[#E4E7F0] bg-white text-base text-[#12141C] placeholder:text-slate-400 focus:outline-none focus:border-[#12141C] focus:ring-1 focus:ring-[#12141C] uppercase font-mono transition-colors"
                      required
                    />
                    <p className="text-[11px] text-[#7A819A]">
                      একই TrxID পূর্বে ব্যবহার করা হয়ে থাকলে পুনরায় গ্রহণযোগ্য হবে না।
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="hosting_domain_note" className="block text-xs sm:text-sm font-semibold text-[#12141C]">
                      ডোমেইন নাম অথবা Netlify ইমেইল (ঐচ্ছিক)
                    </label>
                    <input
                      id="hosting_domain_note"
                      type="text"
                      placeholder="যেমন: mysite.com অথবা আপনার Netlify ইমেইল"
                      value={domainOrNote}
                      onChange={(e) => setDomainOrNote(e.target.value)}
                      className="w-full px-4 py-3 min-h-[52px] rounded-[12px] border border-[#E4E7F0] bg-white text-base text-[#12141C] placeholder:text-slate-400 focus:outline-none focus:border-[#12141C] focus:ring-1 focus:ring-[#12141C] transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 min-h-[52px] bg-[#00AD9F] hover:bg-[#009488] active:scale-[0.98] disabled:opacity-60 text-white rounded-[12px] font-bold text-base transition-colors cursor-pointer shadow-sm text-center flex items-center justify-center gap-2 mt-2"
                  >
                    {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                    <span>
                      {submitting
                        ? 'অর্ডার জমা হচ্ছে...'
                        : `${formatBengaliCurrency(selectedPkg.price)} পেমেন্ট জমা দিন`}
                    </span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Order Summary + Hosting Order History */}
            <div className="lg:col-span-4 w-full space-y-5 sm:space-y-6">
              {/* Order Summary */}
              <div className="bg-[#0E1E25] text-white rounded-[18px] p-5 sm:p-6 shadow-md space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                  <NetlifyBrandMark className="w-7 h-7 shrink-0" />
                  <div>
                    <h3 className="text-base font-bold text-white leading-tight">
                      {selectedPkg.name}
                    </h3>
                    <p className="text-xs text-[#00AD9F] font-semibold mt-0.5">
                      {selectedPkg.storage_label} স্টোরেজ · ১ বছর মেয়াদ
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-slate-300">
                  {selectedPkg.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#00AD9F] shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-medium">মোট মূল্য (১ বছর)</span>
                  <span className="text-2xl font-extrabold text-white font-mono tabular-nums">
                    {formatBengaliCurrency(selectedPkg.price)}
                  </span>
                </div>
              </div>

              {/* User's Hosting Order History */}
              <div className="bg-white border border-[#E4E7F0] rounded-[18px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-[#12141C] flex items-center gap-2">
                    <Server className="w-4 h-4 text-[#00AD9F]" />
                    <span>হোস্টিং অর্ডার ইতিহাস</span>
                  </h2>
                </div>

                {userHostingOrders.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#7A819A] bg-slate-50 rounded-xl p-4 border border-[#E4E7F0]">
                    এখনো কোনো হোস্টিং অর্ডার নেই।
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userHostingOrders.map((o) => (
                      <div
                        key={o.id}
                        className="p-4 rounded-[14px] border border-[#E4E7F0] bg-white space-y-2 hover:border-[#CBD2E1] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#12141C]">
                            {o.storage_gb} GB · {formatBengaliCurrency(o.amount)}
                          </span>

                          {o.status === 'approved' && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E3F5EC] text-[#14935F]">
                              সক্রিয় (১ বছর)
                            </span>
                          )}
                          {o.status === 'pending' && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DB] text-[#7A4B00]">
                              যাচাই চলছে
                            </span>
                          )}
                          {o.status === 'rejected' && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FDE9E7] text-[#B8322B]">
                              বাতিল
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#7A819A] font-mono">
                          {o.method === 'bkash' ? 'bKash' : 'Nagad'} · TrxID: {o.trx_id} · {formatShortBengaliDate(o.created_at)}
                        </p>

                        {o.status === 'approved' && o.expires_at && (
                          <div className="p-2.5 bg-[#E3F5EC]/60 border border-[#A7E5C7] rounded-lg text-[11px] text-[#14935F] font-semibold">
                            মেয়াদ শেষ: {formatBengaliDate(o.expires_at)}
                          </div>
                        )}

                        {o.status === 'rejected' && o.admin_note && (
                          <div className="p-2.5 bg-[#F6F7FB] border border-[#E4E7F0] rounded-lg text-xs text-[#4A5068]">
                            <span className="font-semibold text-[#B8322B]">অ্যাডমিনের নোট:</span>{' '}
                            {o.admin_note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Celebratory Welcome & Confetti Modal after Payment */}
      <PaymentWelcomeModal
        isOpen={Boolean(welcomeModalData)}
        onClose={() => setWelcomeModalData(null)}
        userName={user?.full_name}
        title="পেমেন্ট সফলভাবে জমা হয়েছে!"
        subtitle="Netlify প্রিমিয়াম হোস্টিং পরিবারে আপনাকে স্বাগতম। আপনার ১ বছর মেয়াদী হোস্টিং অর্ডারটি এখন যাচাইয়ের অপেক্ষায় রয়েছে।"
        planOrItemName={welcomeModalData?.planName || ''}
        amount={welcomeModalData?.amount || 0}
        method={welcomeModalData?.method || 'bkash'}
        trxId={welcomeModalData?.trxId || ''}
        validityLabel="১ বছর (৩৬৫ দিন)"
        accentColor="teal"
        primaryActionTo="/profile"
        primaryActionLabel="প্রোফাইলে মেয়াদ দেখুন"
      />
    </div>
  );
};
