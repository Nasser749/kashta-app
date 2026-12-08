import React from 'react';
import {
  Tent,
  Crown,
  Flame,
  Trophy,
  Lightbulb,
  Bath,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  'بيت شعر': Tent,
  'خيمة ملكية': Crown,
  'جلسة نار': Flame,
  'ملاعب': Trophy,
  'إنارة': Lightbulb,
  'دورات مياه': Bath,
};

export function AmenityIcon({ label, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[label] || Sparkles;
  return <Icon className={className} />;
}

export default function AmenityBadge({ label, compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#E6D5BC] bg-[#FAF6F0] text-[#252C35] ${
        compact ? 'px-2.5 py-1 text-xs font-medium' : 'px-3.5 py-2 text-sm font-semibold'
      }`}
    >
      <AmenityIcon label={label} className={compact ? 'w-3.5 h-3.5 text-[#A97828]' : 'w-4 h-4 text-[#A97828]'} />
      <span>{label}</span>
    </span>
  );
}
