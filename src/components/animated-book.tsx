"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

type AnimatedBookProps = {
  src: string;
  width: number;
  height: number;
  className: string;
  rotation: number;
  duration: number;
};

export function AnimatedBook({
  src,
  width,
  height,
  className,
  rotation,
  duration,
}: AnimatedBookProps) {
  const imageRef = useRef<HTMLImageElement>(null);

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
    <Image
      ref={imageRef}
      src={src}
      alt=""
      width={width}
      height={height}
      unoptimized
      className={className}
    />
  );
}
