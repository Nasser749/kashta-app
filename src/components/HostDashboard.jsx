import React, { useEffect, useRef, useState } from 'react';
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
  Loader2,
  Sparkles,
  X,
  Pencil,
} from 'lucide-react';
import {
  AMENITY_OPTIONS,
  CATEGORY_OPTIONS,
  DEFAULT_IMAGE_BY_TYPE,
  EXTRA_SERVICE_PRESETS,
  IMAGE_PRESETS,
  PLACE_TYPE_OPTIONS,
  PRICING_TYPE_OPTIONS,
  REGION_OPTIONS,
} from '../data/camps';
import { AmenityIcon } from './AmenityBadge';
import {
  deleteCampFromSupabase,
  fetchBookingsFromSupabase,
  fetchCampsFromSupabase,
  formatCampPriceDisplay,
  formatSAR,
  insertCampToSupabase,
  updateCampInSupabase,
} from '../utils/storage';
import {
  getSafeCampImage,
  sanitizePlainText,
  validateGoogleMapsInput,
} from '../utils/security';

export default function HostDashboard({
  customCamps,
  bookings,
  onSyncCamps,
  onSyncBookings,
  onAddCamp,
  onUpdateCamp,
  onDeleteCustomCamp,
  onSelectCamp,
}) {
  const [editingCamp, setEditingCamp] = useState(null);
  const [placeType, setPlaceType] = useState('مخيم');
  const [name, setName] = useState('');
  const [region, setRegion] = useState(REGION_OPTIONS[0]);
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [pricingType, setPricingType] = useState('daily');
  const [customPackageLabel, setCustomPackageLabel] = useState('');
  const [priceInput, setPriceInput] = useState('');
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
  const [extraServices, setExtraServices] = useState([]);
  const [extraNameInput, setExtraNameInput] = useState('');
  const [extraPriceInput, setExtraPriceInput] = useState('');

  const [selectedImage, setSelectedImage] = useState(DEFAULT_IMAGE_BY_TYPE['مخيم']);
  const [successMsg, setSuccessMsg] = useState('');
  const [mapError, setMapError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const mapInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCampsFromSupabase(), fetchBookingsFromSupabase()]).then(
      ([remoteCamps, remoteBookings]) => {
        if (!active) return;
        onSyncCamps?.(remoteCamps);
        onSyncBookings?.(remoteBookings);
      }
    );
    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [onSyncCamps, onSyncBookings]);

  // Strictly isolate Host metrics to camps published by this Host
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

  const handleAddExtraService = (presetName) => {
    const rawTitle = typeof presetName === 'string' ? presetName : extraNameInput;
    const cleanTitle = sanitizePlainText(rawTitle, 80);
    if (!cleanTitle) return;

    if (extraServices.some((item) => item.name === cleanTitle)) {
      if (typeof presetName !== 'string') {
        setExtraNameInput('');
        setExtraPriceInput('');
      }
      return;
    }

    const parsedExtraPrice =
      typeof presetName === 'string' ? 0 : Math.max(0, Number(extraPriceInput) || 0);

    setExtraServices((prev) => [
      ...prev.slice(0, 14),
      {
        id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanTitle,
        price: parsedExtraPrice,
      },
    ]);

    if (typeof presetName !== 'string') {
      setExtraNameInput('');
      setExtraPriceInput('');
    }
  };

  const handleRemoveExtraService = (id) => {
    setExtraServices((prev) => prev.filter((item) => item.id !== id));
  };

  const resetFormFields = () => {
    setEditingCamp(null);
    setPlaceType('مخيم');
    setName('');
    setRegion(REGION_OPTIONS[0]);
    setCategory(CATEGORY_OPTIONS[0]);
    setPricingType('daily');
    setCustomPackageLabel('');
    setPriceInput('');
    setCapacity('25');
    setHostName('');
    setGoogleMapsUrl('');
    setDescription('');
    setSelectedAmenities(['بيت شعر', 'جلسة نار', 'إنارة', 'دورات مياه']);
    setExtraServices([]);
    setExtraNameInput('');
    setExtraPriceInput('');
    setSelectedImage(DEFAULT_IMAGE_BY_TYPE['مخيم']);
    setMapError('');
  };

  const handleStartEdit = (camp) => {
    setEditingCamp(camp);
    setPlaceType(PLACE_TYPE_OPTIONS.includes(camp.placeType) ? camp.placeType : 'مخيم');
    setName(camp.name || '');
    setRegion(REGION_OPTIONS.includes(camp.region) ? camp.region : REGION_OPTIONS[0]);
    setCategory(CATEGORY_OPTIONS.includes(camp.category) ? camp.category : CATEGORY_OPTIONS[0]);
    setPricingType(camp.pricingType || 'daily');
    setCustomPackageLabel(camp.customPackageLabel || '');
    setPriceInput(camp.pricePerNight > 0 ? String(camp.pricePerNight) : '');
    setCapacity(String(camp.capacity || 25));
    setHostName(camp.hostName || '');
    setGoogleMapsUrl(camp.googleMapsUrl || '');
    setDescription(camp.description || '');
    setSelectedAmenities(Array.isArray(camp.amenities) ? camp.amenities : []);
    setExtraServices(Array.isArray(camp.extraServices) ? camp.extraServices : []);
    setSelectedImage(getSafeCampImage(camp.image, camp.placeType));
    setMapError('');
    setSuccessMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setMapError('');
    setSuccessMsg('');

    // Strictly validate Google Maps URL or coordinates BEFORE saving anywhere
    const mapCheck = validateGoogleMapsInput(googleMapsUrl);
    if (!mapCheck.valid) {
      setMapError(mapCheck.error);
      mapInputRef.current?.focus();
      return;
    }

    const cleanName = sanitizePlainText(name, 100);
    const cleanHost = sanitizePlainText(hostName, 80);
    const cleanDesc = sanitizePlainText(description, 800);
    if (!cleanName || !cleanHost || !cleanDesc) {
      return;
    }

    const numericPrice = priceInput.trim() === '' ? 0 : Math.max(0, Number(priceInput) || 0);

    // Commit any pending typed extra service if user forgot to click "+ إضافة"
    let finalExtras = [...extraServices];
    const pendingExtraName = sanitizePlainText(extraNameInput, 80);
    if (pendingExtraName && !finalExtras.some((item) => item.name === pendingExtraName)) {
      finalExtras.push({
        id: `ext-${Date.now()}`,
        name: pendingExtraName,
        price: Math.max(0, Number(extraPriceInput) || 0),
      });
    }

    const draftCamp = {
      id: editingCamp ? editingCamp.id : `custom-camp-${Date.now()}`,
      dbId: editingCamp?.dbId || editingCamp?.id,
      placeType: PLACE_TYPE_OPTIONS.includes(placeType) ? placeType : 'مخيم',
      name: cleanName,
      region: REGION_OPTIONS.includes(region) ? region : REGION_OPTIONS[0],
      category: CATEGORY_OPTIONS.includes(category) ? category : CATEGORY_OPTIONS[0],
      pricingType,
      customPackageLabel:
        pricingType === 'custom' ? sanitizePlainText(customPackageLabel, 60) : '',
      pricePerNight: Math.min(100000, numericPrice),
      extraServices: finalExtras,
      capacity: Math.min(200, Math.max(2, Math.floor(Number(capacity) || 20))),
      rating: editingCamp?.rating || 5.0,
      reviewsCount: editingCamp?.reviewsCount || 1,
      image: getSafeCampImage(selectedImage, placeType),
      hostName: cleanHost,
      coordinates: mapCheck.coordinates || editingCamp?.coordinates || '25.2410° N, 46.6520° E',
      googleMapsUrl: mapCheck.url,
      distanceFromCity: editingCamp?.distanceFromCity || 'وصول ميسر من الطريق الرئيسي',
      roadAccess: editingCamp?.roadAccess || 'طريق ممهد مناسب لجميع السيارات',
      amenities: selectedAmenities.length ? selectedAmenities : ['بيت شعر', 'جلسة نار'],
      bookedDates: editingCamp?.bookedDates || [],
      description: cleanDesc,
      isCustomHost: true,
    };

    setIsSubmitting(true);
    try {
      const result = editingCamp
        ? await updateCampInSupabase(draftCamp)
        : await insertCampToSupabase(draftCamp);
      const { camp: savedCamp, validationError } = result;
      if (!savedCamp || validationError) {
        setMapError(validationError || 'تعذر حفظ المكان، يرجى التحقق من رابط الموقع.');
        setIsSubmitting(false);
        return;
      }

      if (editingCamp) {
        onUpdateCamp?.(savedCamp);
        setSuccessMsg(`تم تحديث بيانات المكان بنجاح (${savedCamp.name})`);
      } else {
        onAddCamp(savedCamp);
        setSuccessMsg(`تم نشر المكان بنجاح (${savedCamp.name})`);
      }
      resetFormFields();

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setSuccessMsg(''), 5500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCamp = async (campId) => {
    setDeletingId(campId);
    await deleteCampFromSupabase(campId);
    onDeleteCustomCamp(campId);
    setDeletingId(null);
  };

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Floating Green Confirmation Toast */}
      {successMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-50 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-emerald-900/20"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-white" />
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            className="mr-1 rounded-lg p-1 text-emerald-100 hover:bg-white/15 hover:text-white"
            aria-label="إغلاق الإشعار"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#181D24] text-[#E6B865]">
            <Tent className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#181D24]">لوحة المؤجر</h1>
            <p className="text-sm text-[#64707D]">
              أضف مخيمك البري وحدد نظام التسعير والخدمات الإضافية بمرونة كاملة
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
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-extrabold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Add New Camp Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#F3EADC] pb-4">
            <div className="flex items-center gap-2">
              {editingCamp ? (
                <Pencil className="h-5 w-5 text-[#A97828]" />
              ) : (
                <PlusCircle className="h-5 w-5 text-[#A97828]" />
              )}
              <h2 className="text-lg font-extrabold text-[#181D24]">
                {editingCamp ? 'تعديل بيانات المكان' : 'إضافة مكان جديد'}
              </h2>
            </div>
            {editingCamp && (
              <button
                type="button"
                onClick={resetFormFields}
                className="rounded-xl border border-[#E6D5BC] bg-[#FAF6F0] px-3 py-1.5 text-xs font-bold text-[#4A5562] transition hover:bg-[#F3EADC]"
              >
                إلغاء التعديل
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* نوع المكان */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">نوع المكان *</label>
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-1.5">
                {PLACE_TYPE_OPTIONS.map((typeOption) => (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => {
                      setPlaceType(typeOption);
                      const isPreset = IMAGE_PRESETS.some((p) => p.url === selectedImage);
                      if (isPreset) {
                        setSelectedImage(
                          DEFAULT_IMAGE_BY_TYPE[typeOption] || DEFAULT_IMAGE_BY_TYPE['مخيم']
                        );
                      }
                    }}
                    className={`rounded-lg py-2 text-xs font-extrabold transition ${
                      placeType === typeOption
                        ? 'bg-[#181D24] text-[#E6B865] shadow-sm'
                        : 'text-[#4A5562] hover:bg-[#F3EADC]'
                    }`}
                  >
                    {typeOption}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">اسم المكان *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: شاليه اللؤلؤة / استراحة النخيل / مخيم السحاب"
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

            {/* Rental Period / Pricing Type */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                نظام التأجير / مدة الحجز *
              </label>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-1.5 sm:grid-cols-4">
                {PRICING_TYPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPricingType(opt.id)}
                    className={`rounded-lg px-2 py-2 text-xs font-bold transition ${
                      pricingType === opt.id
                        ? 'bg-[#181D24] text-[#E6B865] shadow-sm'
                        : 'text-[#4A5562] hover:bg-[#F3EADC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {pricingType === 'custom' && (
                <div className="mt-2.5">
                  <input
                    type="text"
                    maxLength={60}
                    value={customPackageLabel}
                    onChange={(e) => setCustomPackageLabel(e.target.value)}
                    placeholder="مسمى الباقة المخصصة (مثال: باقة ويكند شاملة سوني وحطب)"
                    className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2 text-xs font-semibold text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                السعر بالريال (أو اتركه فارغاً ليكون حسب الاتفاق)
              </label>
              <input
                type="number"
                min="0"
                max="100000"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="حسب الاتفاق / السعر المحدد"
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm font-bold text-[#181D24] placeholder:font-normal placeholder:text-[#8C96A2] focus:border-[#C8963E] focus:bg-white focus:outline-none"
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

            {/* Extra Services / Add-ons */}
            <div className="sm:col-span-2 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/50 p-4">
              <div className="mb-2 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#A97828]" />
                <label className="text-xs font-extrabold text-[#181D24]">
                  خدمات إضافية وتسعيرها (اختياري)
                </label>
              </div>
              <p className="mb-3 text-[11px] text-[#64707D]">
                أضف تجهيزات اختيارية مثل بلايستيشن / سوني، حطب، أو ضيافة مع تحديد سعرها أو تركه حسب الاتفاق.
              </p>

              {/* Quick Preset Chips */}
              <div className="mb-3 flex flex-wrap gap-1.5">
                {EXTRA_SERVICE_PRESETS.map((preset) => {
                  const alreadyAdded = extraServices.some((item) => item.name === preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAddExtraService(preset)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                        alreadyAdded
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-75'
                          : 'border-[#E6D5BC] bg-white text-[#4A5562] hover:border-[#C8963E] hover:bg-[#F3EADC]'
                      }`}
                    >
                      {alreadyAdded ? `✓ ${preset}` : `+ ${preset}`}
                    </button>
                  );
                })}
              </div>

              {/* Custom Extra Input Row */}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  maxLength={80}
                  value={extraNameInput}
                  onChange={(e) => setExtraNameInput(e.target.value)}
                  placeholder="اسم الخدمة (مثال: بلايستيشن 5 + شاشة)"
                  className="flex-1 rounded-xl border border-[#E6D5BC] bg-white px-3 py-2 text-xs text-[#181D24] focus:border-[#C8963E] focus:outline-none"
                />
                <input
                  type="number"
                  min="0"
                  max="50000"
                  value={extraPriceInput}
                  onChange={(e) => setExtraPriceInput(e.target.value)}
                  placeholder="السعر ر.س (أو فارغ = حسب الاتفاق)"
                  className="w-full rounded-xl border border-[#E6D5BC] bg-white px-3 py-2 text-xs text-[#181D24] focus:border-[#C8963E] focus:outline-none sm:w-52"
                />
                <button
                  type="button"
                  onClick={() => handleAddExtraService()}
                  className="rounded-xl bg-[#181D24] px-4 py-2 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
                >
                  إضافة
                </button>
              </div>

              {extraServices.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {extraServices.map((srv) => (
                    <span
                      key={srv.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#C8963E]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#181D24] shadow-xs"
                    >
                      <span>{srv.name}</span>
                      <span className="rounded-md bg-[#F3EADC] px-1.5 py-0.5 text-[11px] font-extrabold text-[#A97828]">
                        {srv.price > 0 ? formatSAR(srv.price) : 'حسب الاتفاق'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveExtraService(srv.id)}
                        className="text-rose-500 hover:text-rose-700"
                        aria-label={`حذف ${srv.name}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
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
                ref={mapInputRef}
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
                aria-invalid={Boolean(mapError)}
                className={`w-full rounded-xl border bg-[#FAF6F0]/60 px-3.5 py-2.5 text-left text-sm text-[#181D24] focus:bg-white focus:outline-none ${
                  mapError
                    ? 'border-rose-400 ring-2 ring-rose-200 focus:border-rose-500'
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
                        active
                          ? 'border-[#C8963E] ring-2 ring-[#C8963E]/30'
                          : 'border-transparent opacity-75 hover:opacity-100'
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
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3.5 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{editingCamp ? 'جاري حفظ التعديلات...' : 'جاري حفظ ونشر المكان...'}</span>
              </>
            ) : (
              <span>{editingCamp ? 'حفظ التعديلات' : 'نشر المكان في المنصة'}</span>
            )}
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
                {customCamps.map((camp) => {
                  const priceDisplay = formatCampPriceDisplay(camp);
                  return (
                    <div
                      key={camp.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-3"
                    >
                      <div
                        onClick={() => onSelectCamp(camp)}
                        className="flex cursor-pointer items-center gap-3"
                      >
                        <img
                          src={getSafeCampImage(camp.image, camp.placeType)}
                          alt={camp.name}
                          className="h-16 w-20 rounded-xl object-cover"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-[#181D24] px-2 py-0.5 text-[10px] font-extrabold text-[#E6B865]">
                              {camp.placeType || 'مخيم'}
                            </span>
                            <h3 className="text-sm font-extrabold text-[#181D24] hover:text-[#A97828]">
                              {camp.name}
                            </h3>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#64707D]">
                            <MapPin className="h-3 w-3 text-[#A97828]" />
                            <span>{camp.region}</span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#A97828]">
                            <span>
                              {priceDisplay.isFlexible
                                ? `حسب الاتفاق • ${priceDisplay.unitLabel}`
                                : `${priceDisplay.shortText} / ${priceDisplay.unitLabel}`}
                            </span>
                            <span className="text-[#8C96A2]">•</span>
                            <span className="inline-flex items-center gap-0.5 text-[#4A5562]">
                              <Users className="h-3 w-3" /> {camp.capacity}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(camp)}
                          title="تعديل المكان"
                          className="rounded-lg p-2 text-[#A97828] transition hover:bg-[#F3EADC]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === camp.id}
                          onClick={() => handleDeleteCamp(camp.id)}
                          title="حذف المكان"
                          className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          {deletingId === camp.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
