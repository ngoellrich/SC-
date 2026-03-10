"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { DollarSign, Layers, FileStack, Check } from "lucide-react";

const features = [
  {
    icon: DollarSign,
    color: "#C49A2E",
    bgColor: "#F4BA3E",
    title: "Real-Time Project Profitability",
    description:
      "Live cost vs. revenue dashboards per project. See margin the moment a line item changes — no more end-of-month surprises.",
    bullets: [
      "Live cost-to-revenue ratio per deal",
      "Labor, materials & permit cost tracking",
      "Margin alerts before you break ground",
      "Exportable P&L per project or portfolio",
    ],
    tag: "Profitability",
  },
  {
    icon: Layers,
    color: "#8A6A1A",
    bgColor: "#F4BA3E",
    title: "End-to-End Pipeline Visibility",
    description:
      "See every deal from first knock to PTO in a single kanban. Nothing falls through the cracks when your whole team works from one board.",
    bullets: [
      "Lead → Site Survey → Proposal → Install → PTO",
      "Drag-and-drop stage management",
      "Auto-tasks triggered on stage move",
      "Team workload & capacity view",
    ],
    tag: "Pipeline",
  },
  {
    icon: FileStack,
    color: "#5A6A3A",
    bgColor: "#8DB87A",
    title: "Automated Permitting Tracking",
    description:
      "AHJ status, utility forms, and interconnection applications — tracked automatically so your coordinators stop chasing paper.",
    bullets: [
      "AHJ status badge per project",
      "Utility form & NEM docs organized",
      "Deadline reminders & escalation alerts",
      "Permit submission audit trail",
    ],
    tag: "Permitting",
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function Features() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <span className="inline-block text-xs font-semibold text-[#C49A2E] tracking-widest uppercase mb-3">
            What SolarConnect+ does
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#1A1A1A] leading-tight mb-4"
            style={{ fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
          >
            Three pillars that move your{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #C49A2E 0%, #F4BA3E 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              bottom line
            </span>
          </h2>
          <p className="text-lg text-[#5A5A5A]">
            Built by people who've sat in your installers' trucks. Every feature maps
            directly to margin, speed, or peace of mind.
          </p>
        </div>

        {/* Cards */}
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "show" : "hidden"}
          className="grid md:grid-cols-3 gap-6"
        >
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.tag}
                variants={cardVariants}
                className="group bg-[#FAFAFA] rounded-2xl p-8 border border-[#E8E3D8] flex flex-col hover:-translate-y-1 hover:shadow-lg hover:border-[#F4BA3E]/40 transition-all duration-300"
              >
                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                  style={{ backgroundColor: `${f.bgColor}20` }}
                >
                  <Icon className="w-6 h-6" style={{ color: f.color }} />
                </div>

                {/* Tag */}
                <span
                  className="text-xs font-bold tracking-widest uppercase mb-2"
                  style={{ color: f.color }}
                >
                  {f.tag}
                </span>

                {/* Title */}
                <h3 className="text-xl font-bold text-[#1A1A1A] leading-snug mb-3">
                  {f.title}
                </h3>

                {/* Description */}
                <p className="text-[#5A5A5A] text-sm leading-relaxed mb-6">
                  {f.description}
                </p>

                {/* Bullets */}
                <ul className="flex flex-col gap-2.5 mt-auto">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-[#424242]">
                      <Check
                        className="w-4 h-4 mt-0.5 shrink-0 text-[#C49A2E]"
                      />
                      {b}
                    </li>
                  ))}
                </ul>

                {/* Bottom accent border on hover */}
                <div
                  className="mt-6 h-0.5 w-0 group-hover:w-full rounded-full transition-all duration-500 bg-[#F4BA3E]"
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
