"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "We closed 11 more deals last quarter using the same team size. The pipeline visibility alone paid for the subscription in week one.",
    name: "Marcus T.",
    title: "Owner, SunPath Solar",
    location: "Phoenix, AZ",
    size: "18-person team",
    stars: 5,
    initials: "MT",
    color: "#F4BA3E",
    textColor: "#1A1A1A",
  },
  {
    quote:
      "Permitting used to be a black hole. Now I can see exactly where every project stands with the AHJ and utility without chasing my coordinator.",
    name: "Priya L.",
    title: "Project Manager, Brightline Energy",
    location: "San Diego, CA",
    size: "12-person team",
    stars: 5,
    initials: "PL",
    color: "#C49A2E",
    textColor: "#1A1A1A",
  },
  {
    quote:
      "Our average time to PTO dropped from 94 days to 41 days. We didn't hire anyone new — we just stopped dropping the ball between stages.",
    name: "Derek H.",
    title: "CEO, Apex Solar Group",
    location: "Austin, TX",
    size: "27-person team",
    stars: 5,
    initials: "DH",
    color: "#8A7040",
    textColor: "#FFFFFF",
  },
];

const statsBanner = [
  { value: "540+", label: "Solar installers using SolarConnect+" },
  { value: "41 days", label: "Avg. time to PTO (vs 94 industry avg)" },
  { value: "$2.1M", label: "Margin recaptured by customers in beta" },
];

export default function Testimonials() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <span className="inline-block text-xs font-semibold text-[#C49A2E] tracking-widest uppercase mb-3">
            What installers say
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#1A1A1A] leading-tight mb-4"
            style={{ fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
          >
            Real numbers from{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #C49A2E 0%, #F4BA3E 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              real solar companies
            </span>
          </h2>
          <p className="text-lg text-[#5A5A5A]">
            We don't measure success in feature launches. We measure it in deals closed,
            days saved, and margin recovered.
          </p>
        </div>

        {/* Stats banner */}
        <div className="grid sm:grid-cols-3 gap-px bg-[#E0D9CC] rounded-2xl overflow-hidden mb-12">
          {statsBanner.map((s) => (
            <div key={s.label} className="bg-[#FAFAFA] px-8 py-6">
              <p
                className="text-3xl font-bold text-[#1A1A1A] mb-1"
                style={{ fontFamily: "var(--font-mono, 'IBM Plex Mono', monospace)" }}
              >
                {s.value}
              </p>
              <p className="text-sm text-[#7A7A7A]">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Testimonial cards */}
        <div ref={ref} className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1, duration: 0.5, ease: "easeOut" }}
              className="bg-[#FAFAFA] rounded-2xl p-8 border border-[#E8E3D8] flex flex-col hover:-translate-y-1 hover:shadow-md hover:border-[#F4BA3E]/40 transition-all duration-300"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-5">
                {Array.from({ length: t.stars }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-[#F4BA3E] text-[#F4BA3E]" />
                ))}
              </div>

              {/* Quote icon */}
              <Quote className="w-5 h-5 text-[#E0D9CC] mb-3" />

              {/* Quote text */}
              <p className="text-[#424242] text-base leading-relaxed flex-1 mb-7">
                "{t.quote}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                  style={{ backgroundColor: t.color, color: t.textColor }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1A1A1A]">{t.name}</p>
                  <p className="text-xs text-[#7A7A7A]">{t.title}</p>
                  <p className="text-xs text-[#9A9A9A]">
                    {t.location} · {t.size}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
