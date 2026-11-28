'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  background: string;
  images: string[];
}

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  const go = (d: number) => setIndex((i) => (i + d + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <div
            key={s.title}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={i !== index}
            className="relative h-[300px] w-full shrink-0 sm:h-[340px] lg:h-[380px]"
            style={{ background: s.background }}
          >
            <div className="mx-auto flex h-full max-w-[1500px] items-start gap-6 px-6 pt-6 sm:px-14 sm:pt-8 lg:px-20">
              <div className="max-w-lg text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/80">{s.eyebrow}</p>
                <h2 className="mt-2 text-2xl leading-tight font-bold sm:text-3xl lg:text-4xl">{s.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-white/85 sm:text-base">{s.subtitle}</p>
                <Link
                  href={s.href}
                  tabIndex={i === index ? 0 : -1}
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-white px-6 text-sm font-semibold text-ink shadow hover:bg-gray-100"
                >
                  {s.cta}
                </Link>
              </div>
              <div className="ml-auto hidden gap-3 md:flex">
                {s.images.map((src, k) => (
                  <div
                    key={src}
                    className={`overflow-hidden rounded-xl bg-white p-2 shadow-xl ${k === 1 ? 'mt-6' : ''} h-32 w-32 lg:h-40 lg:w-40`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      width={192}
                      height={192}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 && k === 0 ? 'high' : 'auto'}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Fade into the page so the cards below can overlap the banner */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-page to-transparent" />

      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => go(-1)}
        className="absolute left-0 top-0 hidden h-[220px] w-14 items-center justify-center text-white/90 hover:text-white focus-visible:outline-2 focus-visible:outline-white sm:flex"
      >
        <ChevronLeft className="h-10 w-10" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => go(1)}
        className="absolute right-0 top-0 hidden h-[220px] w-14 items-center justify-center text-white/90 hover:text-white focus-visible:outline-2 focus-visible:outline-white sm:flex"
      >
        <ChevronRight className="h-10 w-10" />
      </button>
      <div className="absolute bottom-16 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-28">
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-2 bg-white/50'}`}
          />
        ))}
      </div>
    </section>
  );
}
