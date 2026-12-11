import React from 'react';
import { Search, SlidersHorizontal, RotateCcw, MapPin, Users, Banknote, Building2 } from 'lucide-react';
import { REGION_OPTIONS, CATEGORY_OPTIONS, PLACE_TYPE_FILTERS } from '../data/camps';
import { formatSAR } from '../utils/storage';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  totalCount,
  allRegions,
}) {
  const regions = allRegions?.length ? allRegions : REGION_OPTIONS;
  const hasActiveFilters =
    filters.search ||
    (filters.placeType && filters.placeType !== 'الكل') ||
    filters.region !== 'الكل' ||
    filters.category !== 'الكل' ||
    filters.maxPrice < 3000;

  return (
    <div className="rounded-2xl border border-[#E6D5BC] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EADC] text-[#A97828]">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#181D24] sm:text-lg">
              ابحث وفلتر الأماكن
            </h2>
            <p className="text-xs text-[#64707D]">
              عرض <span className="font-bold text-[#A97828]">{totalCount}</span> مكان متاح للحجز
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0] px-3 py-1.5 text-xs font-bold text-[#252C35] transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>إعادة ضبط الفلاتر</span>
          </button>
        )}
      </div>

      {/* Place Type Filter Tabs: الكل، الشاليهات، الاستراحات، المخيمات */}
      <div className="mb-4">
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#4A5562]">
          <Building2 className="h-3.5 w-3.5 text-[#A97828]" />
          <span>التصفية حسب النوع</span>
        </label>
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-1.5 sm:grid-cols-4">
          {PLACE_TYPE_FILTERS.map((item) => {
            const currentType = filters.placeType || 'الكل';
            const active = currentType === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onChange({ ...filters, placeType: item.value })}
                className={`rounded-lg py-2 text-xs font-extrabold transition ${
                  active
                    ? 'bg-[#181D24] text-[#E6B865] shadow-sm'
                    : 'text-[#4A5562] hover:bg-[#F3EADC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
            بحث بالاسم أو المواصفات
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C96A2]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="مثال: الثمامة، بيت شعر، العلا..."
              className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 py-2.5 pl-3 pr-9 text-sm text-[#181D24] placeholder:text-[#8C96A2] focus:border-[#C8963E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Region */}
        <div>
          <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#4A5562]">
            <MapPin className="h-3.5 w-3.5 text-[#A97828]" />
            <span>المدينة / المنطقة</span>
          </label>
          <select
            value={filters.region}
            onChange={(e) => onChange({ ...filters, region: e.target.value })}
            className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3 py-2.5 text-sm font-semibold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
          >
            <option value="الكل">جميع المناطق</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Camp Category / Size (عوائل / عزاب) */}
        <div>
          <label className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#4A5562]">
            <Users className="h-3.5 w-3.5 text-[#A97828]" />
            <span>فئة المخيم</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-1">
            {['الكل', ...CATEGORY_OPTIONS].map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onChange({ ...filters, category: cat })}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#181D24] text-[#E6B865] shadow-sm'
                      : 'text-[#4A5562] hover:bg-[#F3EADC]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#4A5562]">
            <span className="flex items-center gap-1">
              <Banknote className="h-3.5 w-3.5 text-[#A97828]" />
              <span>السعر الأقصى لليلة</span>
            </span>
            <span className="font-extrabold text-[#A97828]">
              {filters.maxPrice >= 3000 ? 'الكل' : `حتى ${formatSAR(filters.maxPrice)}`}
            </span>
          </div>
          <div className="rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3 py-2.5">
            <input
              type="range"
              min="500"
              max="3000"
              step="100"
              value={filters.maxPrice}
              onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
              className="h-2 w-full cursor-pointer accent-[#C8963E]"
            />
            <div className="mt-1 flex justify-between text-[10px] font-semibold text-[#75808D]">
              <span>500 ر.س</span>
              <span>1,500 ر.س</span>
              <span>3,000+ ر.س</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
