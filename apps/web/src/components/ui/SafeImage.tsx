import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '../../utils/format';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className,
  fallbackLabel,
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-[#713447]/45 border border-white/12 text-[#D48789]/80 p-4 text-center',
          className
        )}
      >
        <Sparkles className="w-6 h-6 mb-1.5 text-[#C6A36A]" />
        <span className="text-xs font-medium">{fallbackLabel || alt || 'UTSAVLY Celebration'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
      {...rest}
    />
  );
};
