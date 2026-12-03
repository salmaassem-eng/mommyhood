"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export function HeroImage({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <motion.div
      ref={ref}
      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
      className="relative h-[360px] overflow-hidden rounded-[32px] bg-[#F5ECE6] md:h-[560px]"
    >
      <motion.div style={reduce ? undefined : { y, scale: 1.12 }} className="absolute inset-0">
        <Image
          src="/images/hero.jpg"
          alt={alt}
          fill
          preload
          sizes="(min-width: 1200px) 1160px, 100vw"
          className="object-cover"
        />
      </motion.div>
    </motion.div>
  );
}