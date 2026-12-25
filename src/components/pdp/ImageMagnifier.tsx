"use client";

import { useState, useRef } from "react";
import Image from "next/image";

interface ImageMagnifierProps {
  src: string;
  alt: string;
  zoomLevel?: number;
  onError?: () => void;
}

/**
 * Main product photo. Phones and laptops share one light image, sized so it
 * stays sharp when a mouse hovers and the same image is scaled up.
 */
export default function ImageMagnifier({ src, alt, zoomLevel = 1.5, onError }: ImageMagnifierProps) {
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [magnifierPos, setMagnifierPos] = useState({ x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  const trackPointer = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMagnifierPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
    setShowMagnifier(true);
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 md:cursor-crosshair overflow-hidden"
      onPointerMove={trackPointer}
      onPointerLeave={() => setShowMagnifier(false)}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 100vw, 800px"
        className="object-cover"
        quality={85}
        priority
        onError={onError}
        style={
          showMagnifier
            ? {
                transform: `scale(${zoomLevel})`,
                transformOrigin: `${magnifierPos.x}% ${magnifierPos.y}%`,
              }
            : undefined
        }
      />
    </div>
  );
}
