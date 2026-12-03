import { Heart } from 'lucide-react';
import { APP_IMAGES } from '../constants/assets';
import { SafeImage } from './SafeImage';

interface MascotGuideProps {
  title: string;
  message: string;
  tone?: 'info' | 'praise' | 'care';
  compact?: boolean;
}

export function MascotGuide({
  title,
  message,
  tone = 'info',
  compact = false,
}: MascotGuideProps) {
  const toneClasses =
    tone === 'praise'
      ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
      : tone === 'care'
        ? 'bg-amber-50/90 border-amber-200 text-amber-950'
        : 'bg-sky-50/90 border-sky-200 text-sky-950';

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-4 ${toneClasses}`}
      role="note"
      aria-label={`Pesan dari Maskot SAHABAT: ${title}`}
    >
      <div
        className={`relative shrink-0 rounded-2xl overflow-hidden border border-white shadow-sm bg-sky-100 ${
          compact ? 'w-14 h-14' : 'w-16 h-16 sm:w-20 sm:h-20'
        }`}
      >
        <SafeImage
          src={APP_IMAGES.mascotRobot}
          alt="Maskot Robot Biru SAHABAT dengan simbol hati di dada"
          className="w-full h-full object-cover"
          fallbackTitle="Robot SAHABAT"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-sky-700 mb-1">
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" aria-hidden="true" />
          <span>Maskot SAHABAT</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{title}</span>
        </div>
        <p className="text-sm sm:text-base leading-relaxed font-medium">{message}</p>
      </div>
    </div>
  );
}
