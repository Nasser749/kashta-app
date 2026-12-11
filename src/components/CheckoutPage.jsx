import React, { useState } from 'react';
import {
  ArrowRight,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Users,
  MapPin,
  Printer,
  Copy,
  Check,
  Loader2,
  Smartphone,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  formatCampPriceDisplay,
  formatSAR,
  insertBookingToSupabase,
} from '../utils/storage';
import {
  getSafeCampImage,
  isValidSaudiPhone,
  sanitizePlainText,
} from '../utils/security';

const PAYMENT_METHODS = [
  {
    id: 'mada',
    label: 'مدى (Mada)',
    desc: 'الدفع الفوري عبر بطاقة الصراف السعودية',
    badge: 'mada',
  },
  {
    id: 'apple_pay',
    label: 'Apple Pay',
    desc: 'دفع سريع وآمن بلمسة واحدة',
    badge: 'Apple Pay',
  },
  {
    id: 'card',
    label: 'Visa / Mastercard',
    desc: 'البطاقات الائتمانية الدولية',
    badge: 'VISA • MC',
  },
];

function formatCardInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export default function CheckoutPage({
  draftBooking,
  onBack,
  onConfirmBooking,
  onGoToBookings,
  onGoHome,
}) {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mada');

  // Simulated in-memory card fields (never persisted to localStorage or booking objects)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [formError, setFormError] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const { camp, checkIn, checkOut, guests, selectedExtras = [], pricing } = draftBooking;
  const priceDisplay = formatCampPriceDisplay(camp);
  const isFlexibleOrder = Boolean(pricing.isFlexiblePrice);

  const handlePaySubmit = (e) => {
    e.preventDefault();
    if (isProcessing) return;
    setFormError('');

    if (!isValidSaudiPhone(phone)) {
      setFormError('يرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05 ويتكون من 10 أرقام.');
      return;
    }

    if (!isFlexibleOrder && paymentMethod !== 'apple_pay') {
      const rawDigits = cardNumber.replace(/\D/g, '');
      if (rawDigits.length < 16) {
        setFormError('يرجى إدخال رقم بطاقة مكون من 16 رقماً لإتمام محاكاة الدفع.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        setFormError('يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY صحيحة.');
        return;
      }
      if (cardCvv.length < 3) {
        setFormError('يرجى إدخال رمز الأمان (CVV) المكون من 3 أو 4 أرقام.');
        return;
      }
    }

    // Immediately wipe simulated card inputs from memory before persisting booking
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setCardHolder('');
    setIsProcessing(true);

    const refCode = `KSH-${Math.floor(100000 + Math.random() * 900000)}`;
    const methodLabel = isFlexibleOrder
      ? 'حسب الاتفاق مع المؤجر'
      : PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label || 'مدى (Mada)';

    const draftRecord = {
      id: refCode,
      campId: camp.id,
      placeType: camp.placeType || 'مخيم',
      campName: sanitizePlainText(camp.name, 100),
      campImage: getSafeCampImage(camp.image, camp.placeType),
      region: sanitizePlainText(camp.region, 80),
      category: camp.category,
      checkIn,
      checkOut,
      nights: pricing.nightsCount,
      guests,
      selectedExtras,
      pricing,
      guestName: sanitizePlainText(guestName, 100),
      phone: sanitizePlainText(phone, 20),
      email: sanitizePlainText(email, 120),
      notes: sanitizePlainText(notes, 400),
      paymentMethod: methodLabel,
      status: 'مؤكد',
      createdAt: new Date().toISOString(),
    };

    Promise.all([
      insertBookingToSupabase(draftRecord),
      new Promise((resolve) => setTimeout(resolve, 900)),
    ]).then(([{ booking: savedBooking }]) => {
      const finalBooking = savedBooking || draftRecord;
      onConfirmBooking(finalBooking);
      setConfirmedReceipt(finalBooking);
      setIsProcessing(false);
    });
  };

  const handleCopyRef = () => {
    if (!confirmedReceipt) return;
    navigator.clipboard?.writeText(confirmedReceipt.id).catch(() => {});
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  if (confirmedReceipt) {
    const receiptExtras = Array.isArray(confirmedReceipt.selectedExtras)
      ? confirmedReceipt.selectedExtras
      : [];
    return (
      <div className="animate-fade-in mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#E6D5BC] bg-white shadow-xl">
          {/* Receipt Header */}
          <div className="bg-[#181D24] px-6 py-8 text-center text-white">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-4 ring-emerald-500/10">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="text-2xl font-black text-white">تم تأكيد حجزك بنجاح!</h1>
            <p className="mt-1 text-sm text-[#C7B8A1]">
              شكراً لاختيارك منصة هنا — نتمنى لك إقامة برية سعيدة
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#C8963E]/40 bg-[#252C35] px-4 py-2">
              <span className="text-xs text-[#C7B8A1]">رقم الحجز المرجعي:</span>
              <span className="font-mono text-base font-black tracking-wider text-[#E6B865]" dir="ltr">
                {confirmedReceipt.id}
              </span>
              <button
                type="button"
                onClick={handleCopyRef}
                className="mr-1 text-[#C7B8A1] hover:text-white"
                title="نسخ رقم الحجز"
              >
                {copiedRef ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Receipt Body */}
          <div className="space-y-5 p-6">
            <div className="flex items-center gap-4 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4">
              <img
                src={getSafeCampImage(confirmedReceipt.campImage, confirmedReceipt.placeType)}
                alt={confirmedReceipt.campName}
                className="h-20 w-24 rounded-xl object-cover"
              />
              <div>
                <h2 className="text-base font-extrabold text-[#181D24]">
                  {confirmedReceipt.campName}
                </h2>
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#64707D]">
                  <MapPin className="h-3.5 w-3.5 text-[#A97828]" />
                  <span>{confirmedReceipt.region}</span>
                </p>
                <span className="mt-1.5 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                  {confirmedReceipt.pricing?.isFlexiblePrice
                    ? `مؤكد • ${confirmedReceipt.paymentMethod}`
                    : `مدفوع بالكامل • ${confirmedReceipt.paymentMethod}`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl border border-[#F3EADC] p-3">
                <span className="block text-xs text-[#64707D]">تاريخ الوصول</span>
                <span className="mt-0.5 block font-extrabold text-[#181D24]" dir="ltr">
                  {confirmedReceipt.checkIn}
                </span>
              </div>
              <div className="rounded-xl border border-[#F3EADC] p-3">
                <span className="block text-xs text-[#64707D]">تاريخ المغادرة</span>
                <span className="mt-0.5 block font-extrabold text-[#181D24]" dir="ltr">
                  {confirmedReceipt.checkOut}
                </span>
              </div>
              <div className="col-span-2 rounded-xl border border-[#F3EADC] p-3 sm:col-span-1">
                <span className="block text-xs text-[#64707D]">النظام والضيوف</span>
                <span className="mt-0.5 block font-extrabold text-[#181D24]">
                  {confirmedReceipt.pricing?.unitLabel || 'يومي'} ({confirmedReceipt.nights} ليالٍ) •{' '}
                  {confirmedReceipt.guests} ضيوف
                </span>
              </div>
            </div>

            {receiptExtras.length > 0 && (
              <div className="rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-4 text-xs">
                <p className="mb-2 flex items-center gap-1.5 font-extrabold text-[#181D24]">
                  <Sparkles className="h-3.5 w-3.5 text-[#A97828]" />
                  <span>الخدمات الإضافية المختارة:</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {receiptExtras.map((srv) => (
                    <span
                      key={srv.id}
                      className="rounded-lg border border-[#E6D5BC] bg-white px-2.5 py-1 font-bold text-[#181D24]"
                    >
                      {srv.name} ({srv.price > 0 ? formatSAR(srv.price) : 'حسب الاتفاق'})
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/70 p-4 text-sm">
              <div className="mb-2 flex justify-between text-[#4A5562]">
                <span>اسم المستأجر</span>
                <span className="font-bold text-[#181D24]">{confirmedReceipt.guestName}</span>
              </div>
              <div className="mb-2 flex justify-between text-[#4A5562]">
                <span>رقم الجوال</span>
                <span className="font-bold text-[#181D24]" dir="ltr">
                  {confirmedReceipt.phone}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E6D5BC] pt-2.5 text-base font-black text-[#181D24]">
                <span>الإجمالي</span>
                <span className="text-[#A97828]">
                  {confirmedReceipt.pricing?.isFlexiblePrice
                    ? 'حسب الاتفاق مع المؤجر'
                    : formatSAR(confirmedReceipt.pricing?.total)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onGoToBookings}
                className="flex-1 rounded-xl bg-[#181D24] px-5 py-3 text-sm font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
              >
                عرض في حجوزاتي
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6D5BC] bg-white px-4 py-3 text-sm font-bold text-[#181D24] transition hover:bg-[#F3EADC]"
              >
                <Printer className="h-4 w-4" />
                <span>طباعة الإيصال</span>
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0] py-2.5 text-xs font-bold text-[#4A5562] transition hover:bg-[#F3EADC]"
              >
                العودة لاستكشاف المخيمات
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#E6D5BC] bg-white px-4 py-2 text-sm font-bold text-[#181D24] shadow-sm transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة لتعديل الحجز</span>
      </button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form Column */}
        <form onSubmit={handlePaySubmit} className="space-y-6 lg:col-span-7">
          {/* Guest Info */}
          <div className="rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-extrabold text-[#181D24]">بيانات المستأجر</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="مثال: عبدالله بن محمد العتيبي"
                  className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  رقم الجوال *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={15}
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-right text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  البريد الإلكتروني *
                </label>
                <input
                  type="email"
                  required
                  maxLength={120}
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-right text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                  ملاحظات للمؤجر (اختياري)
                </label>
                <textarea
                  rows="2"
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: موعد الوصول المتوقع، طلب تجهيز سوني أو حطب إضافي..."
                  className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment / Confirmation Section */}
          <div className="rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#181D24]">
                {isFlexibleOrder ? 'تأكيد الحجز والتنسيق مع المؤجر' : 'وسيلة الدفع الإلكتروني'}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                <span>اتصال مشفر وآمن</span>
              </span>
            </div>

            {isFlexibleOrder ? (
              <div className="rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4 text-xs leading-relaxed font-semibold text-[#4A5562]">
                سعر هذا المخيم محدد كـ <strong className="text-[#181D24]">حسب الاتفاق / السعر المحدد</strong>{' '}
                بنظام (<strong className="text-[#A97828]">{pricing.unitLabel}</strong>). عند تأكيد الحجز سيتم
                حفظ موعدك وإصدار رقم الحجز المرجعي فوراً للتنسيق المباشر مع المؤجر على تفاصيل الباقة والدفع.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`flex flex-col items-start justify-between rounded-2xl border p-4 text-right transition ${
                          active
                            ? 'border-[#C8963E] bg-[#FAF6F0] ring-2 ring-[#C8963E]/30'
                            : 'border-[#E6D5BC] bg-white hover:bg-[#FAF6F0]/50'
                        }`}
                      >
                        <div className="mb-2 flex w-full items-center justify-between">
                          <span
                            className={`rounded-lg px-2 py-0.5 text-[11px] font-black tracking-wide ${
                              method.id === 'mada'
                                ? 'bg-sky-700 text-white'
                                : method.id === 'apple_pay'
                                ? 'bg-black text-white'
                                : 'bg-[#181D24] text-[#E6B865]'
                            }`}
                            dir="ltr"
                          >
                            {method.badge}
                          </span>
                          <span
                            className={`h-4 w-4 rounded-full border-2 ${
                              active ? 'border-[#C8963E] bg-[#C8963E]' : 'border-[#C7B8A1]'
                            }`}
                          />
                        </div>
                        <span className="text-sm font-extrabold text-[#181D24]">{method.label}</span>
                        <span className="mt-0.5 text-[11px] text-[#64707D]">{method.desc}</span>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'apple_pay' ? (
                  <div className="mt-5 rounded-2xl border border-[#252C35] bg-[#181D24] p-5 text-center text-white">
                    <Smartphone className="mx-auto mb-2 h-8 w-8 text-[#E6B865]" />
                    <p className="text-sm font-bold">الدفع السريع عبر Apple Pay</p>
                    <p className="mt-1 text-xs text-[#C7B8A1]">
                      سيتم تأكيد الدفع مباشرة بقيمة{' '}
                      <span className="font-extrabold text-[#E6B865]">{formatSAR(pricing.total)}</span>{' '}
                      عند النقر على زر إتمام الدفع أدناه.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 space-y-4 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0]/60 p-4">
                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#4A5562]">
                        <CreditCard className="h-3.5 w-3.5 text-[#A97828]" />
                        <span>رقم البطاقة</span>
                      </label>
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        autoComplete="off"
                        dir="ltr"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                        placeholder="4847 0000 0000 0000"
                        className="w-full rounded-xl border border-[#E6D5BC] bg-white px-3.5 py-2.5 text-left font-mono text-sm font-bold text-[#181D24] focus:border-[#C8963E] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                          تاريخ الانتهاء (MM/YY)
                        </label>
                        <input
                          type="text"
                          required
                          inputMode="numeric"
                          autoComplete="off"
                          dir="ltr"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                          placeholder="08/29"
                          className="w-full rounded-xl border border-[#E6D5BC] bg-white px-3.5 py-2.5 text-left font-mono text-sm font-bold text-[#181D24] focus:border-[#C8963E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                          رمز الأمان (CVV)
                        </label>
                        <input
                          type="password"
                          required
                          inputMode="numeric"
                          autoComplete="off"
                          maxLength={4}
                          dir="ltr"
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="123"
                          className="w-full rounded-xl border border-[#E6D5BC] bg-white px-3.5 py-2.5 text-left font-mono text-sm font-bold text-[#181D24] focus:border-[#C8963E] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">
                        الاسم على البطاقة
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        autoComplete="off"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="ABDULLAH ALOTAIBI"
                        className="w-full rounded-xl border border-[#E6D5BC] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#181D24] focus:border-[#C8963E] focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] font-medium text-[#64707D]">
                      محاكاة دفع آمنة: لا يتم حفظ أو تخزين أي بيانات بطاقة مصرفية في المتصفح.
                    </p>
                  </div>
                )}
              </>
            )}

            {formError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3.5 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105 disabled:opacity-70"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>جاري تأكيد وحفظ الحجز...</span>
                </>
              ) : isFlexibleOrder ? (
                <span>تأكيد الحجز الآن (حسب الاتفاق)</span>
              ) : (
                <span>تأكيد ودفع {formatSAR(pricing.total)}</span>
              )}
            </button>
          </div>
        </form>

        {/* Booking Summary Sidebar */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-extrabold text-[#181D24]">ملخص الحجز</h3>

            <div className="flex gap-3.5 border-b border-[#F3EADC] pb-4">
              <img
                src={getSafeCampImage(camp.image, camp.placeType)}
                alt={camp.name}
                className="h-20 w-24 shrink-0 rounded-2xl object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-[#181D24] px-2.5 py-0.5 text-[11px] font-bold text-[#E6B865]">
                    {camp.placeType || 'مخيم'}
                  </span>
                  <span className="rounded-full bg-[#F3EADC] px-2.5 py-0.5 text-[11px] font-bold text-[#A97828]">
                    {camp.category}
                  </span>
                  <span className="rounded-full border border-[#E6D5BC] bg-[#FAF6F0] px-2.5 py-0.5 text-[11px] font-bold text-[#181D24]">
                    {priceDisplay.unitLabel}
                  </span>
                </div>
                <h4 className="mt-1 text-base font-extrabold text-[#181D24]">{camp.name}</h4>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#64707D]">
                  <MapPin className="h-3.5 w-3.5 text-[#A97828]" />
                  <span>{camp.region}</span>
                </p>
              </div>
            </div>

            <div className="my-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-[#4A5562]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#A97828]" />
                  <span>تاريخ الوصول</span>
                </span>
                <span className="font-bold text-[#181D24]" dir="ltr">
                  {checkIn}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#4A5562]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#A97828]" />
                  <span>تاريخ المغادرة</span>
                </span>
                <span className="font-bold text-[#181D24]" dir="ltr">
                  {checkOut}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#4A5562]">
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#A97828]" />
                  <span>عدد الضيوف</span>
                </span>
                <span className="font-bold text-[#181D24]">{guests} ضيف</span>
              </div>
            </div>

            {selectedExtras.length > 0 && (
              <div className="mb-4 rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/60 p-3 text-xs">
                <p className="mb-1.5 flex items-center gap-1 font-extrabold text-[#181D24]">
                  <Sparkles className="h-3.5 w-3.5 text-[#A97828]" />
                  <span>الخدمات الإضافية المختارة:</span>
                </p>
                <ul className="space-y-1 text-[#4A5562]">
                  {selectedExtras.map((srv) => (
                    <li key={srv.id} className="flex justify-between font-semibold">
                      <span>{srv.name}</span>
                      <span className="font-bold text-[#A97828]">
                        {srv.price > 0 ? formatSAR(srv.price) : 'حسب الاتفاق'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-2 rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4 text-sm">
              <div className="flex justify-between text-[#4A5562]">
                <span>
                  التسعير الأساسي ({pricing.unitLabel} • {pricing.nightsCount} ليالٍ)
                </span>
                <span className="font-bold text-[#181D24]">
                  {pricing.isBaseFlexible ? 'حسب الاتفاق' : formatSAR(pricing.subtotal)}
                </span>
              </div>

              {selectedExtras.length > 0 && (
                <div className="flex justify-between text-[#4A5562]">
                  <span>الخدمات الإضافية</span>
                  <span className="font-bold text-[#181D24]">
                    {pricing.extrasTotal > 0 ? formatSAR(pricing.extrasTotal) : 'حسب الاتفاق'}
                  </span>
                </div>
              )}

              {!isFlexibleOrder && (
                <>
                  {pricing.serviceFee > 0 && (
                    <div className="flex justify-between text-[#4A5562]">
                      <span>رسوم التجهيز والضيافة</span>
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
                <span>الإجمالي المستحق</span>
                <span className="text-[#A97828]">
                  {isFlexibleOrder ? 'حسب الاتفاق / السعر المحدد' : formatSAR(pricing.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
