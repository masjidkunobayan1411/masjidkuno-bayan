"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * SmoothScroll: Mengaktifkan Lenis smooth scrolling dan menyinkronkannya
 * dengan GSAP ScrollTrigger.
 */
export function SmoothScroll({ triggerKey }: { triggerKey?: string }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Refresh ScrollTrigger & reset posisi scroll saat berganti menu/bahasa
  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);
    return () => clearTimeout(timer);
  }, [triggerKey]);

  return null;
}

interface AnimatedHeadingProps {
  text: string;
  highlightText?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  highlightClassName?: string;
  immediate?: boolean;
}

/**
 * AnimatedHeading: Memecah judul menjadi per kata dan memunculkannya
 * secara bertahap menggunakan GSAP + ScrollTrigger saat di-scroll.
 */
export function AnimatedHeading({
  text,
  highlightText,
  as = "h2",
  className = "",
  highlightClassName = "",
  immediate = false,
}: AnimatedHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll(".gsap-word");
      if (!words.length) return;

      gsap.fromTo(
        words,
        {
          yPercent: 115,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
          ...(immediate
            ? {}
            : {
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  once: true,
                },
              }),
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, highlightText, immediate]);

  const renderWords = (line: string, extraClass = "") =>
    line
      .trim()
      .split(/\s+/)
      .map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-top pt-[0.06em] pb-[0.14em] -mt-[0.06em] -mb-[0.14em]"
        >
          <span className={`gsap-word inline-block will-change-transform ${extraClass}`}>
            {word}
          </span>
        </span>
      ));

  const Tag = as;

  return (
    <Tag ref={containerRef} className={className}>
      {highlightText ? (
        <>
          <span className="flex flex-wrap gap-x-[0.28em] gap-y-1">{renderWords(text)}</span>
          <span className={`flex flex-wrap gap-x-[0.28em] gap-y-1 mt-2 ${highlightClassName}`}>
            {renderWords(highlightText)}
          </span>
        </>
      ) : (
        <span className="flex flex-wrap gap-x-[0.28em] gap-y-1">{renderWords(text)}</span>
      )}
    </Tag>
  );
}

interface MotionCardProps {
  children: React.ReactNode;
  className?: string;
  index?: number;
  onClick?: () => void;
}

/**
 * MotionCard: Animasi masuk (reveal) dan efek hover interaktif menggunakan Framer Motion.
 */
export function MotionCard({
  children,
  className = "",
  index = 0,
  onClick,
}: MotionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.06, 0.36),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        y: -5,
        scale: 1.015,
        transition: { duration: 0.2, ease: "easeOut" },
      }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}
