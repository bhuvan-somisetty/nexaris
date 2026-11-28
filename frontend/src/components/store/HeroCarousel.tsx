'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  background: string;
  tone: 'dark' | 'light';
  images: string[];
}

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  const go = (d: number) => setIndex((i) => (i + d + slides.length) % slides.length);
  const light = slides[index].tone === 'light';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative overflow-hidden rounded-3xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <div
            key={s.title}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={i !== index}
            className="grain relative w-full shrink-0"
            style={{ background: s.background }}
          >
            <div className="relative z-10 grid items-center gap-8 px-6 pt-10 pb-20 sm:px-12 md:grid-cols-[1.1fr_1fr] md:py-14 lg:px-16">
              <div className={s.tone === 'light' ? 'text-ink' : 'text-porcelain'}>
                <p className={`text-sm font-medium ${s.tone === 'light' ? 'text-deal' : 'text-[#ff8a80]'}`}>{s.eyebrow}</p>
                <h2 className="mt-3 font-display text-4xl leading-[1.05] font-medium tracking-[-0.02em] sm:text-5xl lg:text-6xl">{s.title}</h2>
                <p className={`mt-4 max-w-md text-base ${s.tone === 'light' ? 'text-muted' : 'text-porcelain/75'}`}>{s.subtitle}</p>
                <Link
                  href={s.href}
                  tabIndex={i === index ? 0 : -1}
                  className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-buy px-7 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(255,73,61,0.7)] transition-colors hover:bg-buy-hover"
                >
                  {s.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="hidden grid-cols-3 items-end gap-4 md:grid">
                {s.images.map((src, k) => (
                  <div
                    key={src}
                    className={`plate overflow-hidden rounded-2xl p-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)] ${k === 1 ? '-translate-y-6' : ''}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      width={220}
                      height={220}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 && k === 0 ? 'high' : 'auto'}
                      className="aspect-square w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-5 left-6 z-20 flex items-center gap-2 sm:left-12 lg:left-16">
        {slides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? 'w-8' : 'w-3 opacity-40'} ${light ? 'bg-ink' : 'bg-porcelain'}`}
          />
        ))}
      </div>
      <div className="absolute right-5 bottom-4 z-20 flex gap-2 sm:right-8">
        {[
          { d: -1, label: 'Previous slide', Icon: ChevronLeft },
          { d: 1, label: 'Next slide', Icon: ChevronRight },
        ].map(({ d, label, Icon }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => go(d)}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition-colors ${light ? 'border-ink/20 text-ink hover:bg-ink/10' : 'border-porcelain/25 text-porcelain hover:bg-white/10'}`}
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
    </section>
  );
}
