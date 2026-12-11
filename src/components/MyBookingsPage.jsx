import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  MapPin,
  Users,
  Receipt,
  Trash2,
  Compass,
  CreditCard,
  Loader2,
} from 'lucide-react';
import {
  cancelBookingInSupabase,
  fetchBookingsFromSupabase,
  formatSAR,
} from '../utils/storage';
import { getSafeCampImage } from '../utils/security';

export default function MyBookingsPage({
  bookings,
  onSyncBookings,
  onCancelBooking,
  onExplore,
}) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    setIsSyncing(true);
    fetchBookingsFromSupabase()
      .then((remoteBookings) => {
        if (!active) return;
        onSyncBookings?.(remoteBookings);
      })
      .finally(() => {
        if (active) setIsSyncing(false);
      });
    return () => {
      active = false;
    };
  }, [onSyncBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    await cancelBookingInSupabase(bookingId);
    onCancelBooking(bookingId);
    setCancellingId(null);
  };
  return (
    <div className="animate-fade-in mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#181D24] text-[#E6B865]">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#181D24]">حجوزاتي</h1>
              {isSyncing && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F3EADC] px-2.5 py-0.5 text-[11px] font-bold text-[#A97828]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>مزامنة</span>
                </span>
              )}
            </div>
            <p className="text-sm text-[#64707D]">
              إدارة حجوزات المخيمات البرية المحفوظة وإيصالات الدفع
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExplore}
          className="inline-flex items-center gap-2 rounded-xl bg-[#C8963E] px-4 py-2.5 text-xs font-extrabold text-[#181D24] shadow-sm transition hover:brightness-105"
        >
          <Compass className="h-4 w-4" />
          <span>استكشاف المزيد من المخيمات</span>
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E6D5BC] bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3EADC] text-[#A97828]">
            <Receipt className="h-8 w-8" />
          </div>
          <h2 className="text-lg font-extrabold text-[#181D24]">لا توجد حجوزات حتى الآن</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#64707D]">
            تصفح مخيماتنا في الثمامة، العلا، القصيم، وحائل واختر المخيم المناسب لكشتتك القادمة.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-6 rounded-xl bg-[#181D24] px-6 py-3 text-sm font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
          >
            تصفح المخيمات المتاحة
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'ملغي';
            return (
              <div
                key={booking.id}
                className={`overflow-hidden rounded-3xl border bg-white p-5 shadow-sm transition ${
                  isCancelled ? 'border-gray-200 opacity-75' : 'border-[#E6D5BC]'
                }`}
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <img
                      src={getSafeCampImage(booking.campImage, booking.placeType)}
                      alt={booking.campName}
                      className="h-24 w-28 shrink-0 rounded-2xl object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#181D24] px-2.5 py-0.5 text-[11px] font-extrabold text-[#E6B865]">
                          {booking.placeType || 'مخيم'}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {booking.status}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#64707D]" dir="ltr">
                          #{booking.id}
                        </span>
                      </div>

                      <h3 className="mt-1 text-lg font-extrabold text-[#181D24]">
                        {booking.campName}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#5C6672]">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#A97828]" />
                          <span>{booking.region}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#A97828]" />
                          <span>{booking.guests} ضيوف</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <CreditCard className="h-3.5 w-3.5 text-[#A97828]" />
                          <span>{booking.paymentMethod}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row items-center justify-between gap-4 border-t border-[#F3EADC] pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="text-right sm:text-left">
                      <p className="text-xs font-semibold text-[#64707D]">
                        من <span dir="ltr">{booking.checkIn}</span> إلى{' '}
                        <span dir="ltr">{booking.checkOut}</span> ({booking.nights} ليالٍ •{' '}
                        {booking.pricing?.unitLabel || 'يومي'})
                      </p>
                      <p className="mt-1 text-xl font-black text-[#A97828]">
                        {booking.pricing?.isFlexiblePrice
                          ? 'حسب الاتفاق'
                          : formatSAR(booking.pricing?.total)}
                      </p>
                    </div>

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={() => handleCancel(booking.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        {cancellingId === booking.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>إلغاء الحجز</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
