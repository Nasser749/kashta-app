import React from 'react';
import { ArrowRight, FileText, ShieldCheck } from 'lucide-react';

export default function TermsPage({ onBack, onOpenRefund }) {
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
        <div className="bg-[#181D24] px-6 py-8 text-white sm:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C8963E]/40 bg-[#C8963E]/15 px-3 py-1 text-xs font-bold text-[#E6B865]">
            <FileText className="h-4 w-4" />
            <span>الشروط والأحكام</span>
          </div>
          <h1 className="text-2xl font-black sm:text-3xl">الشروط والأحكام العامة</h1>
          <p className="mt-2 text-sm text-[#C7B8A1]">
            باستخدامك منصة كشتة لحجز وتأجير المخيمات البرية، فإنك توافق على الشروط التالية.
          </p>
        </div>

        <div className="space-y-5 p-6 text-sm leading-relaxed text-[#4A5562] sm:p-8">
          <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
            <h2 className="mb-2 text-base font-extrabold text-[#181D24]">1. استخدام المنصة</h2>
            <p>
              تعمل منصة كشتة كوسيط إلكتروني موثوق يربط بين ملاك المخيمات البرية في المملكة العربية السعودية والعملاء الراغبين في الاستئجار.
            </p>
          </section>

          <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
            <h2 className="mb-2 text-base font-extrabold text-[#181D24]">2. التزامات المستأجر</h2>
            <ul className="list-disc space-y-1.5 pr-5">
              <li>المحافظة على ممتلكات المخيم ونظافته والالتزام بالأنظمة المحلية والبيئية.</li>
              <li>عدم تجاوز السعة الاستيعابية المحددة لكل مخيم.</li>
              <li>تقديم بيانات تواصل صحيحة عند إتمام الحجز.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#F3EADC] bg-[#FAF6F0]/50 p-5">
            <h2 className="mb-2 text-base font-extrabold text-[#181D24]">3. المدفوعات والضرائب</h2>
            <p>
              جميع الأسعار معروضة بالريال السعودي (SAR) وتشمل ضريبة القيمة المضافة (15%) عند الدفع عبر مدى، Apple Pay، Visa، أو Mastercard.
            </p>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EADC] pt-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              <span>تخضع جميع العمليات للأنظمة المعمول بها في المملكة العربية السعودية</span>
            </span>
            <button
              type="button"
              onClick={onOpenRefund}
              className="rounded-xl bg-[#181D24] px-4 py-2 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
            >
              الاطلاع على سياسة الإلغاء والاسترجاع
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
