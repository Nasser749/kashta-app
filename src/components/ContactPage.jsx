import React, { useState } from 'react';
import {
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { isValidSaudiPhone, sanitizePlainText } from '../utils/security';

export default function ContactPage({ onBack }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = sanitizePlainText(name, 100);
    const cleanMsg = sanitizePlainText(message, 1000);
    if (!cleanName || !cleanMsg) {
      setErrorMsg('يرجى تعبئة الاسم ونص الرسالة بشكل صحيح.');
      return;
    }
    if (!isValidSaudiPhone(phone)) {
      setErrorMsg('يرجى إدخال رقم جوال سعودي صحيح يبدأ بـ 05 ويتكون من 10 أرقام.');
      return;
    }

    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="animate-fade-in mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#E6D5BC] bg-white px-4 py-2 text-sm font-bold text-[#181D24] shadow-sm transition hover:border-[#C8963E] hover:bg-[#F3EADC]"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Official Contact Info */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-[#E6D5BC] bg-[#181D24] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-black text-white">تواصل معنا</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#C7B8A1]">
              نسعد بخدمتكم والإجابة على جميع استفساراتكم حول حجوزات المخيمات، طلبات المؤجرين، أو المدفوعات.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E6B865]" />
                <div>
                  <p className="text-xs font-semibold text-[#C7B8A1]">رقم الجوال والواتساب</p>
                  <a
                    href="tel:0509659931"
                    className="mt-0.5 block font-mono text-base font-extrabold text-white hover:text-[#E6B865]"
                    dir="ltr"
                  >
                    0509659931
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E6B865]" />
                <div>
                  <p className="text-xs font-semibold text-[#C7B8A1]">البريد الإلكتروني الرسمي</p>
                  <a
                    href="mailto:nasser.xu.1@gmail.com"
                    className="mt-0.5 block text-sm font-bold text-white hover:text-[#E6B865]"
                    dir="ltr"
                  >
                    nasser.xu.1@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E6B865]" />
                <div>
                  <p className="text-xs font-semibold text-[#C7B8A1]">الموقع</p>
                  <p className="mt-0.5 text-sm font-bold text-white">المملكة العربية السعودية</p>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/966509659931"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-5 w-5" />
              <span>تواصل مباشر عبر واتساب</span>
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-[#E6D5BC] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-[#181D24]">أرسل لنا رسالة</h2>
            <p className="mt-1 text-sm text-[#64707D]">
              سيقوم فريق الدعم بالرد عليك في أقرب وقت ممكن خلال ساعات العمل.
            </p>

            {submitted && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-extrabold">تم استلام رسالتك بنجاح!</p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                    شكراً لتواصلك مع منصة كشتة، سنتواصل معك قريباً عبر الجوال أو البريد الإلكتروني.
                  </p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-bold text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">الاسم *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">رقم الجوال *</label>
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
                <label className="mb-1.5 block text-xs font-bold text-[#4A5562]">نص الرسالة *</label>
                <textarea
                  rows="4"
                  required
                  maxLength={1000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="اكتب استفسارك أو تفاصيل طلبك هنا..."
                  className="w-full rounded-xl border border-[#E6D5BC] bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#181D24] focus:border-[#C8963E] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#D9A74A] to-[#C8963E] py-3.5 text-sm font-black text-[#181D24] shadow-md shadow-[#C8963E]/25 transition hover:brightness-105"
              >
                <Send className="h-4 w-4" />
                <span>إرسال الرسالة</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
