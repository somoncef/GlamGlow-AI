"use client";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function OptimizedImage({ src, alt, className = "" }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  // Convert path to WebP and get fallback PNG path
  const webpPath = src.replace(/\.(png|jpg|jpeg)$/, '.webp');
  const fallbackPath = src.replace(/\.webp$/, '.png');

  return (
    <div className="relative w-full">
      {isLoading && (
        <Skeleton className="absolute inset-0 w-full h-full rounded-lg animate-pulse" />
      )}
      {!error ? (
        <picture>
          <source srcSet={webpPath} type="image/webp" />
          <img
            src={fallbackPath}
            alt={alt}
            className={`transition-opacity duration-300 rounded-lg ${className} ${
              isLoading ? "opacity-0" : "opacity-100"
            }`}
            onLoad={() => setIsLoading(false)}
            onError={(e) => {
              if (e.target.src === webpPath) {
                e.target.src = fallbackPath;
              } else {
                setError(true);
                setIsLoading(false);
              }
            }}
          />
        </picture>
      ) : (
        <div className="flex items-center justify-center w-full h-full min-h-[200px] bg-gray-100 rounded-lg">
          <p className="text-sm text-gray-500">Image non disponible</p>
        </div>
      )}
    </div>
  );
}
