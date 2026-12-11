import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Download,
  X,
  Share,
  PlusSquare,
  MoreVertical,
  CheckCircle2,
} from 'lucide-react';

export default function InstallPwaBanner({ isGuideOpen, onOpenGuide, onCloseGuide }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstallSuccess(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstallSuccess(true);
        setDeferredPrompt(null);
      }
      return;
    }
    onOpenGuide();
  };

  if (isInstalled && !isGuideOpen) {
    return null;
  }

  return (
    <>
      {/* Elegant Top Install Banner */}
      {!bannerDismissed && !isInstalled && (
        <div className="border-b border-[#C8963E]/35 bg-gradient-to-l from-[#252C35] via-[#1E242B] to-[#181D24] text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C8963E]/20 text-[#E6B865] ring-1 ring-[#C8963E]/40">
                <Smartphone className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#FAF6F0] sm:text-sm">
                  تثبيت التطبيق على جوالك
                </p>
                <p className="hidden text-[11px] text-[#C7B8A1] sm:block">
                  احفظ التطبيق على شاشة الآيفون أو الأندرويد لتصفح الشاليهات والاستراحات والمخيمات وحجز المكان المناسب لك بسهولة
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {installSuccess ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>تم التثبيت بنجاح</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] px-3.5 py-1.5 text-xs font-black text-[#181D24] shadow-sm transition hover:brightness-105"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تثبيت التطبيق على جوالك</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="إخفاء شريط التثبيت"
                className="rounded-lg p-1.5 text-[#C7B8A1] transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS & Android Installation Instructions Modal */}
      {isGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={onCloseGuide}
        >
          <div
            className="animate-fade-in w-full max-w-lg overflow-hidden rounded-3xl border border-[#E6D5BC] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#181D24] px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/pwa-192x192.png"
                  alt="أيقونة تطبيق هنا"
                  className="h-11 w-11 rounded-xl border border-[#C8963E]/50"
                />
                <div>
                  <h3 className="text-base font-black text-white">تثبيت التطبيق على جوالك</h3>
                  <p className="text-xs text-[#C7B8A1]">
                    تطبيق هنا يعمل كتطبيق أصلي على آيفون وأندرويد
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseGuide}
                className="rounded-xl p-1.5 text-[#C7B8A1] transition hover:bg-white/10 hover:text-white"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 p-6 text-sm">
              {deferredPrompt && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3 text-sm font-black text-[#181D24] shadow-md transition hover:brightness-105"
                >
                  <Download className="h-4 w-4" />
                  <span>تثبيت فوري الآن</span>
                </button>
              )}

              {/* iPhone (Safari) */}
              <div className="rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4">
                <h4 className="mb-2.5 flex items-center gap-2 font-extrabold text-[#181D24]">
                  <span className="rounded-lg bg-[#181D24] px-2 py-0.5 text-[11px] text-[#E6B865]">
                    iOS
                  </span>
                  <span>أجهزة آيفون وآيباد (متصفح Safari)</span>
                </h4>
                <ol className="space-y-2 text-xs font-semibold text-[#4A5562]">
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8963E] text-[11px] font-black text-[#181D24]">
                      1
                    </span>
                    <span>
                      اضغط على زر المشاركة <Share className="mx-1 inline h-4 w-4 text-[#A97828]" /> في أسفل المتصفح.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8963E] text-[11px] font-black text-[#181D24]">
                      2
                    </span>
                    <span>
                      اختر <strong className="text-[#181D24]">إضافة إلى الشاشة الرئيسية</strong>{' '}
                      <PlusSquare className="mx-1 inline h-4 w-4 text-[#A97828]" />.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8963E] text-[11px] font-black text-[#181D24]">
                      3
                    </span>
                    <span>
                      اضغط <strong className="text-[#181D24]">إضافة (Add)</strong> وسيظهر التطبيق فوراً على شاشتك.
                    </span>
                  </li>
                </ol>
              </div>

              {/* Android (Chrome) */}
              <div className="rounded-2xl border border-[#E6D5BC] bg-[#FAF6F0] p-4">
                <h4 className="mb-2.5 flex items-center gap-2 font-extrabold text-[#181D24]">
                  <span className="rounded-lg bg-emerald-700 px-2 py-0.5 text-[11px] text-white">
                    Android
                  </span>
                  <span>أجهزة أندرويد (متصفح Chrome)</span>
                </h4>
                <ol className="space-y-2 text-xs font-semibold text-[#4A5562]">
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8963E] text-[11px] font-black text-[#181D24]">
                      1
                    </span>
                    <span>
                      اضغط على قائمة المتصفح <MoreVertical className="mx-0.5 inline h-4 w-4 text-[#A97828]" /> في الزاوية العلوية.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C8963E] text-[11px] font-black text-[#181D24]">
                      2
                    </span>
                    <span>
                      اختر <strong className="text-[#181D24]">تثبيت التطبيق (Install App)</strong> أو إضافة إلى الشاشة الرئيسية.
                    </span>
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={onCloseGuide}
                className="w-full rounded-xl bg-[#181D24] py-2.5 text-xs font-extrabold text-[#E6B865] transition hover:bg-[#252C35]"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
