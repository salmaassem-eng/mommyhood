"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getCloudinaryImageUrl } from "../../lib/cloudinary";

/* بيعرض الصورة لو الملف موجود، ولو لأ بيعرض fallback.
   الأب لازم يكون relative وله مقاس. */
export function SmartImage({
  src, alt, fallback, className = "",
}: {
  src: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={getCloudinaryImageUrl(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}