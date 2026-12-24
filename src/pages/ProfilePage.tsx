import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { updateHostingOrderDetails } from '../services/dataService';
import { formatBengaliCurrency, formatBengaliDate, formatShortBengaliDate, toBengaliNumber } from '../utils/bengali';
import { NetlifyBrandMark } from '../components/HostingShowcaseSection';
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  Server,
  Layers,
  LogOut,
  ExternalLink,
  Globe,
  Copy,
  Check,
  Edit3,
  Zap,
  HardDrive,
  RefreshCw,
  Loader2,
  Terminal
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const {
    user,
    loading,
    isAdmin,
    hasApprovedPayment,
    userPayments,
    userHostingOrders,
    activeHostingOrder,
    hasActiveHosting,
    hostingDaysRemaining,
    refreshHostingOrders,
    logout
  } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [editingDomain, setEditingDomain] = useState(false);
  const [domainInput, setDomainInput] = useState('');
  const [savingDomain, setSavingDomain] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refreshingStatus, setRefreshingStatus] = useState(false);

  if (!loading && !user) {
    return <Navigate to="/login?redirect=/profile" replace />;
  }

  if (loading || !user) {
    return (
      <div className="min-h-[60dvh] flex items-center justify-center p-6">
        <div className="w-8 h-8 border-2 border-[#E8473F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const pendingHostingOrder = userHostingOrders.find((o) => o.status === 'pending');
  const expiredHostingOrder = !activeHostingOrder
    ? userHostingOrders.find(
        (o) => o.status === 'approved' && o.expires_at && new Date(o.expires_at).getTime() <= Date.now()
      )
    : null;

  // Progress bar percentage for 1 year (365 days)
  const validityPercent = activeHostingOrder
    ? Math.min(100, Math.max(2, Math.round((hostingDaysRemaining / 365) * 100)))
    : 0;

  const supportNumber = settings.hosting_bkash_number || settings.bkash_number || '01647651231';

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      showToast('ক্লিপবোর্ডে কপি করা হয়েছে!', 'success');
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast('কপি করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleRefreshHosting = async () => {
    setRefreshingStatus(true);
    try {
      await refreshHostingOrders();
      showToast('হোস্টিং স্ট্যাটাস রিফ্রেশ করা হয়েছে।', 'info');
    } finally {
      setRefreshingStatus(false);
    }
  };

  const handleStartEditDomain = () => {
    if (!activeHostingOrder) return;
    setDomainInput(activeHostingOrder.custom_domain || activeHostingOrder.domain_or_note || '');
    setEditingDomain(true);
  };

  const handleSaveCustomDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHostingOrder) return;
    const cleaned = domainInput.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    setSavingDomain(true);
    try {
      await updateHostingOrderDetails(
        activeHostingOrder.id,
        {
          custom_domain: cleaned,
          domain_or_note: cleaned
        },
        activeHostingOrder
      );
      await refreshHostingOrders();
      showToast('কাস্টম ডোমেইন সফলভাবে আপডেট হয়েছে!', 'success');
      setEditingDomain(false);
    } catch {
      showToast('ডোমেইন সংরক্ষণ করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setSavingDomain(false);
    }
  };

  const currentDomain = activeHostingOrder?.custom_domain || activeHostingOrder?.domain_or_note || '';
  const dnsRecordString =
    activeHostingOrder?.dns_records || 'A Record: 75.2.60.5 | CNAME: apex-loadbalancer.netlify.com';
  const normalizedSiteUrl = activeHostingOrder?.site_url
    ? activeHostingOrder.site_url.startsWith('http')
      ? activeHostingOrder.site_url
      : `https://${activeHostingOrder.site_url}`
    : '';

  return (
    <div className="py-6 sm:py-10 space-y-8 pb-16 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="fluid-h2 font-extrabold text-[#12141C] tracking-tight">
            আমার প্রোফাইল ও হোস্টিং প্যানেল
          </h1>
          <p className="text-xs sm:text-sm text-[#7A819A] mt-1 font-medium">
            আপনার অ্যাকাউন্ট, Netlify হোস্টিংয়ের ১ বছরের মেয়াদ, ডোমেইন ও DNS সেটিংস ম্যানেজ করুন
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-4 py-2.5 min-h-[44px] bg-[#12141C] text-white rounded-[10px] text-xs font-bold flex items-center gap-1.5 hover:bg-[#252835] transition-colors"
            >
              <span>অ্যাডমিন ড্যাশবোর্ড</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="px-4 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] hover:border-[#B8322B] text-[#B8322B] rounded-[10px] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>লগআউট</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: User Account Info & Theme Access */}
        <div className="lg:col-span-4 space-y-5">
          {/* Account Info Card */}
          <div className="bg-white border border-[#E4E7F0] rounded-[20px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-[#FDE9E7] text-[#E8473F] font-extrabold text-xl flex items-center justify-center shrink-0">
                {user.full_name?.trim().charAt(0) || 'ইউ'}
              </div>
              <div className="overflow-hidden">
                <h2 className="text-lg font-extrabold text-[#12141C] truncate">
                  {user.full_name}
                </h2>
                <p className="text-xs font-semibold text-[#7A819A]">
                  {isAdmin ? 'অ্যাডমিনিস্ট্রেটর' : 'নিবন্ধিত গ্রাহক'}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#F1F3F9] text-sm">
              <div className="flex items-center gap-3 text-[#4A5068]">
                <Mail className="w-4 h-4 text-[#7A819A] shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-[#4A5068]">
                <Phone className="w-4 h-4 text-[#7A819A] shrink-0" />
                <span className="font-mono">{user.phone || 'নম্বর যুক্ত নেই'}</span>
              </div>
              <div className="flex items-center gap-3 text-[#4A5068]">
                <User className="w-4 h-4 text-[#7A819A] shrink-0" />
                <span>অ্যাকাউন্ট স্ট্যাটাস: সক্রিয়</span>
              </div>
            </div>
          </div>

          {/* Theme Unlock Status Card */}
          <div className="bg-white border border-[#E4E7F0] rounded-[20px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[10px] bg-[#FDE9E7] text-[#E8473F] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#12141C]">Laravel থিম প্যাকেজ</h3>
                  <p className="text-[11px] text-[#7A819A]">৫০+ প্রিমিয়াম থিম</p>
                </div>
              </div>

              {hasApprovedPayment ? (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E3F5EC] text-[#14935F]">
                  আনলক করা
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-[#7A819A]">
                  লক করা
                </span>
              )}
            </div>

            <p className="text-xs text-[#4A5068] leading-relaxed">
              {hasApprovedPayment
                ? 'আপনার সকল প্রিমিয়াম Laravel থিম আজীবনের জন্য আনলক করা আছে। যেকোনো থিম থেকে সরাসরি ZIP ডাউনলোড করতে পারবেন।'
                : 'থিমের সোর্স কোড ডাউনলোড করতে চাইলে একবার পেমেন্ট করে আনলক করুন।'}
            </p>

            <Link
              to={hasApprovedPayment ? '/#themes-section' : '/payment'}
              className="w-full py-2.5 px-4 min-h-[44px] rounded-[10px] border border-[#E4E7F0] hover:border-[#12141C] text-xs font-bold text-[#12141C] flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{hasApprovedPayment ? 'থিম ব্রাউজ করুন' : 'থিম আনলক করুন'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Column: Netlify Hosting 1-Year Validity, Full Control Panel & Order History */}
        <div className="lg:col-span-8 space-y-6">
          {/* ---------------------------------------------------------------- */}
          {/* Netlify Hosting 1-Year Validity & Control Panel                  */}
          {/* ---------------------------------------------------------------- */}
          {hasActiveHosting && activeHostingOrder ? (
            <div className="space-y-5">
              {/* Hero Active Plan Card */}
              <div className="bg-gradient-to-br from-[#0E1E25] via-[#132933] to-[#0E1E25] text-white rounded-[22px] p-6 sm:p-8 shadow-[0_12px_32px_rgba(14,30,37,0.16)] border border-[#1E3A46] space-y-6">
                {/* Top Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-[14px] bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <NetlifyBrandMark className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg sm:text-xl font-extrabold text-white">
                          {activeHostingOrder.package_name}
                        </h2>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#14935F] text-white text-[11px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>সক্রিয় (১ বছর)</span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            activeHostingOrder.deploy_status === 'suspended'
                              ? 'bg-[#B8322B] text-white'
                              : activeHostingOrder.deploy_status === 'setting_up'
                                ? 'bg-amber-500 text-white'
                                : 'bg-[#00AD9F]/25 text-[#5EEAD4] border border-[#00AD9F]/40'
                          }`}
                        >
                          {activeHostingOrder.deploy_status === 'suspended'
                            ? 'সাসপেন্ডেড'
                            : activeHostingOrder.deploy_status === 'setting_up'
                              ? 'সেটআপ চলছে'
                              : 'সার্ভার লাইভ'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        স্টোরেজ: <strong className="text-[#00AD9F]">{activeHostingOrder.storage_gb} GB</strong> · গ্লোবাল CDN ও ফ্রি SSL{' '}
                        {activeHostingOrder.ssl_status === 'active'
                          ? 'সক্রিয়'
                          : activeHostingOrder.ssl_status === 'provisioning'
                            ? 'প্রস্তুত হচ্ছে'
                            : 'অপেক্ষমাণ'}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right bg-white/5 border border-white/10 rounded-[14px] px-4 py-2.5 shrink-0">
                    <p className="text-[11px] text-slate-300">অবশিষ্ট মেয়াদ</p>
                    <p className="text-2xl font-extrabold text-[#00AD9F] font-mono tabular-nums">
                      {toBengaliNumber(hostingDaysRemaining)} দিন
                    </p>
                  </div>
                </div>

                {/* Validity Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>১ বছর (৩৬৫ দিন) ভ্যালিডিটি স্ট্যাটাস</span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {toBengaliNumber(validityPercent)}% অবশিষ্ট
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00AD9F] to-[#14935F] rounded-full transition-all duration-500"
                      style={{ width: `${validityPercent}%` }}
                    />
                  </div>
                </div>

                {/* Dates & Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="bg-white/5 border border-white/10 rounded-[14px] p-3.5">
                    <p className="text-[11px] text-slate-400">চালুর তারিখ</p>
                    <p className="text-sm font-bold text-white mt-1">
                      {formatBengaliDate(activeHostingOrder.activated_at || activeHostingOrder.reviewed_at || activeHostingOrder.created_at)}
                    </p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-[14px] p-3.5">
                    <p className="text-[11px] text-slate-400">মেয়াদ শেষ (১ বছর)</p>
                    <p className="text-sm font-bold text-[#00AD9F] mt-1">
                      {formatBengaliDate(activeHostingOrder.expires_at)}
                    </p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-[14px] p-3.5">
                    <p className="text-[11px] text-slate-400">পেমেন্ট ও TrxID</p>
                    <p className="text-sm font-bold text-white mt-1 font-mono truncate">
                      {activeHostingOrder.method === 'bkash' ? 'bKash' : 'Nagad'} · {activeHostingOrder.trx_id}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#00AD9F] shrink-0" />
                    <span>৯৯.৯% আপটাইম, ফ্রি SSL ও ১ বছরের সম্পূর্ণ সাপোর্ট অন্তর্ভুক্ত</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRefreshHosting}
                      disabled={refreshingStatus}
                      className="px-3.5 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${refreshingStatus ? 'animate-spin' : ''}`} />
                      <span>রিফ্রেশ</span>
                    </button>
                    <Link
                      to="/hosting"
                      className="px-4 py-2.5 min-h-[44px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0"
                    >
                      <span>প্ল্যান আপগ্রেড</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Hosting Management Control Panel Card */}
              <div className="bg-white border border-[#E4E7F0] rounded-[22px] p-5 sm:p-7 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F1F3F9]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[12px] bg-[#E0F7F5] text-[#008A7E] flex items-center justify-center shrink-0">
                      <Terminal className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#12141C]">
                        হোস্টিং কন্ট্রোল ও ডোমেইন ম্যানেজমেন্ট
                      </h3>
                      <p className="text-xs text-[#7A819A]">
                        লাইভ সাইট লিংক, কাস্টম ডোমেইন, DNS রেকর্ড ও SSL তথ্য পরিচালনা করুন
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Server Specs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#F8FAFC] border border-[#E4E7F0] rounded-[14px] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7A819A]">
                      <HardDrive className="w-3.5 h-3.5 text-[#00AD9F]" />
                      <span>স্টোরেজ কোটা</span>
                    </div>
                    <p className="text-sm font-extrabold text-[#12141C] mt-1 font-mono">
                      {activeHostingOrder.storage_gb} GB SSD
                    </p>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#E4E7F0] rounded-[14px] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7A819A]">
                      <Zap className="w-3.5 h-3.5 text-[#00AD9F]" />
                      <span>গ্লোবাল CDN</span>
                    </div>
                    <p className="text-sm font-extrabold text-[#14935F] mt-1">সুপার ফাস্ট সক্রিয়</p>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#E4E7F0] rounded-[14px] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7A819A]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#00AD9F]" />
                      <span>ফ্রি SSL</span>
                    </div>
                    <p className="text-sm font-extrabold text-[#12141C] mt-1">
                      {activeHostingOrder.ssl_status === 'active'
                        ? 'HTTPS সক্রিয়'
                        : activeHostingOrder.ssl_status === 'provisioning'
                          ? 'প্রস্তুত হচ্ছে'
                          : 'অপেক্ষমাণ'}
                    </p>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#E4E7F0] rounded-[14px] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7A819A]">
                      <Server className="w-3.5 h-3.5 text-[#00AD9F]" />
                      <span>আপটাইম SLA</span>
                    </div>
                    <p className="text-sm font-extrabold text-[#12141C] mt-1 font-mono">99.9%</p>
                  </div>
                </div>

                {/* Live URL & Custom Domain */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Live Site URL */}
                  <div className="p-4 rounded-[16px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#12141C] flex items-center gap-1.5">
                        <ExternalLink className="w-3.5 h-3.5 text-[#00AD9F]" />
                        <span>লাইভ ওয়েবসাইট লিংক</span>
                      </span>
                    </div>
                    {normalizedSiteUrl ? (
                      <div className="space-y-2.5">
                        <p className="text-xs font-mono font-bold text-[#008A7E] break-all bg-white px-3 py-2 rounded-[10px] border border-[#E4E7F0]">
                          {normalizedSiteUrl}
                        </p>
                        <div className="flex items-center gap-2">
                          <a
                            href={normalizedSiteUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 px-3 py-2 min-h-[42px] bg-[#0E1E25] hover:bg-[#1a3440] text-white rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <span>ভিজিট করুন</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(normalizedSiteUrl, 'site_url')}
                            className="px-3 py-2 min-h-[42px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[10px] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedKey === 'site_url' ? (
                              <Check className="w-3.5 h-3.5 text-[#14935F]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>কপি</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#7A819A] leading-relaxed bg-white px-3 py-2.5 rounded-[10px] border border-dashed border-[#CBD2E1]">
                        আপনার লাইভ ওয়েবসাইট লিংক শীঘ্রই অ্যাডমিন এখান থেকে যুক্ত করে দেবেন।
                      </p>
                    )}
                  </div>

                  {/* Custom Domain Manager */}
                  <div className="p-4 rounded-[16px] border border-[#E4E7F0] bg-[#F8FAFC] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#12141C] flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#00AD9F]" />
                        <span>কাস্টম ডোমেইন</span>
                      </span>
                      {!editingDomain && (
                        <button
                          type="button"
                          onClick={handleStartEditDomain}
                          className="text-xs font-bold text-[#008A7E] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{currentDomain ? 'পরিবর্তন করুন' : 'ডোমেইন যোগ করুন'}</span>
                        </button>
                      )}
                    </div>

                    {editingDomain ? (
                      <form onSubmit={handleSaveCustomDomain} className="space-y-2.5">
                        <input
                          type="text"
                          placeholder="যেমন: mysite.com"
                          value={domainInput}
                          onChange={(e) => setDomainInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 min-h-[48px] bg-white rounded-[10px] border border-[#CBD2E1] text-base sm:text-sm font-mono text-[#12141C] focus:outline-none focus:border-[#00AD9F]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={savingDomain}
                            className="flex-1 px-3 py-2 min-h-[44px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {savingDomain && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            <span>সেভ করুন</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDomain(false)}
                            className="px-3 py-2 min-h-[44px] bg-white border border-[#E4E7F0] text-[#4A5068] rounded-[10px] text-xs font-bold cursor-pointer"
                          >
                            বাতিল
                          </button>
                        </div>
                      </form>
                    ) : currentDomain ? (
                      <div className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 rounded-[10px] border border-[#E4E7F0]">
                        <span className="text-xs font-mono font-bold text-[#12141C] truncate">
                          {currentDomain}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(currentDomain, 'domain')}
                          className="text-xs font-bold text-[#008A7E] flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {copiedKey === 'domain' ? (
                            <Check className="w-3.5 h-3.5 text-[#14935F]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>কপি</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#7A819A] bg-white px-3 py-2.5 rounded-[10px] border border-dashed border-[#CBD2E1]">
                        এখনো কোনো কাস্টম ডোমেইন যুক্ত করা হয়নি। উপরে ক্লিক করে ডোমেইন দিন।
                      </p>
                    )}
                  </div>
                </div>

                {/* Netlify Panel Email (if assigned by Admin) */}
                {activeHostingOrder.netlify_email && (
                  <div className="p-4 rounded-[14px] border border-[#E4E7F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[#7A819A]">Netlify অ্যাকাউন্ট / প্যানেল ইমেইল</p>
                      <p className="text-sm font-mono font-bold text-[#12141C] mt-0.5">
                        {activeHostingOrder.netlify_email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeHostingOrder.netlify_email || '', 'netlify_email')}
                      className="px-3.5 py-2 min-h-[42px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-center"
                    >
                      {copiedKey === 'netlify_email' ? (
                        <Check className="w-3.5 h-3.5 text-[#14935F]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>ইমেইল কপি</span>
                    </button>
                  </div>
                )}

                {/* DNS Setup Instructions */}
                <div className="p-4 sm:p-5 rounded-[16px] bg-[#F0FBF9] border border-[#BDECE6] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-[#0E1E25]">
                        ডোমেইন DNS সেটআপ রেকর্ড (A Record & CNAME)
                      </h4>
                      <p className="text-[11px] text-[#4A5068]">
                        আপনার ডোমেইন প্যানেলে নিচের রেকর্ডগুলো যুক্ত করে Netlify-এ কানেক্ট করুন
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(dnsRecordString, 'dns_full')}
                      className="px-3 py-2 min-h-[40px] bg-white border border-[#BDECE6] hover:border-[#00AD9F] text-[#0E1E25] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start"
                    >
                      {copiedKey === 'dns_full' ? (
                        <Check className="w-3.5 h-3.5 text-[#14935F]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#008A7E]" />
                      )}
                      <span>সব DNS কপি করুন</span>
                    </button>
                  </div>

                  <div className="bg-white border border-[#D4F3EE] rounded-[12px] p-3 font-mono text-xs text-[#12141C] break-all">
                    {dnsRecordString}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy('75.2.60.5', 'dns_a')}
                      className="px-3 py-1.5 min-h-[38px] bg-white border border-[#D4F3EE] hover:border-[#00AD9F] rounded-[8px] text-[11px] font-mono font-bold text-[#12141C] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === 'dns_a' ? (
                        <Check className="w-3 h-3 text-[#14935F]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#008A7E]" />
                      )}
                      <span>A IP: 75.2.60.5</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('apex-loadbalancer.netlify.com', 'dns_cname')}
                      className="px-3 py-1.5 min-h-[38px] bg-white border border-[#D4F3EE] hover:border-[#00AD9F] rounded-[8px] text-[11px] font-mono font-bold text-[#12141C] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === 'dns_cname' ? (
                        <Check className="w-3 h-3 text-[#14935F]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#008A7E]" />
                      )}
                      <span>CNAME: apex-loadbalancer.netlify.com</span>
                    </button>
                  </div>
                </div>

                {/* Admin Setup Notes (if provided) */}
                {activeHostingOrder.admin_setup_note && (
                  <div className="p-4 rounded-[14px] bg-[#FFFBEB] border border-[#FDE68A] space-y-1">
                    <p className="text-xs font-extrabold text-[#92400E]">অ্যাডমিন সেটআপ নির্দেশনা:</p>
                    <p className="text-xs sm:text-sm text-[#78350F] leading-relaxed whitespace-pre-line">
                      {activeHostingOrder.admin_setup_note}
                    </p>
                  </div>
                )}

                {/* Support CTA */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#F1F3F9]">
                  <p className="text-xs text-[#4A5068]">
                    হোস্টিং সেটআপ, ডোমেইন বা ডিপ্লয়মেন্টে সহায়তা লাগলে যোগাযোগ করুন:
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${supportNumber}`}
                      className="px-4 py-2.5 min-h-[44px] bg-[#F8FAFC] hover:bg-[#E0F7F5] border border-[#E4E7F0] hover:border-[#00AD9F] text-[#12141C] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#008A7E]" />
                      <span className="font-mono">{supportNumber}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(supportNumber, 'support_num')}
                      className="px-3.5 py-2.5 min-h-[44px] bg-white border border-[#E4E7F0] hover:border-[#12141C] text-[#12141C] rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === 'support_num' ? (
                        <Check className="w-3.5 h-3.5 text-[#14935F]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>কপি</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : pendingHostingOrder ? (
            /* Pending Hosting Order Notice */
            <div className="bg-white border-2 border-[#F6921E]/50 rounded-[22px] p-6 sm:p-8 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-[14px] bg-[#FEF1E0] text-[#F6921E] flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-extrabold text-[#12141C]">
                        আপনার হোস্টিং অর্ডার যাচাই চলছে
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF3DB] text-[#7A4B00]">
                        অপেক্ষমাণ
                      </span>
                    </div>
                    <p className="text-sm text-[#4A5068] leading-relaxed">
                      প্যাকেজ: <strong>{pendingHostingOrder.package_name}</strong> ({pendingHostingOrder.storage_gb} GB · {formatBengaliCurrency(pendingHostingOrder.amount)})। অ্যাডমিন আপনার TrxID (<span className="font-mono font-bold">{pendingHostingOrder.trx_id}</span>) অনুমোদন করলেই এখানে ১ বছরের সক্রিয় মেয়াদ ও সম্পূর্ণ হোস্টিং ম্যানেজমেন্ট প্যানেল খুলে যাবে।
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRefreshHosting}
                  disabled={refreshingStatus}
                  className="px-4 py-2.5 min-h-[44px] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4E7F0] rounded-[10px] text-xs font-bold text-[#12141C] flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshingStatus ? 'animate-spin' : ''}`} />
                  <span>স্ট্যাটাস চেক করুন</span>
                </button>
              </div>
            </div>
          ) : expiredHostingOrder ? (
            /* Expired Hosting Card */
            <div className="bg-white border border-[#F8B4B4] rounded-[22px] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-[14px] bg-[#FDE9E7] text-[#B8322B] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#12141C]">
                    আপনার হোস্টিং প্যাকেজের মেয়াদ শেষ হয়েছে
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A5068] mt-1">
                    {expiredHostingOrder.package_name}-এর ১ বছরের মেয়াদ {formatBengaliDate(expiredHostingOrder.expires_at)} তারিখে শেষ হয়েছে। পুনরায় নবায়ন করুন।
                  </p>
                </div>
              </div>
              <Link
                to="/hosting"
                className="w-full sm:w-auto px-5 py-3 min-h-[48px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[12px] text-sm font-bold flex items-center justify-center gap-2 shrink-0"
              >
                <span>প্যাকেজ রিনিউ করুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            /* No Hosting Yet Empty Card */
            <div className="bg-white border border-[#E4E7F0] rounded-[22px] p-6 sm:p-8 shadow-[0_2px_16px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-[14px] bg-[#0E1E25] flex items-center justify-center shrink-0">
                  <NetlifyBrandMark className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#12141C]">
                    এখনো কোনো Netlify হোস্টিং সক্রিয় নেই
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A5068] mt-1 leading-relaxed max-w-lg">
                    ৫ GB, ১০ GB অথবা ৩০ GB Netlify প্রিমিয়াম হোস্টিং প্যাকেজ কিনলেই আপনার প্রোফাইলে ১ বছরের সম্পূর্ণ মেয়াদ ও হোস্টিং ম্যানেজমেন্ট প্যানেল যুক্ত হবে।
                  </p>
                </div>
              </div>

              <Link
                to="/hosting"
                className="w-full sm:w-auto px-5 py-3 min-h-[48px] bg-[#00AD9F] hover:bg-[#009488] text-white rounded-[12px] text-sm font-bold flex items-center justify-center gap-2 shrink-0 shadow-xs transition-colors"
              >
                <span>হোস্টিং কিনুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* Hosting Orders History List                                      */}
          {/* ---------------------------------------------------------------- */}
          <div className="bg-white border border-[#E4E7F0] rounded-[20px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-[#12141C] flex items-center gap-2">
                <Server className="w-4 h-4 text-[#00AD9F]" />
                <span>হোস্টিং অর্ডার ইতিহাস</span>
              </h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleRefreshHosting}
                  disabled={refreshingStatus}
                  className="text-xs font-semibold text-[#4A5068] hover:text-[#12141C] flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshingStatus ? 'animate-spin' : ''}`} />
                  <span>রিফ্রেশ</span>
                </button>
                <Link to="/hosting" className="text-xs font-bold text-[#008A7E] hover:underline">
                  + নতুন প্যাকেজ কিনুন
                </Link>
              </div>
            </div>

            {userHostingOrders.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#7A819A] bg-[#F8FAFC] rounded-xl p-4 border border-[#E4E7F0]">
                আপনার কোনো হোস্টিং অর্ডার রেকর্ড নেই।
              </div>
            ) : (
              <div className="space-y-3">
                {userHostingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-[14px] border border-[#E4E7F0] bg-white space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm sm:text-base text-[#12141C]">
                          {order.package_name}
                        </span>
                        <span className="text-xs font-mono font-bold text-[#008A7E]">
                          {formatBengaliCurrency(order.amount)}
                        </span>
                      </div>

                      {order.status === 'approved' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E3F5EC] text-[#14935F]">
                          অনুমোদিত (১ বছর)
                        </span>
                      )}
                      {order.status === 'pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DB] text-[#7A4B00]">
                          যাচাই চলছে
                        </span>
                      )}
                      {order.status === 'rejected' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FDE9E7] text-[#B8322B]">
                          বাতিল
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7A819A] font-mono">
                      <span>{order.method === 'bkash' ? 'bKash' : 'Nagad'}</span>
                      <span>TrxID: {order.trx_id}</span>
                      <span>তারিখ: {formatShortBengaliDate(order.created_at)}</span>
                      {order.status === 'approved' && order.expires_at && (
                        <span className="text-[#14935F] font-sans font-semibold">
                          মেয়াদ: {formatBengaliDate(order.expires_at)} পর্যন্ত
                        </span>
                      )}
                    </div>

                    {order.status === 'rejected' && order.admin_note && (
                      <div className="mt-2 p-2.5 bg-[#F6F7FB] border border-[#E4E7F0] rounded-lg text-xs text-[#4A5068]">
                        <span className="font-semibold text-[#B8322B]">অ্যাডমিনের নোট:</span>{' '}
                        {order.admin_note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Theme Payments History List                                      */}
          {/* ---------------------------------------------------------------- */}
          <div className="bg-white border border-[#E4E7F0] rounded-[20px] p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-[#12141C] flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#E8473F]" />
                <span>থিম প্যাকেজ পেমেন্ট ইতিহাস</span>
              </h3>
            </div>

            {userPayments.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#7A819A] bg-[#F8FAFC] rounded-xl p-4 border border-[#E4E7F0]">
                এখনো কোনো থিম পেমেন্ট রেকর্ড নেই।
              </div>
            ) : (
              <div className="space-y-3">
                {userPayments.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-[14px] border border-[#E4E7F0] bg-white space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#12141C]">
                        {p.method === 'bkash' ? 'bKash' : 'Nagad'} · {formatBengaliCurrency(p.amount)}
                      </span>
                      {p.status === 'approved' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E3F5EC] text-[#14935F]">
                          অনুমোদিত
                        </span>
                      )}
                      {p.status === 'pending' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFF3DB] text-[#7A4B00]">
                          যাচাই চলছে
                        </span>
                      )}
                      {p.status === 'rejected' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FDE9E7] text-[#B8322B]">
                          বাতিল
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#7A819A] font-mono">
                      TrxID: {p.trx_id} · {formatShortBengaliDate(p.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
