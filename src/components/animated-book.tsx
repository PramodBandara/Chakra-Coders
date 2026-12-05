"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

type AnimatedBookProps = {
  src: string;
  darkSrc?: string;
  width: number;
  height: number;
  className: string;
  rotation: number;
  duration: number;
};

export function AnimatedBook({
  src,
  darkSrc,
  width,
  height,
  className,
  rotation,
  duration,
}: AnimatedBookProps) {
  const imageRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(image, {
        y: -4,
        rotation,
        duration,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });

    return () => media.revert();
  }, [duration, rotation]);

  return (
    <span
      ref={imageRef}
      className={`relative inline-block ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        src={src}
        alt=""
        width={width}
        height={height}
        unoptimized
        className={`absolute inset-0 h-full w-full object-contain ${darkSrc ? "book-light" : ""}`}
      />
      {darkSrc ? (
        <Image
          src={darkSrc}
          alt=""
          width={width}
          height={height}
          unoptimized
          className="book-dark absolute inset-0 h-full w-full object-contain"
        />
      ) : null}
    </span>
  );
}
