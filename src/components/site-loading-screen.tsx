"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function SiteLoadingScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setVisible(false), 3000);

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-paper"
      role="status"
      aria-label="Loading Learnora"
    >
      <Image
        src="/Learnora%20_%20Animated%20logo_loding_screen.gif"
        alt=""
        width={1920}
        height={1810}
        unoptimized
        loading="eager"
        fetchPriority="high"
        className="h-auto w-[min(82vw,30rem)] max-h-[80vh] object-contain"
      />
      <span className="sr-only">Loading Learnora</span>
    </div>
  );
}
