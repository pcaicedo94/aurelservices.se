import React, { useEffect, useState } from "react";

/**
 * The hero photo on the home page: four service photos that cross-fade into
 * each other instead of one fixed picture (Pablo, 2026-12-21).
 *
 * The slides are plain <img> children of the .tile that wraps them, so they
 * inherit the shared photo treatment in styles/home.module.css (absolute,
 * object-fit: cover, the desaturated frosted wash). The only thing this
 * component adds is which one is visible.
 *
 * alt is empty on every slide on purpose. The photos are decorative: the h1
 * next to them carries the message, and a rotating picture cannot have a
 * caption that stays true. With four stacked images a screen reader would
 * otherwise read four descriptions of a thing that is not the point.
 *
 * Motion is a preference, not a given: a visitor who asked their system for
 * less of it gets the first photo and no rotation at all.
 */

const FADE_MS = 1600;
const HOLD_MS = 6000;

export default function HeroCarousel({ slides, className = "", slideClass, activeClass }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return undefined;

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) return undefined;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, HOLD_MS + FADE_MS);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  return slides.map((slide, i) => (
    <img
      key={slide.src}
      src={slide.src}
      alt=""
      aria-hidden="true"
      // The first photo is what the visitor sees before anything else, so it
      // is fetched with the page; the rest can wait their turn.
      fetchPriority={i === 0 ? "high" : "low"}
      decoding="async"
      // Where the crop sits. The hero box is wider than it is tall, and on a
      // phone wider still, so a centred crop takes the heads off the photos
      // shot with the worker high in the frame. Each service page already
      // solved this for its own banner (PageBanner's bgPosition); the slides
      // reuse the same values rather than inventing new ones.
      style={slide.position ? { objectPosition: slide.position } : undefined}
      className={`${className} ${slideClass} ${i === index ? activeClass : ""}`.trim()}
    />
  ));
}
