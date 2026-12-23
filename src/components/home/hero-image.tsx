"use client";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { getCloudinaryImageUrl, getCloudinarySrcSet } from "../../lib/cloudinary";

const SRC = "/images/hero.jpg"; // الـ Public ID في Cloudinary: hero

export function HeroImage({ alt }: { alt: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 100]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#2B303A]">
      <motion.div
        style={reduce ? undefined : { y }}
        className="absolute inset-x-0 -top-[100px] bottom-0 animate-[heroFade_0.6s_ease-out_both]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getCloudinaryImageUrl(SRC, 1280)}
          srcSet={getCloudinarySrcSet(SRC, [768, 1280, 1920])}
          sizes="100vw"
          alt={alt}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </motion.div>
    </div>
  );
}