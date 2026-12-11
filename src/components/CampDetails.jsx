import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  MapPin,
  Users,
  Star,
  UserCheck,
  Navigation,
  Copy,
  Check,
  Calendar,
  AlertCircle,
  ShieldCheck,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import AmenityBadge from './AmenityBadge';
import AvailabilityCalendar from './AvailabilityCalendar';
import {
  formatCampPriceDisplay,
  formatSAR,
  getCampOccupiedDates,
  getDatesBetween,
} from '../utils/storage';
import { getSafeCampImage, getSafeGoogleMapsUrl } from '../utils/security';

const TODAY_STR = '2026-12-07';

export default function CampDetails({ camp, bookings, onBack, onProceedCheckout }) {
  const safeMapUrl = getSafeGoogleMapsUrl(camp.googleMapsUrl, camp.region);
  const safeImage = getSafeCampImage(camp.image, camp.placeType);
  const priceDisplay = formatCampPriceDisplay(camp);
  const availableExtras = useMemo(
    () => (Array.isArray(camp.extraServices) ? camp.extraServices : []),
    [camp.extraServices]
  );

  const occupiedDates = useMemo(() => getCampOccupiedDates(camp, bookings), [camp, bookings]);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(Math.min(8, camp.capacity));
  const [selectedExtraIds, setSelectedExtraIds] = useState([]);
  const [copiedCoords, setCopiedCoords] = useState(false);

  const selectedNights = useMemo(() => getDatesBetween(checkIn, checkOut), [checkIn, checkOut]);

  const hasConflict = useMemo(
    () => selectedNights.some((d) => occupiedDates.has(d)),
    [selectedNights, occupiedDates]
  );

  const selectedExtras = useMemo(
    () => availableExtras.filter((srv) => selectedExtraIds.includes(srv.id)),
    [availableExtras, selectedExtraIds]
  );

  const toggleExtra = (id) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const pricing = useMemo(() => {
    const nightsCount = selectedNights.length;
    const basePrice = Number(camp.pricePerNight || 0);
    const pricingType = camp.pricingType || 'daily';
    const unitLabel = priceDisplay.unitLabel;

    let unitsCount = nightsCount;
    if (nightsCount > 0) {
      if (pricingType === 'weekly') {
        unitsCount = Math.max(1, Math.ceil(nightsCount / 7));
      } else if (pricingType === 'monthly') {
        unitsCount = Math.max(1, Math.ceil(nightsCount / 30));
      } else if (pricingType === 'custom') {
        unitsCount = 1;
      }
    }

    const subtotal = nightsCount > 0 && basePrice > 0 ? unitsCount * basePrice : 0;
    const extrasTotal =
      nightsCount > 0
        ? selectedExtras.reduce((sum, srv) => sum + (Number(srv.price) || 0), 0)
        : 0;

    const taxableAmount = subtotal + extrasTotal;
    const isFlexiblePrice = basePrice <= 0 && extrasTotal <= 0;
    const serviceFee = nightsCount > 0 && subtotal > 0 ? 120 : 0;
    const vat = nightsCount > 0 && taxableAmount > 0 ? Math.round((taxableAmount + serviceFee) * 0.15) : 0;
    const total = taxableAmount + serviceFee + vat;

    return {
      nightsCount,
      unitsCount,
      unitLabel,
      subtotal,
      extrasTotal,
      serviceFee,
      vat,
      total,
      isFlexiblePrice,
      isBaseFlexible: basePrice <= 0,
    };
  }, [selectedNights.length, camp.pricePerNight, camp.pricingType, priceDisplay.unitLabel, selectedExtras]);

  const handleCalendarClick = (dateStr) => {
    if (!checkIn || (checkIn && checkOut)) {
      if (!occupiedDates.has(dateStr)) {
        setCheckIn(dateStr);
        setCheckOut('');
      }
      return;
    }
    if (dateStr <= checkIn) {
      if (!occupiedDates.has(dateStr)) {
        setCheckIn(dateStr);
        setCheckOut('');
      }
      return;
    }
    setCheckOut(dateStr);
  };

  const handleCopyCoords = () => {
    navigator.clipboard?.writeText(camp.coordinates).catch(() => {});
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  const canBook =
    Boolean(checkIn && checkOut) &&
    pricing.nightsCount > 0 &&
    !hasConflict &&
    guests >= 1 &&
    guests <= camp.capacity;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canBook) return;
    onProceedCheckout({
      camp,
      checkIn,
      checkOut,
      guests,
      selectedExtras,
      pricing,
    });
  };

  return (
    <div className="animate-fade-in mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#E6D5BC] bg-white px-4 py-2 text-sm font-bold text-[#181D24] shadow-sm transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى قائمة المخيمات</span>
      </button>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Info Column */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* Hero Card */}
          <div className="overflow-hidden rounded-3xl border border-[#E6D5BC] bg-white shadow-sm">
            <div className="relative h-72 w-full sm:h-96">
              <img
                src={safeImage}
                alt={camp.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181D24]/85 via-[#181D24]/20 to-transparent" />
              <div className="absolute bottom-5 right-5 left-5 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#C8963E]/60 bg-[#181D24] px-3 py-1 text-xs font-extrabold text-[#E6B865]">
                      {camp.placeType || 'مخيم'}
                    </span>
                    <span className="rounded-full bg-[#C8963E] px-3 py-1 text-xs font-extrabold text-[#181D24]">
                      {camp.category}
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#FAF6F0] backdrop-blur-sm">
                      نظام التأجير: {priceDisplay.unitLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#181D24]/80 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                      <Star className="h-3.5 w-3.5 fill-[#E6B865] text-[#E6B865]" />
                      <span>{camp.rating}</span>
                      <span className="text-[#C7B8A1]">({camp.reviewsCount} تقييم)</span>
                    </span>
                  </div>
                  <h1 className="text-2xl font-black sm:text-3xl">{camp.name}</h1>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#E6D5BC]">
                    <MapPin className="h-4 w-4 text-[#E6B865]" />
                    <span>{camp.region}</span>
                  </p>
                </div>

                <div className="rounded-2xl border border-[#C8963E]/40 bg-[#181D24]/90 px-4 py-2.5 text-right backdrop-blur-sm">
                  <p className="text-[11px] font-semibold text-[#C7B8A1]">
                    التسعير ({priceDisplay.unitLabel})
                  </p>
                  <p className="text-lg font-black text-[#E6B865]">
                    {priceDisplay.isFlexible
                      ? priceDisplay.mainText
                      : `${priceDisplay.mainText} / ${priceDisplay.unitLabel}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Facts Bar */}
            <div className="grid grid-cols-2 divide-x divide-x-reverse divide-[#F3EADC] border-b border-[#F3EADC] bg-[#FAF6F0]/60 sm:grid-cols-3">
              <div className="flex items-center gap-3 p-4">
                <Users className="h-5 w-5 text-[#A97828]" />
                <div>
                  <p className="text-[11px] font-semibold text-[#64707D]">السعة القصوى</p>
                  <p className="text-sm font-extrabold text-[#181D24]">حتى {camp.capacity} ضيف</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4">
                <UserCheck className="h-5 w-5 text-[#A97828]" />
                <div>
                  <p className="text-[11px] font-semibold text-[#64707D]">المؤجر المعتمد</p>
                  <p className="text-sm font-extrabold text-[#181D24]">{camp.hostName}</p>
                </div>
              </div>
              <div className="col-span-2 flex items-center gap-3 border-t border-[#F3EADC] p-4 sm:col-span-1 sm:border-t-0">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-[11px] font-semibold text-[#64707D]">سياسة الحجز</p>
                  <p className="text-sm font-extrabold text-[#181D24]">تأكيد فوري ومضمون</p>
                </div>
              </div>
            </div>

            {/* Description & Amenities */}
            <div className="p-6">
              <h2 className="mb-3 text-lg font-extrabold text-[#181D24]">عن المخيم</h2>
              <p className="leading-relaxed text-[#4A5562]">{camp.description}</p>

              <div className="mt-6">
                <h3 className="mb-3 text-base font-extrabold text-[#181D24]">المرافق والتجهيزات</h3>
                <div className="flex flex-wrap gap-2.5">
                  {camp.amenities.map((item) => (
                    <AmenityBadge key={item} label={item} />
                  ))}
                </div>
              </div>

              {/* Extra Services Section */}
              {availableExtras.length > 0 && (
                <div className="mt-6 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#A97828]" />
                    <h3 className="text-sm font-extrabold text-[#181D24]">
                      الخدمات والباقات الإضافية المتاحة
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {availableExtras.map((srv) => (
                      <div
                        key={srv.id}
                        className="flex items-center justify-between rounded-xl border border-[#E6D5BC] bg-white px-3.5 py-2.5 text-xs font-bold"
                      >
                        <span className="text-[#181D24]">{srv.name}</span>
                        <span className="rounded-lg bg-[#F3EADC] px-2 py-0.5 text-[#A97828]">
                          {srv.price > 0 ? formatSAR(srv.price) : 'حسب الاتفاق'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Availability Calendar */}
          <AvailabilityCalendar
            occupiedDates={occupiedDates}
            checkIn={checkIn}
            checkOut={checkOut}
            onSelectDate={handleCalendarClick}
            todayStr={TODAY_STR}
          />

          {/* Location Map Placeholder */}
          <div className="overflow-hidden rounded-2xl border border-[#E6D5BC] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EADC] px-5 py-4">
              <div className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-[#A97828]" />
                <h3 className="text-base font-extrabold text-[#181D24]">الموقع والوصول للمخيم</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={safeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#181D24] px-3.5 py-1.5 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>الانتقال للموقع عبر خرائط جوجل</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyCoords}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0] px-3 py-1.5 text-xs font-bold text-[#181D24] transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
                >
                  {copiedCoords ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">تم نسخ الإحداثيات</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#A97828]" />
                      <span>نسخ الإحداثيات</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="relative h-60 w-full overflow-hidden bg-[#EFE3CF]">
              <svg
                className="h-full w-full opacity-55"
                viewBox="0 0 800 300"
                preserveAspectRatio="none"
              >
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#C8963E" strokeWidth="0.5" opacity="0.35" />
                  </pattern>
                </defs>
                <rect width="800" height="300" fill="url(#grid)" />
                <path
                  d="M0,210 Q160,150 320,190 T640,160 T800,200 L800,300 L0,300 Z"
                  fill="#DFC9A6"
                />
                <path
                  d="M0,250 Q220,210 420,245 T800,230 L800,300 L0,300 Z"
                  fill="#D4B88C"
                />
                <path
                  d="M 40 270 Q 220 200 395 145 T 740 80"
                  fill="none"
                  stroke="#252C35"
                  strokeWidth="4"
                  strokeDasharray="10 6"
                />
              </svg>

              <a
                href={safeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="اضغط لفتح الموقع في خرائط جوجل"
                className="group/pin absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#181D24] text-[#E6B865] shadow-xl transition-transform group-hover/pin:scale-110 group-hover/pin:bg-[#C8963E] group-hover/pin:text-[#181D24]">
                  <MapPin className="h-6 w-6" />
                </div>
                <div className="mt-1.5 rounded-xl border border-[#E6D5BC] bg-white/95 px-3 py-1 text-xs font-extrabold text-[#181D24] shadow-md backdrop-blur-sm transition group-hover/pin:border-[#C8963E]">
                  {camp.name} • افتح في Google Maps
                </div>
              </a>

              <div className="absolute bottom-3 right-3 rounded-xl bg-[#181D24]/85 px-3 py-1.5 text-xs font-bold text-[#E6B865] backdrop-blur-sm" dir="ltr">
                {camp.coordinates}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 bg-[#FAF6F0]/60 p-4 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-[#E6D5BC] bg-white p-3">
                <span className="block font-bold text-[#64707D]">المسافة التقريبية</span>
                <span className="mt-0.5 block text-sm font-extrabold text-[#181D24]">
                  {camp.distanceFromCity}
                </span>
              </div>
              <div className="rounded-xl border border-[#E6D5BC] bg-white p-3">
                <span className="block font-bold text-[#64707D]">طبيعة الطريق</span>
                <span className="mt-0.5 block text-sm font-extrabold text-[#181D24]">
                  {camp.roadAccess}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Booking Form Column */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-lg shadow-[#C8963E]/10">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F3EADC] pb-4">
              <div>
                {priceDisplay.isFlexible ? (
                  <>
                    <span className="text-lg font-black text-[#A97828]">
                      {priceDisplay.mainText}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-[#64707D]">
                      نظام الحجز: {priceDisplay.unitLabel}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl font-black text-[#181D24]">
                      {priceDisplay.mainText}
                    </span>
                    <span className="mr-1 text-sm font-bold text-[#A97828]">
                      / {priceDisplay.unitLabel}
                    </span>
                  </>
                )}
              </div>
              <span className="rounded-lg bg-[#F3EADC] px-2.5 py-1 text-xs font-bold text-[#A97828]">
                {camp.category} • حتى {camp.capacity} ضيف
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#4A5562]">
                    <Calendar className="h-3.5 w-3.5 text-[#A97828]" />
                    <span>تاريخ الوصول</span>
                  </label>
                  <input
                    type="date"
                    min={TODAY_STR}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/70 px-3 py-2.5 text-xs font-bold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#4A5562]">
                    <Calendar className="h-3.5 w-3.5 text-[#A97828]" />
                    <span>تاريخ المغادرة</span>
                  </label>
                  <input
                    type="date"
                    min={checkIn || TODAY_STR}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/70 px-3 py-2.5 text-xs font-bold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <p className="text-[11px] font-medium text-[#64707D]">
                يمكنك اختيار التواريخ مباشرة بالضغط على تقويم التوفر.
              </p>

              {/* Conflict Warning */}
              {hasConflict && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>بعض الأيام المختارة محجوزة مسبقاً. يرجى اختيار تواريخ متاحة من التقويم.</span>
                </div>
              )}

              {checkIn && checkOut && checkOut <= checkIn && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول بيوم واحد على الأقل.</span>
                </div>
              )}

              {/* Guests Stepper */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">عدد الضيوف</label>
                <div className="flex items-center justify-between rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/70 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6D5BC] bg-white text-[#181D24] transition hover:bg-[#F3EADC]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <div className="text-center">
                    <span className="text-base font-black text-[#181D24]">{guests}</span>
                    <span className="mr-1 text-xs font-semibold text-[#64707D]">ضيف</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(camp.capacity, g + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6D5BC] bg-white text-[#181D24] transition hover:bg-[#F3EADC]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Optional Selectable Extra Services */}
              {availableExtras.length > 0 && (
                <div>
                  <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#4A5562]">
                    <Sparkles className="h-3.5 w-3.5 text-[#A97828]" />
                    <span>إضافة خدمات اختيارية للحجز</span>
                  </label>
                  <div className="space-y-1.5 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-2.5">
                    {availableExtras.map((srv) => {
                      const checked = selectedExtraIds.includes(srv.id);
                      return (
                        <label
                          key={srv.id}
                          className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                            checked
                              ? 'border-[#C8963E] bg-white text-[#181D24]'
                              : 'border-transparent text-[#4A5562] hover:bg-white/60'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleExtra(srv.id)}
                              className="h-4 w-4 accent-[#C8963E]"
                            />
                            <span>{srv.name}</span>
                          </span>
                          <span className="text-[#A97828]">
                            {srv.price > 0 ? `+ ${formatSAR(srv.price)}` : 'حسب الاتفاق'}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price Calculation Breakdown */}
              {pricing.nightsCount > 0 ? (
                <div className="space-y-2.5 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4 text-sm">
                  <div className="flex justify-between text-[#4A5562]">
                    <span>
                      مدة الحجز ({pricing.nightsCount}{' '}
                      {pricing.nightsCount === 1 ? 'ليلة' : 'ليالٍ'} • {pricing.unitLabel})
                    </span>
                    <span className="font-bold text-[#181D24]">
                      {pricing.isBaseFlexible ? 'حسب الاتفاق' : formatSAR(pricing.subtotal)}
                    </span>
                  </div>

                  {selectedExtras.length > 0 && (
                    <div className="flex justify-between text-[#4A5562]">
                      <span>الخدمات الإضافية ({selectedExtras.length})</span>
                      <span className="font-bold text-[#181D24]">
                        {pricing.extrasTotal > 0 ? formatSAR(pricing.extrasTotal) : 'حسب الاتفاق'}
                      </span>
                    </div>
                  )}

                  {!pricing.isFlexiblePrice && (
                    <>
                      {pricing.serviceFee > 0 && (
                        <div className="flex justify-between text-[#4A5562]">
                          <span>رسوم التجهيز والنظافة</span>
                          <span className="font-bold text-[#181D24]">
                            {formatSAR(pricing.serviceFee)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#4A5562]">
                        <span>ضريبة القيمة المضافة (15%)</span>
                        <span className="font-bold text-[#181D24]">{formatSAR(pricing.vat)}</span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between border-t border-[#E6D5BC] pt-2.5 text-base font-black text-[#181D24]">
                    <span>الإجمالي</span>
                    <span className="text-[#A97828]">
                      {pricing.isFlexiblePrice
                        ? 'حسب الاتفاق / السعر المحدد'
                        : formatSAR(pricing.total)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#E6D5BC] bg-[#FAF6F0]/60 p-4 text-center text-xs font-semibold text-[#64707D]">
                  اختر تاريخ الوصول والمغادرة لعرض تفاصيل الحجز والتكلفة
                </div>
              )}

              <button
                type="submit"
                disabled={!canBook}
                className="w-full rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3.5 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                متابعة لتأكيد الحجز
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
