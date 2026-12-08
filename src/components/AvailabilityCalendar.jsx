import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, CalendarDays } from 'lucide-react';

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

const WEEKDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function toYMD(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function AvailabilityCalendar({
  occupiedDates,
  checkIn,
  checkOut,
  onSelectDate,
  todayStr = '2026-12-07',
}) {
  const [viewDate, setViewDate] = useState({ year: 2026, month: 11 }); // December 2026 (0-indexed: 11)

  const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewDate.year, viewDate.month, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate((prev) => {
      if (prev.year === 2026 && prev.month === 11) return prev;
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const handleNextMonth = () => {
    setViewDate((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  return (
    <div className="rounded-2xl border border-[#E6D5BC] bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-[#A97828]" />
          <h3 className="text-base font-extrabold text-[#181D24]">تقويم التوفر المباشر</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={viewDate.year === 2026 && viewDate.month === 11}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6D5BC] text-[#252C35] transition hover:bg-[#F3EADC] disabled:opacity-40"
            aria-label="الشهر السابق"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="min-w-[115px] text-center text-sm font-extrabold text-[#181D24]">
            {ARABIC_MONTHS[viewDate.month]} {viewDate.year}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6D5BC] text-[#252C35] transition hover:bg-[#F3EADC]"
            aria-label="الشهر التالي"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekdays Header */}
      <div className="mb-2 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-1 text-[11px] font-bold text-[#64707D]">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />;
          const dateStr = toYMD(viewDate.year, viewDate.month, day);
          const isPast = dateStr < todayStr;
          const isOccupied = occupiedDates.has(dateStr);
          const isCheckIn = dateStr === checkIn;
          const isCheckOut = dateStr === checkOut;
          const isInRange = Boolean(checkIn && checkOut && dateStr > checkIn && dateStr < checkOut);
          const isDisabled = isPast || (isOccupied && !isCheckOut);

          let cellClasses =
            'border border-transparent bg-[#FAF6F0] text-[#181D24] hover:border-[#C8963E] hover:bg-[#F3EADC]';
          if (isPast) {
            cellClasses = 'bg-gray-100 text-gray-400 cursor-not-allowed';
          } else if (isOccupied) {
            cellClasses = 'bg-rose-50 text-rose-400 line-through border-rose-200 cursor-not-allowed';
          } else if (isCheckIn || isCheckOut) {
            cellClasses = 'bg-[#181D24] text-[#E6B865] font-black shadow-sm border-[#C8963E]';
          } else if (isInRange) {
            cellClasses = 'bg-[#C8963E]/25 text-[#181D24] font-bold border-[#C8963E]/40';
          }

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectDate(dateStr)}
              title={isOccupied ? 'محجوز' : isPast ? 'تاريخ منتهي' : 'متاح للحجز'}
              className={`flex h-10 flex-col items-center justify-center rounded-xl text-xs font-bold transition ${cellClasses}`}
            >
              <span>{day}</span>
              {isCheckIn && <span className="text-[8px] leading-none text-[#E6B865]">وصول</span>}
              {isCheckOut && <span className="text-[8px] leading-none text-[#E6B865]">مغادرة</span>}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#F3EADC] pt-3 text-xs font-semibold text-[#5C6672]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[#E6D5BC] bg-[#FAF6F0]" />
          <span>متاح</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-rose-200 bg-rose-100" />
          <span>محجوز</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#181D24]" />
          <span>تاريخ الوصول / المغادرة</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#C8963E]/30" />
          <span>فترة إقامتك</span>
        </span>
      </div>
    </div>
  );
}
