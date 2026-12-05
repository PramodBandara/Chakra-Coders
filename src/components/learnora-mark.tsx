"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

const assets = {
  mark: {
    light: "/learnora_logo.svg",
    dark: "/learnora_logo_darkmod.svg",
    width: 142,
    height: 152,
  },
  lockup: {
    light: "/learnora_logo_text.svg",
    dark: "/learnora_logo_text_darkmod.svg",
    width: 539,
    height: 166,
  },
} as const;

export function LearnoraMark({
  variant,
  className = "",
  animate = false,
}: {
  variant: "mark" | "lockup";
  className?: string;
  animate?: boolean;
}) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const art = assets[variant];

  useEffect(() => {
    const root = rootRef.current;
    if (!animate || !root) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(root, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" });
      gsap.to(root, {
        y: -8,
        rotation: 1.5,
        duration: 2.6,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: 0.9,
      });
    });

    return () => media.revert();
  }, [animate]);

  return (
    <span
      ref={rootRef}
      className={`relative inline-block ${className}`}
      style={{ aspectRatio: `${art.width} / ${art.height}` }}
    >
      <Image
        src={art.light}
        alt="Learnora"
        width={art.width}
        height={art.height}
        unoptimized
        className="brand-light absolute inset-0 h-full w-full object-contain"
      />
      <Image
        src={art.dark}
        alt=""
        width={art.width}
        height={art.height}
        unoptimized
        className="brand-dark absolute inset-0 h-full w-full object-contain"
      />
    </span>
  );
}
