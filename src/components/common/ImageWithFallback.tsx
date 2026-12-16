import { useState } from 'react';
import { Compass } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

/**
 * Resilient image container following the Zero-Broken-Image policy.
 * Renders a coastal gradient mesh + icon fallback if an asset fails to load.
 */
export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E6F0EF] via-[#F2EFE9] to-[#F7E5DF] dark:from-[#12262E] dark:via-[#151F26] dark:to-[#281E1E] text-[#0E6B74] dark:text-[#7BC4CB] p-4 text-center ${className}`}
      >
        <Compass className="w-7 h-7 opacity-75" aria-hidden="true" />
        {fallbackTitle && (
          <span className="text-xs font-medium opacity-80 max-w-[18ch] truncate">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
