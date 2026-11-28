'use client';

import { useState } from 'react';

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row lg:sticky lg:top-28">
      {images.length > 1 && (
        <div className="flex gap-2 sm:flex-col" role="tablist" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Image ${i + 1}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`h-14 w-14 overflow-hidden rounded-md border bg-white p-0.5 ${i === active ? 'border-link ring-2 ring-link/30' : 'border-gray-300 hover:border-gray-500'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" width={56} height={56} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      <div
        className="relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-lg bg-white"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[active]}
          alt={alt}
          width={640}
          height={640}
          fetchPriority="high"
          className="h-full w-full object-contain transition-transform duration-150"
          style={zoom ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
      </div>
    </div>
  );
}
