import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface ResponsiveImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: "square" | "video" | "portrait" | "landscape" | "auto";
  lazy?: boolean;
  placeholder?: string;
  onLoad?: () => void;
  onError?: () => void;
}

const aspectRatioClasses = {
  square: "aspect-square",
  video: "aspect-video",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
  auto: "auto",
};

export function ResponsiveImage({
  src,
  alt,
  title,
  className,
  containerClassName,
  aspectRatio = "auto",
  lazy = true,
  placeholder,
  onLoad,
  onError,
}: ResponsiveImageProps) {
  const [imageSrc, setImageSrc] = useState<string | undefined>(src);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImageSrc(src);
    setIsLoading(true);
    setHasError(false);
  }, [src]);

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    onError?.();
  };

  // Se não houver imagem e nem placeholder, renderizar skeleton
  if (!imageSrc && !placeholder) {
    return (
      <div
        className={cn(
          "bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 animate-pulse",
          aspectRatio !== "auto" && aspectRatioClasses[aspectRatio],
          containerClassName
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gray-100 dark:bg-gray-900",
        aspectRatio !== "auto" && aspectRatioClasses[aspectRatio],
        containerClassName
      )}
    >
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 animate-pulse" />
      )}

      {/* Placeholder image */}
      {placeholder && (
        <img
          src={placeholder}
          alt={alt}
          className={cn(
            "w-full h-full object-cover",
            isLoading && "opacity-50",
            className
          )}
          aria-hidden="true"
        />
      )}

      {/* Main image */}
      {imageSrc && (
        <img
          src={imageSrc}
          alt={alt}
          title={title}
          loading={lazy ? "lazy" : "eager"}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            "w-full h-full object-cover transition-opacity duration-300",
            isLoading && "opacity-0",
            hasError && "opacity-0",
            className
          )}
        />
      )}

      {/* Error state */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-900">
          <div className="text-center">
            <div className="text-4xl mb-2">🖼️</div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Imagem não disponível
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResponsiveImage;
