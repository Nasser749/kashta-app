import React, { useState } from 'react';
import {
  PlusCircle,
  Tent,
  CheckCircle2,
  MapPin,
  Users,
  Trash2,
  Banknote,
  CalendarCheck,
  AlertCircle,
} from 'lucide-react';
import {
  AMENITY_OPTIONS,
  CATEGORY_OPTIONS,
  IMAGE_PRESETS,
  REGION_OPTIONS,
} from '../data/camps';
import { AmenityIcon } from './AmenityBadge';
import { formatSAR } from '../utils/storage';
import {
  getSafeCampImage,
  sanitizePlainText,
  validateGoogleMapsInput,
} from '../utils/security';

export default function HostDashboard({
  customCamps,
  bookings,
  onAddCamp,
  onDeleteCustomCamp,
  onSelectCamp,
}) {
  const [name, setName] = useState('');
  const [region, setRegion] = useState(REGION_OPTIONS[0]);
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [pricePerNight, setPricePerNight] = useState('1200');
  const [capacity, setCapacity] = useState('25');
  const [hostName, setHostName] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState([
    'بيت شعر',
    'جلسة نار',
    'إنارة',
    'دورات مياه',
  ]);
  const [selectedImage, setSelectedImage] = useState(IMAGE_PRESETS[0].url);
  const [successMsg, setSuccessMsg] = useState('');
  const [mapError, setMapError] = useState('');

  // Strictly isolate Host metrics to camps published by this Host (never mix Renter bookings on platform camps)
  const hostCampIds = new Set(customCamps.map((c) => c.id));
  const activeBookings = bookings.filter(
    (b) => hostCampIds.has(b.campId) && b.status !== 'ملغي'
  );
  const totalRevenue = activeBookings.reduce((sum, b) => sum + (b.pricing?.total || 0), 0);

  const toggleAmenity = (label) => {
    setSelectedAmenities((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMapError('');

    const mapCheck = validateGoogleMapsInput(googleMapsUrl);
    if (!mapCheck.valid) {
      setMapError(mapCheck.error);
      return;
    }

    const cleanName = sanitizePlainText(name, 100);
    const cleanHost = sanitizePlainText(hostName, 80);
    const cleanDesc = sanitizePlainText(description, 800);

    const newCamp = {
      id: `custom-camp-${Date.now()}`,
      name: cleanName || 'مخيم بري',
      region: REGION_OPTIONS.includes(region) ? region : REGION_OPTIONS[0],
      category: CATEGORY_OPTIONS.includes(category) ? category : CATEGORY_OPTIONS[0],
      pricePerNight: Math.min(50000, Math.max(200, Number(pricePerNight) || 1000)),
      capacity: Math.min(200, Math.max(2, Math.floor(Number(capacity) || 20))),
      rating: 5.0,
      reviewsCount: 1,
      image: getSafeCampImage(selectedImage),
      hostName: cleanHost || 'مؤجر معتمد',
      coordinates: mapCheck.coordinates || '25.2410° N, 46.6520° E',
      googleMapsUrl: mapCheck.url,
      distanceFromCity: 'وصول ميسر من الطريق الرئيسي',
      roadAccess: 'طريق ممهد مناسب لجميع السيارات',
      amenities: selectedAmenities.length ? selectedAmenities : ['بيت شعر', 'جلسة نار'],
      bookedDates: [],
      description:
        cleanDesc ||
        'مخيم بري مجهز بالكامل بأحدث وسائل الراحة والضيافة العربية الأصيلة.',
      isCustomHost: true,
    };

    onAddCamp(newCamp);
    setSuccessMsg(`تمت إضافة "${newCamp.name}" بنجاح إلى قائمة المخيمات!`);
    setName('');
    setHostName('');
    setGoogleMapsUrl('');
    setDescription('');
    setTimeout(() => setSuccessMsg(''), 4500);
  };

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#181D24] text-[#E6B865]">
            <Tent className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#181D24]">لوحة المؤجر</h1>
            <p className="text-sm text-[#64707D]">
              أضف مخيمك البري واستقبل الحجوزات الفورية عبر منصة كشتة
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E6D5BC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64707D]">المخيمات المضافة بواسطتك</span>
            <Tent className="h-5 w-5 text-[#A97828]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#181D24]">{customCamps.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E6D5BC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64707D]">حجوزات مخيماتك النشطة</span>
            <CalendarCheck className="h-5 w-5 text-[#A97828]" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#181D24]">{activeBookings.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E6D5BC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64707D]">إيرادات مخيماتك</span>
            <Banknote className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#A97828]">{formatSAR(totalRevenue)}</p>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-extrabold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Add New Camp Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm lg:col-span-7"
        >
          <div className="flex items-center gap-2 border-b border-[#F3EADC] pb-4">
            <PlusCircle className="h-5 w-5 text-[#A97828]" />
            <h2 className="text-lg font-extrabold text-[#181D24]">إضافة مخيم جديد</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">اسم المخيم *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: مخيم السحاب الملكي"
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                المدينة / المنطقة *
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm font-semibold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
              >
                {REGION_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">فئة المخيم *</label>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-1">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg py-2 text-xs font-bold transition ${
                      category === cat
                        ? 'bg-[#181D24] text-[#E6B865]'
                        : 'text-[#4A5562] hover:bg-[#F3EADC]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                السعر لليلة (ر.س) *
              </label>
              <input
                type="number"
                required
                min="200"
                max="15000"
                value={pricePerNight}
                onChange={(e) => setPricePerNight(e.target.value)}
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm font-bold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                السعة القصوى للضيوف *
              </label>
              <input
                type="number"
                required
                min="2"
                max="200"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm font-bold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                اسم المؤجر / المالك *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="مثال: أبو تركي الحربي"
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                رابط موقع المخيم على خرائط جوجل *
              </label>
              <input
                type="text"
                required
                maxLength={500}
                dir="ltr"
                value={googleMapsUrl}
                onChange={(e) => {
                  setGoogleMapsUrl(e.target.value);
                  if (mapError) setMapError('');
                }}
                placeholder="https://maps.app.goo.gl/... أو 25.2145, 46.6782"
                className={`w-full rounded-xl border bg-[#FAF6F0]/60 px-3.5 py-2.5 text-left text-sm text-[#181D24] focus:bg-white focus:outline-none ${
                  mapError
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-[#E6D5BC] focus:border-[#C8963E]'
                }`}
              />
              {mapError ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{mapError}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#64707D]">
                  يُقبل فقط رابط آمن (https://) من خرائط جوجل (google.com/maps أو maps.app.goo.gl) أو إحداثيات صحيحة.
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-[#4A5562]">المرافق المتوفرة</label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((item) => {
                  const checked = selectedAmenities.includes(item.label);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAmenity(item.label)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                        checked
                          ? 'border-[#C8963E] bg-[#181D24] text-[#E6B865]'
                          : 'border-[#E6D5BC] bg-[#FAF6F0] text-[#4A5562] hover:bg-[#F3EADC]'
                      }`}
                    >
                      <AmenityIcon label={item.label} className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-[#4A5562]">
                اختر صورة العرض للمخيم
              </label>
              <div className="grid grid-cols-5 gap-2">
                {IMAGE_PRESETS.map((preset) => {
                  const active = selectedImage === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setSelectedImage(preset.url)}
                      title={preset.label}
                      className={`overflow-hidden rounded-xl border-2 transition ${
                        active ? 'border-[#C8963E] ring-2 ring-[#C8963E]/30' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-14 w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                وصف المخيم ومميزاته *
              </label>
              <textarea
                rows="3"
                required
                maxLength={800}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="اكتب وصفاً تفصيلياً يوضح أجواء المخيم، التجهيزات، والخدمات..."
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3.5 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105"
          >
            نشر المخيم في المنصة
          </button>
        </form>

        {/* Custom Host Camps List */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-extrabold text-[#181D24]">
              مخيماتك المنشورة ({customCamps.length})
            </h2>

            {customCamps.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E6D5BC] bg-[#FAF6F0]/70 p-8 text-center text-xs font-semibold text-[#64707D]">
                لم تقم بإضافة أي مخيمات بعد. استخدم النموذج لإضافة أول مخيم لك ليظهر فوراً للزوار.
              </div>
            ) : (
              <div className="space-y-3">
                {customCamps.map((camp) => (
                  <div
                    key={camp.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-3"
                  >
                    <div
                      onClick={() => onSelectCamp(camp)}
                      className="flex cursor-pointer items-center gap-3"
                    >
                      <img
                        src={getSafeCampImage(camp.image)}
                        alt={camp.name}
                        className="h-16 w-20 rounded-xl object-cover"
                      />
                      <div>
                        <h3 className="text-sm font-extrabold text-[#181D24] hover:text-[#A97828]">
                          {camp.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#64707D]">
                          <MapPin className="h-3 w-3 text-[#A97828]" />
                          <span>{camp.region}</span>
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs font-extrabold text-[#A97828]">
                          <span>{formatSAR(camp.pricePerNight)}</span>
                          <span className="text-[#8C96A2]">•</span>
                          <span className="inline-flex items-center gap-0.5 text-[#4A5562]">
                            <Users className="h-3 w-3" /> {camp.capacity}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteCustomCamp(camp.id)}
                      title="حذف المخيم"
                      className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
