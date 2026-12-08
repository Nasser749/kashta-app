import React from 'react';
import { Tent, CalendarCheck, PlusCircle, Compass } from 'lucide-react';

export default function Navbar({
  activeView,
  onNavigate,
  bookingsCount,
}) {
  const navItems = [
    { id: 'listings', label: 'استكشاف المخيمات', icon: Compass },
    { id: 'bookings', label: 'حجوزاتي', icon: CalendarCheck, badge: bookingsCount },
    { id: 'host', label: 'لوحة المؤجر', icon: PlusCircle },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6D5BC]/80 bg-[#181D24]/95 text-[#FAF6F0] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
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
              <span className="text-xl font-extrabold tracking-tight text-white">كشتة</span>
              <span className="rounded-md bg-[#C8963E]/20 px-1.5 py-0.5 text-[11px] font-bold text-[#E6B865]">
                السعودية
              </span>
            </div>
            <p className="hidden text-xs text-[#C7B8A1] sm:block">
              منصة حجز وتأجير المخيمات البرية
            </p>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="flex items-center gap-1.5 sm:gap-2.5">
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
                className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all sm:px-4 sm:text-sm ${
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
      </div>
    </header>
  );
}
