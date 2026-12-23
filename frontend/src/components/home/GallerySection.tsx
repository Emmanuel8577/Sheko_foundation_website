"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, Easing } from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";

// Explicit types for backend API response
interface GalleryImage {
  id: number | string;
  url: string;
  caption?: string;
  created_at: string;
}

interface CampaignAPIItem {
  id: number | string;
  title: string;
  slug: string;
  image?: string;
  created_at: string;
  gallery?: GalleryImage[];
}

type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  campaignSlug: string;
  campaignTitle: string;
  createdAt: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://shekokerjen-backend.onrender.com/api/v1";

const FALLBACK_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "fallback-gal-1",
    src: "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557108/campaigns/gallery/gallery-7_b0qrk2.jpg",
    alt: "Community outreach distribution",
    campaignSlug: "every-home-deserves-love",
    campaignTitle: "Every Home Deserves Love",
    createdAt: "2026-12-01T00:00:00Z",
  },
  {
    id: "fallback-gal-2",
    src: "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557107/campaigns/gallery/gallery-8_k7ozot.jpg",
    alt: "Essential household and personal care support",
    campaignSlug: "every-home-deserves-love",
    campaignTitle: "Every Home Deserves Love",
    createdAt: "2026-11-30T00:00:00Z",
  },
  {
    id: "fallback-gal-3",
    src: "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557107/campaigns/gallery/gallery-12_a2ixkv.jpg",
    alt: "Reaching families across the community",
    campaignSlug: "every-home-deserves-love",
    campaignTitle: "Every Home Deserves Love",
    createdAt: "2026-11-29T00:00:00Z",
  },
  {
    id: "fallback-gal-4",
    src: "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557105/campaigns/gallery/gallery-8_mmscgh.jpg",
    alt: "Volunteer coordination on site",
    campaignSlug: "every-home-deserves-love",
    campaignTitle: "Every Home Deserves Love",
    createdAt: "2026-11-28T00:00:00Z",
  },
  {
    id: "fallback-gal-5",
    src: "https://res.cloudinary.com/r5wloxm2/image/upload/v1791557105/campaigns/gallery-11_jktouk.jpg",
    alt: "Packing and sharing relief supplies",
    campaignSlug: "every-home-deserves-love",
    campaignTitle: "Every Home Deserves Love",
    createdAt: "2026-11-27T00:00:00Z",
  },
  {
    id: "fallback-gal-6",
    src: "https://res.cloudinary.com/r5wloxm2/image/upload/v1791556843/campaigns/gallery/gallery-4_mselyc.png",
    alt: "Outreach highlights",
    campaignSlug: "every-home-deserves-love",
    campaignTitle: "Every Home Deserves Love",
    createdAt: "2026-11-26T00:00:00Z",
  },
];

function getCampaignsEndpoint(baseUrl: string): string {
  const normalized = baseUrl.replace(/\/+$/, "");
  if (normalized.endsWith("/api/v1")) {
    return `${normalized}/campaigns/`;
  }
  return `${normalized}/api/v1/campaigns/`;
}

export default function GallerySection() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(
    FALLBACK_GALLERY_ITEMS,
  );

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort("timeout");
    }, 4500);

    async function fetchCampaignGallery() {
      const endpoint = getCampaignsEndpoint(API_BASE_URL);

      try {
        const response = await fetch(endpoint, {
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
        const campaigns: CampaignAPIItem[] = Array.isArray(data)
          ? data
          : data?.results || [];

        const allItems: GalleryItem[] = [];

        campaigns.forEach((campaign) => {
          const campaignImages: GalleryItem[] = [];

          // 1. Gather gallery inline images
          if (campaign.gallery && Array.isArray(campaign.gallery)) {
            campaign.gallery.forEach((img) => {
              if (img?.url) {
                campaignImages.push({
                  id: String(img.id),
                  src: img.url,
                  alt: img.caption || campaign.title,
                  campaignSlug: campaign.slug,
                  campaignTitle: campaign.title,
                  createdAt: img.created_at || campaign.created_at,
                });
              }
            });
          }

          // 2. Also consider the main campaign cover image
          if (campaign.image) {
            campaignImages.push({
              id: `${campaign.id}-cover`,
              src: campaign.image,
              alt: campaign.title,
              campaignSlug: campaign.slug,
              campaignTitle: campaign.title,
              createdAt: campaign.created_at,
            });
          }

          // Sort this campaign's images by recency (newest first) and take up to 2
          campaignImages.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );

          allItems.push(...campaignImages.slice(0, 2));
        });

        // Sort all selected images globally by recency (newest first)
        allItems.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        // Only replace fallback if live API returns at least one item
        if (isMounted && allItems.length > 0) {
          setGalleryItems(allItems.slice(0, 6));
        }
      } catch (error: unknown) {
        if (error === "timeout" || !isMounted) {
          return;
        }
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (process.env.NODE_ENV !== "production") {
          console.info("Gallery API unreachable; using fallback data.");
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }

    fetchCampaignGallery();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort("unmount");
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut" as Easing,
      },
    },
  };

  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
        >
          <span className="text-sm font-semibold text-[#8B72DE] uppercase tracking-widest block mb-2">
            Our Gallery
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#1F1B2D] tracking-tight">
            Moments of Impact
          </h2>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-16"
        >
          {galleryItems.map((item) => (
            <motion.div
              key={item.id}
              variants={itemVariants}
              className="group relative aspect-[4/3] rounded-3xl overflow-hidden bg-gray-100 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <Link
                href={`/campaigns/${item.campaignSlug}`}
                className="block w-full h-full relative"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  unoptimized
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />

                {/* Hover Overlay with Campaign Title */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <span className="text-[11px] font-extrabold text-[#8B72DE] uppercase tracking-wider mb-1">
                    View Campaign
                  </span>
                  <div className="flex items-center justify-between">
                    <h3 className="text-white font-bold text-sm sm:text-base line-clamp-1">
                      {item.campaignTitle}
                    </h3>
                    <div className="bg-white/20 backdrop-blur-md p-2 rounded-full text-white">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* View More Link / Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex justify-center"
        >
          <Link
            href="/campaigns"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#1F1B2D] text-white font-bold text-sm tracking-wide shadow-lg hover:bg-[#8B72DE] transition-all duration-300 group"
          >
            <span>View All Campaigns & Gallery</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}