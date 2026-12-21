import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "../../utils/format";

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
  const [failedSource, setFailedSource] = useState<string>();

  if (!src || failedSource === src) {
    return (
      <div
        role={alt || fallbackLabel ? "img" : undefined}
        aria-label={fallbackLabel || alt || undefined}
        aria-hidden={!alt && !fallbackLabel}
        className={cn(
          "flex flex-col items-center justify-center bg-cream border border-shell/60 text-wine/75 p-4 text-center",
          className,
        )}
      >
        <Sparkles className="w-6 h-6 mb-1.5 opacity-60" />
        <span className="text-xs font-medium wrap-anywhere">
          {fallbackLabel || alt || "UTSAVLY Celebration"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn("object-cover", className)}
      {...rest}
      onError={(event) => {
        setFailedSource(src);
        rest.onError?.(event);
      }}
    />
  );
};
