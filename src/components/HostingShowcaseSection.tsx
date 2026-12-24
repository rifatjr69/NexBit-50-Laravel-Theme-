import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HOSTING_PACKAGES } from '../lib/supabase';
import { HostingPackage } from '../types';
import { formatBengaliCurrency } from '../utils/bengali';
import { ArrowRight, Check, Globe, ShieldCheck, Zap, Star } from 'lucide-react';

export const NetlifyBrandMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20 3L37 20L20 37L3 20L20 3Z"
      fill="#00AD9F"
      fillOpacity="0.14"
      stroke="#00AD9F"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M20 10L30 20L20 30L10 20L20 10Z"
      stroke="#00AD9F"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M12 12L28 28M28 12L12 28M20 3V37M3 20H37" stroke="#00AD9F" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const HostingShowcaseSection: React.FC = () => {
  const { user, hasActiveHosting, activeHostingOrder } = useAuth();
  const navigate = useNavigate();

  const handleSelectPackage = (pkg: HostingPackage) => {
    const targetUrl = `/hosting?plan=${pkg.id}`;
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(targetUrl)}`);
    } else {
      navigate(targetUrl);
    }
  };

  return (
    <section id="hosting-section" className="scroll-mt-24">
      <div className="bg-white border border-[#E4E7F0] rounded-[24px] p-5 sm:p-8 md:p-10 shadow-[0_4px_24px_rgba(18,20,28,0.04)] space-y-8">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E4E7F0]">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <NetlifyBrandMark className="w-8 h-8 shrink-0" />
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xl sm:text-2xl font-extrabold text-[#0E1E25] tracking-tight">
                  Netlify
                </span>
                <span className="text-[#CBD2E1]" aria-hidden="true">|</span>
                <span className="px-3 py-1 rounded-[8px] bg-[#0E1E25] text-white text-xs font-bold tracking-wide">
                  প্রিমিয়াম হোস্টিং
                </span>
              </div>
            </div>

            <h2 className="fluid-h2 font-extrabold text-[#12141C] tracking-tight">
              দ্রুত, নিরাপদ ও নির্ভরযোগ্য Netlify হোস্টিং প্যাকেজ
            </h2>
            <p className="text-sm sm:text-base text-[#4A5068] leading-relaxed">
              আপনার ওয়েবসাইটের জন্য ১ বছর মেয়াদী প্রিমিয়াম ক্লাউড হোস্টিং নিন। লগইন করে সহজেই bKash অথবা Nagad-এর মাধ্যমে পেমেন্ট সম্পন্ন করুন।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {hasActiveHosting && activeHostingOrder && (
              <Link
                to="/profile"
                className="px-4 py-2.5 min-h-[44px] rounded-[10px] bg-[#E3F5EC] border border-[#A7E5C7] text-[#14935F] text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#d5f0e2] transition-colors"
              >
                <span>সক্রিয় প্ল্যান: {activeHostingOrder.storage_gb} GB</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <Link
              to="/hosting"
              className="px-5 py-3 min-h-[48px] bg-[#0E1E25] hover:bg-[#172f3a] text-white rounded-[12px] text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs whitespace-nowrap"
            >
              <span>হোস্টিং পেজে যান</span>
              <ArrowRight className="w-4 h-4 text-[#00AD9F]" />
            </Link>
          </div>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {HOSTING_PACKAGES.map((pkg) => {
            const isPopular = Boolean(pkg.popular);
            return (
              <div
                key={pkg.id}
                className={`relative rounded-[20px] flex flex-col justify-between transition-all duration-200 overflow-hidden ${
                  isPopular
                    ? 'bg-white border-2 border-[#00AD9F] shadow-[0_12px_32px_rgba(0,173,159,0.14)] md:-translate-y-1'
                    : 'bg-white border border-[#E4E7F0] hover:border-[#CBD2E1] hover:shadow-[0_8px_24px_rgba(18,20,28,0.06)]'
                }`}
              >
                {/* Top Navy Header Block matching flyer */}
                <div>
                  <div
                    className={`px-6 pt-7 pb-6 text-center relative ${
                      isPopular
                        ? 'bg-gradient-to-b from-[#0E1E25] to-[#132933] text-white'
                        : 'bg-[#0E1E25] text-white'
                    }`}
                  >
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

                {/* Bottom Price & CTA */}
                <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-[#F1F3F9] text-center space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#008A7E]">
                      ১ বছরের প্যাকেজ (১ Year Plan)
                    </p>
                    <div className="text-3xl sm:text-4xl font-extrabold text-[#0E1E25] mt-1 font-mono tabular-nums">
                      {formatBengaliCurrency(pkg.price)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className={`w-full py-3.5 px-5 min-h-[48px] rounded-[12px] font-bold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                      isPopular
                        ? 'bg-[#00AD9F] hover:bg-[#009488] text-white shadow-md'
                        : 'bg-[#0E1E25] hover:bg-[#19323d] text-white'
                    }`}
                  >
                    <span>এখনই কিনুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom 3-Pillar Trust Strip */}
        <div className="pt-4 border-t border-[#E4E7F0] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-[#4A5068]">
          <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E4E7F0]/70">
            <div className="w-9 h-9 rounded-[10px] bg-[#0E1E25] text-[#00AD9F] flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#12141C]">সুপার ফাস্ট পারফরম্যান্স</p>
              <p className="text-xs text-[#7A819A]">গ্লোবাল CDN-এ আলট্রা ফাস্ট লোডিং</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E4E7F0]/70">
            <div className="w-9 h-9 rounded-[10px] bg-[#0E1E25] text-[#00AD9F] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#12141C]">এন্টারপ্রাইজ সিকিউরিটি</p>
              <p className="text-xs text-[#7A819A]">ফ্রি SSL ও DDoS প্রোটেকশন</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E4E7F0]/70">
            <div className="w-9 h-9 rounded-[10px] bg-[#0E1E25] text-[#00AD9F] flex items-center justify-center shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-[#12141C]">যেকোনো জায়গা থেকে ডিপ্লয়</p>
              <p className="text-xs text-[#7A819A]">bKash ও Nagad-এ সহজ পেমেন্ট</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
