// src/components/BannerSlider.jsx
import { useEffect, useRef, useState } from "react";
import SmartLink from "./SmartLink";
import { Skeleton } from "./Skeleton";

export default function BannerSlider({ slides = [], loading = false, interval = 4000 }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const count = slides.length;

  const go = (i) => setIndex(((i % count) + count) % count);

  // reset when the slide list changes (e.g. admin removed one)
  useEffect(() => setIndex(0), [count]);

  // autoplay (off when hovering/touching, with 1 slide, or if user prefers reduced motion)
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (paused || count < 2 || reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(t);
  }, [paused, count, interval]);

  if (loading) return <Skeleton className="h-44 w-full sm:h-72" />;
  if (!count) return null;

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) go(index + (diff < 0 ? 1 : -1)); // swipe left = next
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <section
      className="relative overflow-hidden rounded-2xl bg-slate-100"
      aria-roledescription="carousel"
      aria-label="Offers"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((s, i) => (
          <SmartLink
            key={s.id}
            to={s.link}
            className="relative block h-44 w-full shrink-0 sm:h-72"
            aria-hidden={i !== index}
            tabIndex={i === index ? 0 : -1}
          >
            <img
              src={s.image}
              alt={s.title}
              loading={i === 0 ? "eager" : "lazy"}
              className="h-full w-full object-cover"
            />
            {(s.title || s.subtitle) && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-10 text-white">
                <p className="text-lg font-black sm:text-2xl">{s.title}</p>
                {s.subtitle && <p className="text-sm opacity-90">{s.subtitle}</p>}
              </div>
            )}
          </SmartLink>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg shadow sm:block"
          >
            ‹
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 px-3 py-2 text-lg shadow sm:block"
          >
            ›
          </button>

          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-2 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
