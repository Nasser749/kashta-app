import React from 'react';
import {
  Tent,
  CalendarCheck,
  PlusCircle,
  Compass,
  LogIn,
  UserPlus,
  LogOut,
  User,
} from 'lucide-react';

export default function Navbar({
  activeView,
  onNavigate,
  bookingsCount,
  authUser = null,
  authLoading = false,
  isSigningOut = false,
  onSignOut,
}) {
  const navItems = [
    { id: 'listings', label: 'استكشف الأماكن', icon: Compass },
    { id: 'bookings', label: 'حجوزاتي', icon: CalendarCheck, badge: bookingsCount },
    { id: 'host', label: 'لوحة المؤجر', icon: PlusCircle },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6D5BC]/80 bg-[#181D24]/95 text-[#FAF6F0] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('listings')}
          className="group flex items-center gap-3 text-right focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9A74A] to-[#A97828] text-[#181D24] shadow-md shadow-[#C8963E]/20 transition-transform group-hover:scale-105">
            <Tent className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-white">هنا</span>
              <span className="rounded-md bg-[#C8963E]/20 px-1.5 py-0.5 text-[11px] font-bold text-[#E6B865]">
                السعودية
              </span>
            </div>
            <p className="hidden text-xs text-[#C7B8A1] sm:block">
              منصة حجز الشاليهات والاستراحات والمخيمات
            </p>
          </div>
        </button>

        {/* Navigation & Auth Actions */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          <nav className="flex items-center gap-1.5 sm:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeView === item.id ||
                (item.id === 'listings' && (activeView === 'details' || activeView === 'checkout'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all sm:px-3.5 sm:text-sm ${
                    isActive
                      ? 'bg-[#C8963E] text-[#181D24] shadow-sm shadow-[#C8963E]/30'
                      : 'text-[#E6D5BC] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`mr-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold ${
                        isActive ? 'bg-[#181D24] text-[#E6B865]' : 'bg-[#C8963E] text-[#181D24]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Divider */}
          <span className="hidden h-6 w-px bg-white/15 md:block" />

          {/* Supabase Auth Buttons */}
          {!authLoading && (
            <div className="flex items-center gap-1.5">
              {authUser ? (
                <>
                  <span
                    title={authUser.email}
                    className="hidden max-w-[165px] items-center gap-1.5 truncate rounded-xl border border-[#C8963E]/35 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-[#E6B865] lg:inline-flex"
                  >
                    <User className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate" dir="ltr">
                      {authUser.email}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={onSignOut}
                    className="flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20 hover:text-white disabled:opacity-50 sm:text-sm"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>تسجيل الخروج</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-login')}
                    className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition sm:text-sm ${
                      activeView === 'auth-login' || activeView === 'auth-forgot'
                        ? 'border-[#C8963E] bg-[#C8963E] text-[#181D24]'
                        : 'border-[#E6D5BC]/30 bg-white/5 text-[#FAF6F0] hover:border-[#C8963E] hover:bg-white/10'
                    }`}
                  >
                    <LogIn className="h-4 w-4 shrink-0" />
                    <span>تسجيل الدخول</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('auth-signup')}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
                      activeView === 'auth-signup'
                        ? 'bg-[#C8963E] text-[#181D24] shadow-sm shadow-[#C8963E]/30'
                        : 'border border-[#C8963E]/50 bg-[#C8963E]/15 text-[#E6B865] hover:bg-[#C8963E] hover:text-[#181D24]'
                    }`}
                  >
                    <UserPlus className="h-4 w-4 shrink-0" />
                    <span>إنشاء حساب</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
