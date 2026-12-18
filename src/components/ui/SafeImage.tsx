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
          'flex flex-col items-center justify-center bg-[#FFF7F5] border border-[#E8B7B7]/60 text-[#762C40]/75 p-4 text-center',
          className
        )}
      >
        <Sparkles className="w-6 h-6 mb-1.5 opacity-60" />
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
