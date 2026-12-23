"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { getCloudinaryImageUrl } from "../../lib/cloudinary";

export function HeroImage({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);

  return (
    <motion.div
      ref={ref}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="absolute inset-0 overflow-hidden"
    >
      <motion.div style={reduce ? undefined : { y, scale: 1.1 }} className="absolute inset-0">
        <Image
          src={getCloudinaryImageUrl("/images/hero.jpg")}
          alt={alt}
          fill
          preload
          sizes="100vw"
          className="object-cover animate-[heroFade_0.6s_ease-out_both]"
        />
      </motion.div>
    </motion.div>
  );
}