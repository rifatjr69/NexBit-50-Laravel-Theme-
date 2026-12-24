import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
  ExternalLink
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
    logout
  } = useAuth();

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

  return (
    <div className="py-6 sm:py-10 space-y-8 pb-16 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="fluid-h2 font-extrabold text-[#12141C] tracking-tight">
            আমার প্রোফাইল ও সাবস্ক্রিপশন
          </h1>
          <p className="text-xs sm:text-sm text-[#7A819A] mt-1 font-medium">
            আপনার অ্যাকাউন্টের তথ্য, Netlify হোস্টিংয়ের ১ বছরের মেয়াদ এবং পেমেন্ট ইতিহাস দেখুন
          </p>
        </div>

        <div className="flex items-center gap-2.5">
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

        {/* Right Column: Netlify Hosting 1-Year Validity & Order History */}
        <div className="lg:col-span-8 space-y-6">
          {/* ---------------------------------------------------------------- */}
          {/* Netlify Hosting 1-Year Validity Card                             */}
          {/* ---------------------------------------------------------------- */}
          {hasActiveHosting && activeHostingOrder ? (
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
                        <span>সক্রিয় (১ বছর মেয়াদী)</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      স্টোরেজ: <strong className="text-[#00AD9F]">{activeHostingOrder.storage_gb} GB</strong> · গ্লোবাল CDN ও ফ্রি SSL সক্রিয়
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

              {activeHostingOrder.domain_or_note && (
                <div className="bg-white/5 border border-white/10 rounded-[12px] px-4 py-3 text-xs text-slate-200 flex items-center justify-between gap-2">
                  <span>সংযুক্ত ডোমেইন / নোট:</span>
                  <span className="font-mono font-bold text-white">{activeHostingOrder.domain_or_note}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <p className="text-xs text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#00AD9F] shrink-0" />
                  <span>৯৯.৯% আপটাইম, ফ্রি SSL ও ১ বছরের সম্পূর্ণ সাপোর্ট অন্তর্ভুক্ত</span>
                </p>
                <Link
                  to="/hosting"
                  className="px-4 py-2.5 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0"
                >
                  <span>প্ল্যান আপগ্রেড করুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : pendingHostingOrder ? (
            /* Pending Hosting Order Notice */
            <div className="bg-white border-2 border-[#F6921E]/50 rounded-[22px] p-6 sm:p-8 shadow-xs space-y-4">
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
                    প্যাকেজ: <strong>{pendingHostingOrder.package_name}</strong> ({pendingHostingOrder.storage_gb} GB · {formatBengaliCurrency(pendingHostingOrder.amount)})। অ্যাডমিন আপনার TrxID (<span className="font-mono font-bold">{pendingHostingOrder.trx_id}</span>) অনুমোদন করলেই এখানে ১ বছরের সক্রিয় মেয়াদ দেখাবে।
                  </p>
                </div>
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
                    ৫ GB, ১০ GB অথবা ৩০ GB Netlify প্রিমিয়াম হোস্টিং প্যাকেজ কিনলেই আপনার প্রোফাইলে ১ বছরের সম্পূর্ণ মেয়াদ যুক্ত হবে।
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
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-[#12141C] flex items-center gap-2">
                <Server className="w-4 h-4 text-[#00AD9F]" />
                <span>হোস্টিং অর্ডার ইতিহাস</span>
              </h3>
              <Link to="/hosting" className="text-xs font-bold text-[#008A7E] hover:underline">
                + নতুন প্যাকেজ কিনুন
              </Link>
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
