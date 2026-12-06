import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { storeConfig } from "../config/storeConfig";

export default function HeroCarousel({ onSelectCategory }) {
  const slides = storeConfig.heroSlides;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const delay = Number(slides[index]?.durationMs) || 10000;
    const timer = setTimeout(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, delay);
    return () => clearTimeout(timer);
  }, [index, slides]);

  const current = slides[index] || slides[0];
  const hasImageBanner = Boolean(current?.imageWeb || current?.imageMobile);

  return (
    <section
      className={`hero-banner ${hasImageBanner ? "hero-banner-media" : ""}`}
      aria-label="Destaques da loja"
    >
      {hasImageBanner ? (
        <>
          <button
            type="button"
            className="hero-media-trigger"
            aria-label={current.title}
            onClick={() => onSelectCategory(current.targetCategory || "todos")}
          >
            <picture className="hero-picture">
              {current.imageMobile && (
                <source media="(max-width: 820px)" srcSet={current.imageMobile} />
              )}
              <img
                src={current.imageWeb || current.imageMobile}
                alt={current.title}
                className="hero-media-img"
              />
            </picture>
          </button>

          {slides.length > 1 && (
            <div className="hero-media-arrows">
              <button
                type="button"
                className="hero-media-arrow"
                aria-label="Slide anterior"
                onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="hero-media-arrow"
                aria-label="Próximo slide"
                onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="hero-content">
          <span className="hero-badge">{current.badge}</span>
          <h1 className="hero-title">{current.title}</h1>
          <p className="hero-subtitle">{current.subtitle}</p>
          <div className="hero-controls">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onSelectCategory(current.targetCategory || "todos")}
            >
              {current.ctaLabel}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              aria-label="Slide anterior"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              aria-label="Próximo slide"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {slides.length > 1 && (
        <div className="hero-dots">
          {slides.map((slide, i) => (
            <button
              key={slide.title + i}
              type="button"
              className={`hero-dot ${i === index ? "active" : ""}`}
              aria-label={`Ir para slide ${i + 1}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
