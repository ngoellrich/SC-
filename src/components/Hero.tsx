"use client";

import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, GitBranch, FileCheck } from "lucide-react";

const metrics = [
  { value: "+31%", label: "Avg close rate lift" },
  { value: "2.4×", label: "Faster to PTO" },
  { value: "$18k", label: "Avg profit/project recaptured" },
  { value: "< 5 min", label: "Proposal generation" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.55, ease: "easeOut" as const },
  }),
};

export default function Hero() {
  return (
    <section className="relative min-h-[100dvh] flex flex-col justify-center overflow-hidden bg-[#F7F4EF]">
      {/* Warm background gradient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[#F4BA3E]/12 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] bg-[#F4BA3E]/8 rounded-full blur-[100px]" />
      </div>

      {/* Subtle dot pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(circle, #D4B483 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 pt-32 pb-20">
        <div className="max-w-3xl">
          {/* Badge */}
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4BA3E]/15 border border-[#F4BA3E]/40 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#F4BA3E] animate-pulse" />
            <span className="text-xs font-semibold text-[#C49A2E] tracking-wide uppercase">
              Built for residential solar installers
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[#1A1A1A] leading-[1.05] tracking-tight mb-6"
            style={{ fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
          >
            Close more deals.{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #C49A2E 0%, #F4BA3E 50%, #E8A820 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Earn more profit.
            </span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="text-lg sm:text-xl text-[#5A5A5A] leading-relaxed mb-10 max-w-2xl"
          >
            Every deal from lead to PTO — pipeline, proposals, permitting, and profitability
            in one platform your whole team actually uses.
          </motion.p>

          {/* CTAs */}
          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="flex flex-col sm:flex-row gap-4"
          >
            <a
              href="#trial"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#F4BA3E] text-[#1A1A1A] font-semibold text-base shadow-lg shadow-[#F4BA3E]/30 hover:bg-[#E0A82E] transition-colors"
            >
              Start Free Trial
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-[#D4C5A0] text-[#424242] font-semibold text-base hover:bg-[#EDE9DF] transition-colors"
            >
              See How It Works
            </a>
          </motion.div>

          {/* Trust line */}
          <motion.p
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-5 text-sm text-[#9A9A9A]"
          >
            No credit card required · Free 14-day trial · Cancel anytime
          </motion.p>
        </div>

        {/* Metrics strip */}
        <motion.div
          custom={5}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E0D9CC] rounded-2xl overflow-hidden border border-[#E0D9CC]"
        >
          {metrics.map((m) => (
            <div
              key={m.label}
              className="bg-white px-6 py-5 flex flex-col gap-1"
            >
              <span
                className="text-3xl font-bold text-[#1A1A1A]"
                style={{ fontFamily: "var(--font-mono, 'IBM Plex Mono', monospace)" }}
              >
                {m.value}
              </span>
              <span className="text-xs text-[#8A8A8A] font-medium">{m.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Feature pills */}
        <motion.div
          custom={6}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mt-8 flex flex-wrap gap-3"
        >
          {[
            { icon: TrendingUp, text: "Real-time profitability" },
            { icon: GitBranch, text: "End-to-end pipeline" },
            { icon: FileCheck, text: "Automated permitting" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4BA3E]/10 border border-[#F4BA3E]/30 text-sm text-[#5A5A5A]"
            >
              <Icon className="w-3.5 h-3.5 text-[#C49A2E]" />
              {text}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
