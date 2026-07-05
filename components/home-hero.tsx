"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "@/components/language-provider";
import { useSiteContent } from "@/components/site-content-provider";
import { SectionTitle } from "@/components/section-title";

const SLIDE_INTERVAL_MS = 4000;

export function HomeHero() {
  const t = useTranslation();
  const { content } = useSiteContent();
  const { hero } = content;
  const slides = hero.slides;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goToSlide = useCallback(
    (index: number) => {
      if (slides.length === 0) return;
      setActiveIndex((index + slides.length) % slides.length);
    },
    [slides.length],
  );

  const goNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = window.setInterval(goNext, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, goNext, slides.length]);

  const activeSlide = slides[activeIndex] ?? slides[0];

  return (
    <section
      className="relative isolate flex min-h-svh w-full flex-col overflow-hidden"
      aria-label="Hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="absolute inset-0" aria-hidden>
        {slides.map((slide, index) => (
          <div
            key={`${slide.src}-${index}`}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
              index === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.src}
              alt=""
              className={`h-full w-full object-cover ${
                index === activeIndex ? "hero-slide-ken-burns" : ""
              }`}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
      </div>

      <div className="relative z-10 flex flex-1 items-center px-4 pb-12 pt-24 md:px-6 md:pb-16 md:pt-28">
        <div className="mx-auto w-full max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
            {hero.eyebrow}
          </p>
          <SectionTitle
            as="h1"
            className="mt-4 max-w-2xl text-4xl leading-[1.12] text-white md:text-5xl lg:text-6xl"
          >
            {hero.title}
          </SectionTitle>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 md:text-base md:leading-8">
            {hero.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-bl-xl rounded-tr-lg border border-emerald-500 bg-emerald-500 px-7 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-900/40"
            >
              {hero.donateNow}
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-bl-xl rounded-tr-lg border border-white/60 px-7 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/15"
            >
              {hero.learnMore}
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-20 flex items-center justify-between px-4 pb-8 md:px-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={`${slide.src}-dot-${index}`}
                type="button"
                aria-label={`${t.hero.showSlide} ${index + 1}: ${slide.alt}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? "w-8 bg-emerald-400"
                    : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label={t.hero.prevSlide}
              onClick={goPrev}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/25 text-lg text-white transition hover:border-white/60 hover:bg-black/40"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label={t.hero.nextSlide}
              onClick={goNext}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/25 text-lg text-white transition hover:border-white/60 hover:bg-black/40"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {activeSlide ? (
        <p className="sr-only" aria-live="polite">
          {activeSlide.alt}
        </p>
      ) : null}
    </section>
  );
}
