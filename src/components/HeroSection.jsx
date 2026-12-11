import React from 'react';
import { MapPin, ShieldCheck, Sparkles, ArrowDown } from 'lucide-react';
import { REGION_OPTIONS } from '../data/camps';

export default function HeroSection({ onSelectRegion, onOpenHost }) {
  return (
    <section className="relative overflow-hidden bg-[#181D24] text-white">
      {/* Background Image + Gradient Overlay */}
      <div className="absolute inset-0">
        <img
          src="/images/camp-hero.jpg"
          alt="مخيم صحراوي فاخر في المملكة العربية السعودية"
          className="h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#181D24] via-[#181D24]/80 to-[#181D24]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#181D24] via-transparent to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C8963E]/40 bg-[#C8963E]/15 px-3.5 py-1.5 text-xs font-bold text-[#F0C97D] backdrop-blur-sm sm:text-sm">
            <Sparkles className="h-4 w-4" />
            <span>خيارات متنوعة من الشاليهات والاستراحات والمخيمات لراحتك وطلعاتك في المملكة</span>
          </div>

          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            منصة حجز الشاليهات والاستراحات والمخيمات
            <span className="mt-1 block text-[#E6B865]">بخطوات بسيطة وتأكيد من المؤجر</span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E6D5BC]/90 sm:text-lg">
            اكتشف الشاليهات والاستراحات والمخيمات في وجهات متنوعة داخل المملكة، واطّلع على الصور والمرافق والأسعار والمواعيد المتاحة، ثم احجز وادفع عبر التطبيق بالريال السعودي، ليؤكد المؤجر حجزك.
          </p>

          {/* Quick Region Pills */}
          <div className="mt-7">
            <p className="mb-2.5 text-xs font-bold text-[#C7B8A1]">اكتشف وجهتك القادمة:</p>
            <div className="flex flex-wrap gap-2">
              {REGION_OPTIONS.slice(0, 5).map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    onSelectRegion(region);
                    document.getElementById('camps-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:border-[#C8963E] hover:bg-[#C8963E] hover:text-[#181D24] sm:text-sm"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{region}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons & Trust Highlights */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#camps-section"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] px-6 py-3 text-sm font-extrabold text-[#181D24] shadow-lg shadow-[#C8963E]/25 transition hover:brightness-105"
            >
              <span>تصفح الأماكن</span>
              <ArrowDown className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onOpenHost}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E6D5BC]/30 bg-white/5 px-5 py-3 text-sm font-bold text-[#FAF6F0] backdrop-blur-sm transition hover:border-[#C8963E] hover:bg-white/10"
            >
              <span>هل لديك شاليه أو استراحة أو مخيم؟ أضفه الآن</span>
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-[#C7B8A1] sm:mr-2">
              <ShieldCheck className="h-4 w-4 text-[#E6B865]" />
              <span>حجز بالريال السعودي (SAR)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
