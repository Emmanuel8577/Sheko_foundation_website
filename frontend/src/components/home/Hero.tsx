"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "@/components/common/Button";

interface Campaign {
  id: string | number;
  slug?: string;
  title: string;
  description?: string;
  short_description?: string;
  caption?: string;
  image?: string;
}

interface Slide {
  id: string | number;
  image: string;
  title: React.ReactNode;
  subtitle: string;
  primaryButtonText: string;
  primaryButtonHref: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://shekokerjen-backend.onrender.com/api/v1";

const DEFAULT_SLIDES: Slide[] = [
  {
    id: "static-default",
    image: "/images/hero-bg.png",
    title: (
      <>
        Empowering Communities, <br className="hidden sm:inline" />
        <span className="text-brand-primary">Transforming Futures</span>
      </>
    ),
    subtitle:
      "Dedicated to humanitarian relief, healthcare, child welfare, and youth empowerment across vulnerable communities.",
    primaryButtonText: "Support Our Cause",
    primaryButtonHref: "/donate",
    secondaryButtonText: "Learn More",
    secondaryButtonHref: "/about",
  },
  {
    id: "fallback-every-home-deserves-love",
    image:
      "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557108/campaigns/gallery/gallery-7_b0qrk2.jpg",
    title: "Every Home Deserves Love",
    subtitle:
      "Supporting women, men, and children within our community by providing essential household and personal care items, promoting kindness, love, and community welfare.",
    primaryButtonText: "Learn More",
    primaryButtonHref: "/campaigns/every-home-deserves-love",
    secondaryButtonText: "Support Our Cause",
    secondaryButtonHref: "/donate",
  },
  {
    id: "fallback-Packing-and-sharing-relief-supplies",
    image:
      "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557105/campaigns/gallery-11_jktouk.jpg",
    title: "Packing and sharing relief supplies",
    subtitle:
      "Dedicated to humanitarian relief, healthcare, child welfare, and youth empowerment across vulnerable communities.",
    primaryButtonText: "Learn More",
    primaryButtonHref: "/campaigns/Packing-and-sharing-relief-supplies",
    secondaryButtonText: "Support Our Cause",
    secondaryButtonHref: "/donate",
  },
];

export default function Hero() {
  const [slides, setSlides] = useState<Slide[]>(DEFAULT_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = useCallback(() => {
    setSlides((prev) => {
      if (prev.length <= 1) return prev;
      setCurrentIndex((idx) => (idx - 1 + prev.length) % prev.length);
      return prev;
    });
  }, []);

  const goToNext = useCallback(() => {
    setSlides((prev) => {
      if (prev.length <= 1) return prev;
      setCurrentIndex((idx) => (idx + 1) % prev.length);
      return prev;
    });
  }, []);

  // Fetch last 2 campaigns on mount
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort("timeout");
    }, 4500);

    async function fetchLatestCampaigns() {
      try {
        const response = await fetch(`${API_BASE_URL}/campaigns/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          return;
        }

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          return;
        }

        const data = await response.json();
        const campaignsList = Array.isArray(data) ? data : data?.results || [];

        // Take the last 2 recently added campaigns
        const recentCampaigns = campaignsList.slice(-2);

        if (isMounted && recentCampaigns.length > 0) {
          const campaignSlides: Slide[] = recentCampaigns.map(
            (camp: Campaign) => ({
              id: camp.id,
              image: camp.image || "/images/hero-bg.png",
              title: camp.title,
              subtitle:
                camp.description ||
                camp.short_description ||
                camp.caption ||
                "Join us in making an impact through this active campaign.",
              primaryButtonText: "Learn More",
              primaryButtonHref: `/campaigns/${camp.slug || camp.id}`,
              secondaryButtonText: "Support Our Cause",
              secondaryButtonHref: "/donate",
            })
          );

          // Keep the static default slide first, then append live campaign slides
          setSlides([DEFAULT_SLIDES[0], ...campaignSlides]);
          setCurrentIndex(0);
        }
      } catch (err: unknown) {
        if (err === "timeout" || !isMounted) {
          return;
        }
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (process.env.NODE_ENV !== "production") {
          console.info("Hero campaigns API unreachable; using fallback slides.");
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }

    fetchLatestCampaigns();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort("unmount");
    };
  }, []);

  // Auto-scroll timer (6 seconds per slide)
  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const safeIndex = currentIndex < slides.length ? currentIndex : 0;
  const currentSlide = slides[safeIndex] || DEFAULT_SLIDES[0];

  return (
    <section className="relative w-full h-[85vh] min-h-[600px] max-h-[850px] flex items-center justify-center overflow-hidden bg-brand-darkText">
      {/* Background Image with AnimatePresence for smooth crossfade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 z-0"
        >
          <Image
            src={currentSlide.image}
            alt={
              typeof currentSlide.title === "string"
                ? currentSlide.title
                : "Sheko Kerjen Foundation Hero"
            }
            fill
            priority
            unoptimized
            className="object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Dark Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/60 to-black/40 z-10" />

      {/* Prev / Next Carousel Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Previous slide"
            className="hidden sm:flex items-center justify-center absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/20 backdrop-blur-sm transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="hidden sm:flex items-center justify-center absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/20 backdrop-blur-sm transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Foreground Text & Buttons */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight text-white drop-shadow-md">
              {currentSlide.title}
            </h1>

            <p className="mt-6 text-base sm:text-xl text-gray-200 max-w-3xl mx-auto font-medium drop-shadow line-clamp-3">
              {currentSlide.subtitle}
            </p>

            <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6">
              <Button
                href={currentSlide.primaryButtonHref}
                variant="primary"
                size="lg"
              >
                {currentSlide.primaryButtonText}
              </Button>
              {currentSlide.secondaryButtonText &&
                currentSlide.secondaryButtonHref && (
                  <Button
                    href={currentSlide.secondaryButtonHref}
                    variant="outline"
                    size="lg"
                  >
                    {currentSlide.secondaryButtonText}
                  </Button>
                )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Indicators / Dots */}
        {slides.length > 1 && (
          <div className="mt-10 flex justify-center items-center gap-2 z-30">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  safeIndex === idx
                    ? "w-8 bg-brand-primary"
                    : "w-2.5 bg-white/50 hover:bg-white"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}