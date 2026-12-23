"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion, Variants, Easing } from "framer-motion";
import { User } from "lucide-react";

interface TeamMember {
  id: string;
  full_name: string;
  role: string;
  bio?: string;
  image?: string;
  phone?: string;
  email?: string;
  order?: number;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://shekokerjen-backend.onrender.com/api/v1";

const FALLBACK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "fallback-1",
    full_name: "Abdulrahim Ibrahim Nuhu",
    role: "Women, Youth & Education Development Officer",
    bio: "Responsible for coordinating the empowerment of women, youth development, and educational opportunities. Works to create opportunities for growth, learning, and a better future for women and young people.",
    phone: "08149069610",
    email: "abdulrahimnuhu50@gmail.com",
    image: "https://res.cloudinary.com/r5wloxm2/image/upload/v1797689321/team/WhatsApp_Image_2026-12-16_at_3.22.38_PM_li9d4g.jpg",
    order: 1,
  },
  {
    id: "fallback-2",
    full_name: "Ifunanya Princess Obiekezie",
    role: "HR/Program Director",
    bio: "Oversees programme implementation, human resource management, staff coordination and organisational development to ensure effective operations and impactful service delivery.",
    phone: "07036489227",
    email: "pifyobi@gmail.com",
    image: "https://res.cloudinary.com/r5wloxm2/image/upload/v1797026564/team/WhatsApp_Image_2026-12-01_at_6.15.22_PM_coprqk.jpg",
    order: 2,
  },
  {
    id: "fallback-3",
    full_name: "Waziri Judith",
    role: "Secretary/Fin Secretary",
    bio: "Handles the foundation’s administration, communication, coordination and documentation, ensuring effective meetings and programme delivery. Keeps financial records and tracks income and expenditure.",
    phone: "07011485452",
    email: "judithwaziri@gmail.com",
    image: "https://res.cloudinary.com/r5wloxm2/image/upload/v1797026459/team/Judith_pic_mz4dxh.jpg",
    order: 3,
  },
];

export default function TeamSection() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(
    FALLBACK_TEAM_MEMBERS
  );

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort("timeout");
    }, 4500);

    async function fetchTeamMembers() {
      try {
        const response = await fetch(`${API_BASE_URL}/team-members/`, {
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
        const membersList = Array.isArray(data) ? data : data?.results || [];

        if (isMounted && membersList.length > 0) {
          setTeamMembers(membersList);
        }
      } catch (err: unknown) {
        // Silently keep fallback data on unmount, timeout, or network reset
        if (err === "timeout" || !isMounted) {
          return;
        }
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (process.env.NODE_ENV !== "production") {
          console.info("Team API unreachable; using fallback data.");
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }

    fetchTeamMembers();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort("unmount");
    };
  }, []);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: "easeOut" as Easing,
      },
    },
  };

  return (
    <section className="bg-gray-50/60 py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-xl mx-auto mb-12 lg:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1F1B2D] tracking-tight">
            Our team
          </h2>
          <p className="mt-3 text-sm sm:text-base text-gray-600 font-medium">
            Meet the dedicated individuals driving our mission and making a
            lasting impact in our communities.
          </p>
        </motion.div>

        {/* Team Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {teamMembers.map((member) => (
            <motion.div
              key={member.id}
              variants={itemVariants}
              className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 flex flex-col items-center"
            >
              {/* Compact Avatar */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden mb-4 flex-shrink-0 bg-purple-50 flex items-center justify-center border border-purple-100 shadow-inner">
                {member.image ? (
                  <Image
                    src={member.image}
                    alt={member.full_name}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 640px) 96px, 112px"
                  />
                ) : (
                  <User className="w-10 h-10 text-[#8C76E5]" />
                )}
              </div>

              {/* 1. Name First */}
              <h3 className="text-lg sm:text-xl font-bold text-[#1F1B2D] tracking-tight mb-1">
                {member.full_name}
              </h3>

              {/* 2. Role Second */}
              <span className="text-xs font-semibold text-purple-600 uppercase tracking-wider block mb-3">
                {member.role}
              </span>

              {/* 3. Bio */}
              {member.bio && (
                <p className="text-gray-600 text-xs sm:text-sm font-normal leading-relaxed line-clamp-3">
                  {member.bio}
                </p>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}