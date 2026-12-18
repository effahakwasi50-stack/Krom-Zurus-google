import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface PressPhotoProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}

export function PressPhoto({
  src,
  alt,
  className = '',
  fallbackTitle,
}: PressPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-sky-50 to-rose-50 text-slate-600 p-6 text-center ${className}`}
      >
        <ImageOff className="w-7 h-7 mb-2 text-slate-400" aria-hidden="true" />
        <span className="text-sm font-semibold text-slate-700">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
