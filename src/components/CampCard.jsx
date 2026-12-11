import React from 'react';
import { MapPin, Users, Star, ArrowLeft, Navigation, Sparkles } from 'lucide-react';
import AmenityBadge from './AmenityBadge';
import { formatCampPriceDisplay, formatSAR } from '../utils/storage';
import { getSafeCampImage, getSafeGoogleMapsUrl } from '../utils/security';

export default function CampCard({ camp, onSelect }) {
  const safeMapUrl = getSafeGoogleMapsUrl(camp.googleMapsUrl, camp.region);
  const safeImage = getSafeCampImage(camp.image, camp.placeType);
  const priceDisplay = formatCampPriceDisplay(camp);
  const extras = Array.isArray(camp.extraServices) ? camp.extraServices : [];

  return (
    <article
      onClick={() => onSelect(camp)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E6D5BC] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C8963E] hover:shadow-xl hover:shadow-[#C8963E]/10"
    >
      {/* Image */}
      <div className="relative h-56 w-full overflow-hidden bg-[#252C35]">
        <img
          src={safeImage}
          alt={camp.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#181D24]/75 via-transparent to-transparent" />

        {/* Badges top */}
        <div className="absolute right-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[#181D24] px-3 py-1 text-xs font-extrabold text-[#E6B865] shadow-sm border border-[#C8963E]/50">
            {camp.placeType || 'مخيم'}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${
              camp.category === 'عوائل'
                ? 'bg-[#C8963E] text-[#181D24]'
                : 'border border-[#C8963E]/40 bg-[#181D24]/90 text-[#F0C97D]'
            }`}
          >
            {camp.category}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-[#181D24] shadow-sm backdrop-blur-sm">
            {priceDisplay.unitLabel}
          </span>
          {camp.isCustomHost && (
            <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              مضاف حديثاً
            </span>
          )}
        </div>

        {/* Rating top-left */}
        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#181D24]/85 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-[#E6B865] text-[#E6B865]" />
          <span>{camp.rating}</span>
          <span className="text-[11px] text-[#C7B8A1]">({camp.reviewsCount})</span>
        </div>

        {/* Location bottom-right (clickable Google Maps link) */}
        <a
          href={safeMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title="الانتقال للموقع عبر خرائط جوجل"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#181D24]/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-[#C8963E] hover:text-[#181D24]"
        >
          <MapPin className="h-3.5 w-3.5 text-[#E6B865]" />
          <span>{camp.region}</span>
        </a>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-extrabold text-[#181D24] transition-colors group-hover:text-[#A97828]">
            {camp.name}
          </h3>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#5C6672]">
          <span className="inline-flex items-center gap-1">
            <Users className="h-4 w-4 text-[#A97828]" />
            <span>السعة: حتى {camp.capacity} ضيف</span>
          </span>
          <a
            href={safeMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6D5BC] bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-bold text-[#A97828] transition hover:border-[#C8963E] hover:bg-[#F3EADC] hover:text-[#181D24]"
          >
            <Navigation className="h-3 w-3" />
            <span>الانتقال للموقع عبر خرائط جوجل</span>
          </a>
        </div>

        {/* Amenities */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {camp.amenities.slice(0, 4).map((amenity) => (
            <AmenityBadge key={amenity} label={amenity} compact />
          ))}
          {camp.amenities.length > 4 && (
            <span className="inline-flex items-center rounded-full border border-[#E6D5BC] bg-[#F3EADC] px-2.5 py-1 text-xs font-bold text-[#A97828]">
              +{camp.amenities.length - 4} مرافق
            </span>
          )}
        </div>

        {/* Host Extra Services Preview */}
        {extras.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#F3EADC] bg-[#FAF6F0]/70 px-3 py-2 text-[11px] font-bold text-[#4A5562]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A97828]" />
            <span className="text-[#181D24]">إضافات:</span>
            <span className="truncate">
              {extras
                .slice(0, 2)
                .map((s) => (s.price > 0 ? `${s.name} (${formatSAR(s.price)})` : s.name))
                .join(' • ')}
              {extras.length > 2 ? ` +${extras.length - 2}` : ''}
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-[#F3EADC] pt-4 mt-5">
          <div>
            {priceDisplay.isFlexible ? (
              <>
                <span className="text-sm font-black text-[#A97828]">
                  {priceDisplay.mainText}
                </span>
                <p className="mt-0.5 text-[10px] font-semibold text-[#64707D]">
                  نظام الحجز: {priceDisplay.unitLabel}
                </p>
              </>
            ) : (
              <>
                <span className="text-xl font-black text-[#181D24]">
                  {priceDisplay.mainText}
                </span>
                <span className="mr-1 text-xs font-bold text-[#A97828]">
                  / {priceDisplay.unitLabel}
                </span>
                <p className="text-[10px] font-semibold text-[#8C96A2]">
                  SAR شامل تجهيز المخيم
                </p>
              </>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#181D24] px-4 py-2.5 text-xs font-bold text-[#E6B865] transition group-hover:bg-[#C8963E] group-hover:text-[#181D24]">
            <span>التفاصيل والحجز</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
