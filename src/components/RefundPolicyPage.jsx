import React from 'react';
import {
  ArrowRight,
  RotateCcw,
  Clock,
  AlertTriangle,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function RefundPolicyPage({ onBack, onContact }) {
  return (
    <div className="animate-fade-in mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#E6D5BC] bg-white px-4 py-2 text-sm font-bold text-[#181D24] shadow-sm transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </button>

      <div className="overflow-hidden rounded-3xl border border-[#E6D5BC] bg-white shadow-sm">
        {/* Header */}
        <div className="bg-[#181D24] px-6 py-8 text-white sm:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C8963E]/40 bg-[#C8963E]/15 px-3 py-1 text-xs font-bold text-[#E6B865]">
            <ShieldCheck className="h-4 w-4" />
            <span>متوافق مع أنظمة التجارة الإلكترونية في المملكة</span>
          </div>
          <h1 className="text-2xl font-black sm:text-3xl">سياسة الإلغاء والاسترجاع</h1>
          <p className="mt-2 text-sm text-[#C7B8A1]">
            توضح هذه السياسة ضوابط إلغاء حجوزات المخيمات البرية وآلية استرداد المدفوعات عبر منصة كشتة.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Highlight Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-extrabold">إلغاء مجاني 100%</span>
              </div>
              <p className="text-xs leading-relaxed text-emerald-900/80">
                قبل موعد تسجيل الوصول بـ <strong>48 ساعة</strong> على الأقل مع استرداد كامل المبلغ.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-amber-800">
                <Clock className="h-5 w-5" />
                <span className="text-sm font-extrabold">الإلغاء المتأخر</span>
              </div>
              <p className="text-xs leading-relaxed text-amber-900/80">
                خلال أقل من 48 ساعة من موعد الوصول يخضع لخصم <strong>25%</strong> من قيمة الحجز.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#A97828]">
                <CreditCard className="h-5 w-5" />
                <span className="text-sm font-extrabold">مدة الاسترجاع</span>
              </div>
              <p className="text-xs leading-relaxed text-[#4A5562]">
                يُعاد المبلغ تلقائياً إلى بطاقة <strong>مدى</strong> أو البطاقة الائتمانية خلال{' '}
                <strong>3 إلى 7 أيام عمل</strong>.
              </p>
            </div>
          </div>

          {/* Detailed Sections */}
          <div className="space-y-5 text-sm leading-relaxed text-[#4A5562]">
            <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
              <h2 className="mb-2 flex items-center gap-2 text-base font-extrabold text-[#181D24]">
                <RotateCcw className="h-4 w-4 text-[#A97828]" />
                <span>1. شروط حجز المخيمات البرية</span>
              </h2>
              <ul className="list-disc space-y-1.5 pr-5">
                <li>يُؤكد الحجز فور إتمام الدفع الإلكتروني عبر مدى أو Apple Pay أو Visa / Mastercard.</li>
                <li>يلتزم المستأجر بعدد الضيوف المحدد في الحجز وبأنظمة المخيم (عوائل أو عزاب).</li>
                <li>يبدأ وقت تسجيل الدخول غالباً الساعة 2:00 ظهراً، والمغادرة الساعة 11:00 صباحاً ما لم يُتفق على خلاف ذلك مع المؤجر.</li>
              </ul>
            </section>

            <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
              <h2 className="mb-2 flex items-center gap-2 text-base font-extrabold text-[#181D24]">
                <Clock className="h-4 w-4 text-[#A97828]" />
                <span>2. الإلغاء المجاني والإلغاء المتأخر</span>
              </h2>
              <ul className="list-disc space-y-1.5 pr-5">
                <li>
                  <strong>الإلغاء قبل 48 ساعة:</strong> يحق للعميل إلغاء الحجز مجاناً قبل موعد الوصول بـ 48 ساعة أو أكثر، ويتم استرجاع 100% من المبلغ المدفوع.
                </li>
                <li>
                  <strong>الإلغاء المتأخر (أقل من 48 ساعة وحتى 12 ساعة):</strong> يتم خصم نسبة <strong>25%</strong> من إجمالي قيمة الحجز كرسوم إلغاء متأخر واسترجاع 75% للعميل.
                </li>
                <li>
                  <strong>عدم الحضور أو الإلغاء قبل أقل من 12 ساعة:</strong> يتم خصم قيمة الليلة الأولى كاملة (أو 50% للحجوزات متعددة الليالي).
                </li>
              </ul>
            </section>

            <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
              <h2 className="mb-2 flex items-center gap-2 text-base font-extrabold text-[#181D24]">
                <CreditCard className="h-4 w-4 text-[#A97828]" />
                <span>3. آلية ومدة استرجاع المبالغ</span>
              </h2>
              <ul className="list-disc space-y-1.5 pr-5">
                <li>تتم معالجة طلبات الاسترجاع إلكترونياً فور تأكيد الإلغاء من صفحة «حجوزاتي» أو عبر فريق الدعم.</li>
                <li>
                  تُرد المبالغ إلى نفس وسيلة الدفع المستخدمة (بطاقة <strong>مدى</strong>، <strong>Apple Pay</strong>، <strong>Visa</strong>، أو <strong>Mastercard</strong>) خلال مدة تتراوح بين <strong>3 إلى 7 أيام عمل</strong> بنكية.
                </li>
              </ul>
            </section>

            <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
              <h2 className="mb-2 flex items-center gap-2 text-base font-extrabold text-[#181D24]">
                <AlertTriangle className="h-4 w-4 text-[#A97828]" />
                <span>4. الظروف الجوية والقوة القاهرة</span>
              </h2>
              <p>
                في حال صدور تنبيهات رسمية من المركز الوطني للأرصاد بوجود عواصف أو أمطار غزيرة تمنع الوصول إلى موقع المخيم، يحق للعميل تأجيل الحجز لموعد آخر متاح مجاناً أو استرداد كامل المبلغ.
              </p>
            </section>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EADC] pt-5">
            <p className="text-xs font-semibold text-[#64707D]">
              هل لديك استفسار حول حجز قائم؟ فريق خدمة العملاء جاهز لمساعدتك.
            </p>
            <button
              type="button"
              onClick={onContact}
              className="rounded-xl bg-[#181D24] px-5 py-2.5 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
            >
              تواصل معنا الآن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
