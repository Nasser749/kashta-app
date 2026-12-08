import React, { useEffect, useMemo, useState } from 'react';
import { Tent, SearchX } from 'lucide-react';
import Navbar from './components/Navbar';
import InstallPwaBanner from './components/InstallPwaBanner';
import HeroSection from './components/HeroSection';
import FilterBar from './components/FilterBar';
import CampCard from './components/CampCard';
import CampDetails from './components/CampDetails';
import CheckoutPage from './components/CheckoutPage';
import MyBookingsPage from './components/MyBookingsPage';
import HostDashboard from './components/HostDashboard';
import RefundPolicyPage from './components/RefundPolicyPage';
import ContactPage from './components/ContactPage';
import TermsPage from './components/TermsPage';
import { INITIAL_CAMPS } from './data/camps';
import {
  fetchBookingsFromSupabase,
  fetchCampsFromSupabase,
  loadBookings,
  loadCustomCamps,
  saveBookings,
  saveCustomCamps,
} from './utils/storage';

const DEFAULT_FILTERS = {
  search: '',
  region: 'الكل',
  category: 'الكل',
  maxPrice: 3000,
};

export default function App() {
  const [activeView, setActiveView] = useState('listings'); // listings | details | checkout | bookings | host
  const [customCamps, setCustomCamps] = useState(() => loadCustomCamps());
  const [bookings, setBookings] = useState(() => loadBookings());
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedCampId, setSelectedCampId] = useState(null);
  const [draftBooking, setDraftBooking] = useState(null);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);

  // Sync custom camps and bookings from live Supabase database (with localStorage fallback)
  useEffect(() => {
    let active = true;
    Promise.all([fetchCampsFromSupabase(), fetchBookingsFromSupabase()]).then(
      ([remoteCamps, remoteBookings]) => {
        if (!active) return;
        setCustomCamps(remoteCamps);
        setBookings(remoteBookings);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const allCamps = useMemo(() => [...customCamps, ...INITIAL_CAMPS], [customCamps]);

  const allRegions = useMemo(() => {
    const set = new Set(allCamps.map((c) => c.region));
    return Array.from(set);
  }, [allCamps]);

  const filteredCamps = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return allCamps.filter((camp) => {
      if (filters.region !== 'الكل' && camp.region !== filters.region) return false;
      if (filters.category !== 'الكل' && camp.category !== filters.category) return false;
      if (filters.maxPrice < 3000 && camp.pricePerNight > filters.maxPrice) return false;
      if (query) {
        const haystack = `${camp.name} ${camp.region} ${camp.description} ${camp.amenities.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [allCamps, filters]);

  const selectedCamp = useMemo(
    () => allCamps.find((c) => c.id === selectedCampId) || null,
    [allCamps, selectedCampId]
  );

  const activeBookingsCount = useMemo(
    () => bookings.filter((b) => b.status !== 'ملغي').length,
    [bookings]
  );

  const navigateTo = (view) => {
    if (view !== 'checkout') {
      setDraftBooking(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCamp = (camp) => {
    setSelectedCampId(camp.id);
    navigateTo('details');
  };

  const handleProceedCheckout = (draft) => {
    setDraftBooking(draft);
    navigateTo('checkout');
  };

  const handleConfirmBooking = (newBooking) => {
    setBookings((prev) => {
      const updated = [newBooking, ...prev.filter((b) => b.id !== newBooking.id)];
      saveBookings(updated);
      return updated;
    });
  };

  const handleCancelBooking = (bookingId) => {
    setBookings((prev) => {
      const updated = prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'ملغي' } : b
      );
      saveBookings(updated);
      return updated;
    });
  };

  const handleAddCamp = (newCamp) => {
    setCustomCamps((prev) => {
      const updated = [newCamp, ...prev.filter((c) => c.id !== newCamp.id)];
      saveCustomCamps(updated);
      return updated;
    });
  };

  const handleDeleteCustomCamp = (campId) => {
    setCustomCamps((prev) => {
      const updated = prev.filter((c) => c.id !== campId);
      saveCustomCamps(updated);
      return updated;
    });
    if (selectedCampId === campId) {
      setSelectedCampId(null);
    }
    if (draftBooking?.camp?.id === campId) {
      setDraftBooking(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] text-[#181D24]">
      <InstallPwaBanner
        isGuideOpen={isInstallGuideOpen}
        onOpenGuide={() => setIsInstallGuideOpen(true)}
        onCloseGuide={() => setIsInstallGuideOpen(false)}
      />
      <Navbar
        activeView={activeView}
        onNavigate={navigateTo}
        bookingsCount={activeBookingsCount}
      />

      <main className="flex-1">
        {activeView === 'listings' && (
          <>
            <HeroSection
              onSelectRegion={(region) => setFilters((prev) => ({ ...prev, region }))}
              onOpenHost={() => navigateTo('host')}
            />

            <section
              id="camps-section"
              className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
            >
              <FilterBar
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
                totalCount={filteredCamps.length}
                allRegions={allRegions}
              />

              {filteredCamps.length === 0 ? (
                <div className="mt-8 rounded-3xl border border-dashed border-[#E6D5BC] bg-white p-12 text-center shadow-sm">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EADC] text-[#A97828]">
                    <SearchX className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#181D24]">
                    لا توجد مخيمات مطابقة لخيارات البحث
                  </h3>
                  <p className="mt-1 text-sm text-[#64707D]">
                    جرّب تغيير المنطقة أو رفع الحد الأقصى للسعر لعرض جميع الخيارات المتاحة.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="mt-5 rounded-xl bg-[#181D24] px-5 py-2.5 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
                  >
                    عرض جميع المخيمات
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredCamps.map((camp) => (
                    <CampCard
                      key={camp.id}
                      camp={camp}
                      onSelect={handleSelectCamp}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeView === 'details' && selectedCamp && (
          <CampDetails
            camp={selectedCamp}
            bookings={bookings}
            onBack={() => navigateTo('listings')}
            onProceedCheckout={handleProceedCheckout}
          />
        )}

        {activeView === 'checkout' && draftBooking && (
          <CheckoutPage
            draftBooking={draftBooking}
            onBack={() => navigateTo('details')}
            onConfirmBooking={handleConfirmBooking}
            onGoToBookings={() => navigateTo('bookings')}
            onGoHome={() => navigateTo('listings')}
          />
        )}

        {activeView === 'bookings' && (
          <MyBookingsPage
            bookings={bookings}
            onSyncBookings={setBookings}
            onCancelBooking={handleCancelBooking}
            onExplore={() => navigateTo('listings')}
          />
        )}

        {activeView === 'host' && (
          <HostDashboard
            customCamps={customCamps}
            bookings={bookings}
            onSyncCamps={setCustomCamps}
            onSyncBookings={setBookings}
            onAddCamp={handleAddCamp}
            onDeleteCustomCamp={handleDeleteCustomCamp}
            onSelectCamp={handleSelectCamp}
          />
        )}

        {activeView === 'refund' && (
          <RefundPolicyPage
            onBack={() => navigateTo('listings')}
            onContact={() => navigateTo('contact')}
          />
        )}

        {activeView === 'contact' && (
          <ContactPage onBack={() => navigateTo('listings')} />
        )}

        {activeView === 'terms' && (
          <TermsPage
            onBack={() => navigateTo('listings')}
            onOpenRefund={() => navigateTo('refund')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-14 border-t border-[#E6D5BC] bg-[#181D24] text-[#E6D5BC]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8963E] text-[#181D24]">
                  <Tent className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-white">منصة كشتة للمخيمات البرية</p>
                  <p className="text-xs text-[#C7B8A1]">المملكة العربية السعودية</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#C7B8A1]">
                وجهتك الأولى لتأجير وحجز المخيمات البرية في الثمامة، العلا، القصيم، وحائل بأسعار بالريال السعودي (SAR / ر.س).
              </p>
            </div>

            {/* Legal & Support Links */}
            <div>
              <h3 className="mb-3 text-sm font-extrabold text-white">روابط مهمة</h3>
              <ul className="space-y-2 text-xs font-semibold">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('refund')}
                    className="text-[#E6D5BC] transition hover:text-[#E6B865]"
                  >
                    سياسة الإلغاء والاسترجاع
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('terms')}
                    className="text-[#E6D5BC] transition hover:text-[#E6B865]"
                  >
                    الشروط والأحكام
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('contact')}
                    className="text-[#E6D5BC] transition hover:text-[#E6B865]"
                  >
                    تواصل معنا
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsInstallGuideOpen(true)}
                    className="font-bold text-[#E6B865] underline decoration-[#C8963E]/50 underline-offset-4 transition hover:text-white"
                  >
                    تثبيت التطبيق على جوالك
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact & Payment Methods */}
            <div>
              <h3 className="mb-3 text-sm font-extrabold text-white">التواصل ووسائل الدفع</h3>
              <div className="space-y-1.5 text-xs text-[#C7B8A1]">
                <p>
                  الجوال والواتساب:{' '}
                  <a
                    href="tel:0509659931"
                    className="font-mono font-bold text-white hover:text-[#E6B865]"
                    dir="ltr"
                  >
                    0509659931
                  </a>
                </p>
                <p>
                  البريد الإلكتروني:{' '}
                  <a
                    href="mailto:nasser.xu.1@gmail.com"
                    className="font-semibold text-white hover:text-[#E6B865]"
                    dir="ltr"
                  >
                    nasser.xu.1@gmail.com
                  </a>
                </p>
              </div>

              {/* Payment Badges */}
              <div className="mt-4 flex flex-wrap items-center gap-2" dir="ltr">
                <span className="rounded-lg bg-sky-700 px-2.5 py-1 text-[11px] font-black text-white">
                  mada
                </span>
                <span className="rounded-lg bg-black px-2.5 py-1 text-[11px] font-bold text-white border border-white/15">
                  Apple Pay
                </span>
                <span className="rounded-lg bg-[#252C35] px-2.5 py-1 text-[11px] font-black text-[#E6B865] border border-[#C8963E]/40">
                  VISA
                </span>
                <span className="rounded-lg bg-[#252C35] px-2.5 py-1 text-[11px] font-black text-[#E6B865] border border-[#C8963E]/40">
                  Mastercard
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-[#C7B8A1]">
            © {new Date().getFullYear()} منصة كشتة — جميع الحقوق محفوظة • المملكة العربية السعودية
          </div>
        </div>
      </footer>
    </div>
  );
}
