"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getCloudinaryImageUrl, getCloudinarySrcSet } from "../../lib/cloudinary";

/* Shows the image if the file exists, otherwise the fallback.
   The parent must be relative and have a size.
   priority = this image is above the fold (the likely LCP image): loads eagerly with high priority. */
export function SmartImage({
  src, alt, fallback, className = "", priority = false,
  sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return <>{fallback}</>;
  const srcSet = getCloudinarySrcSet(src);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={getCloudinaryImageUrl(src, 960)}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}