"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import {
  UserPlus,
  ClipboardList,
  FileText,
  PenLine,
  Building2,
  Wrench,
  Zap,
  BarChart3,
} from "lucide-react";

const steps = [
  { icon: UserPlus,     label: "Lead Captured",      desc: "Auto-create from web form, referral, or import" },
  { icon: ClipboardList,label: "Site Survey",        desc: "Assign survey, upload photos, log system specs" },
  { icon: FileText,     label: "Proposal Sent",      desc: "Generate branded PDF proposal in under 5 minutes" },
  { icon: PenLine,      label: "Contract Signed",    desc: "E-sign, deposit collected via Stripe" },
  { icon: Building2,    label: "Permitting",         desc: "AHJ & utility docs tracked to approval" },
  { icon: Wrench,       label: "Installation",       desc: "Schedule crew, log checklist, capture photos" },
  { icon: Zap,          label: "PTO",                desc: "Permission to Operate — utility final sign-off" },
  { icon: BarChart3,    label: "Monitoring Handoff", desc: "Connect monitoring account, close project profitably" },
];

export default function HowItWorks() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="how-it-works" className="py-24 bg-[#F0ECE4]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <span className="inline-block text-xs font-semibold text-[#C49A2E] tracking-widest uppercase mb-3">
            The complete workflow
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#1A1A1A] leading-tight mb-4"
            style={{ fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
          >
            Lead to PTO —{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #C49A2E 0%, #F4BA3E 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              nothing missed,
            </span>{" "}
            nothing manual
          </h2>
          <p className="text-lg text-[#5A5A5A]">
            8 stages. One platform. Your entire solar business, end-to-end.
          </p>
        </div>

        {/* Steps */}
        <div ref={ref} className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden lg:block absolute top-[2.25rem] left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F4BA3E]/40 to-transparent" />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 lg:gap-2">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: i * 0.07, duration: 0.4, ease: "easeOut" }}
                  className="flex flex-col items-center text-center gap-3 group"
                >
                  {/* Icon bubble */}
                  <div className="relative z-10 w-[2.75rem] h-[2.75rem] rounded-xl bg-white border border-[#E0D9CC] group-hover:border-[#F4BA3E]/60 group-hover:bg-[#F4BA3E]/8 transition-all duration-300 flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5 text-[#9A9A9A] group-hover:text-[#C49A2E] transition-colors duration-300" />
                  </div>

                  {/* Step number */}
                  <span
                    className="text-xs font-bold text-[#C49A2E]/70"
                    style={{ fontFamily: "var(--font-mono, monospace)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  {/* Label */}
                  <p className="text-sm font-semibold text-[#1A1A1A] leading-snug">
                    {step.label}
                  </p>

                  {/* Description */}
                  <p className="text-xs text-[#7A7A7A] leading-relaxed hidden lg:block">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom callout */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-[#F4BA3E]/10 border border-[#F4BA3E]/30"
        >
          <div>
            <p className="text-[#1A1A1A] font-semibold text-lg mb-1">
              Ready to run your whole business in one place?
            </p>
            <p className="text-[#7A7A7A] text-sm">
              Most teams are fully onboarded in under a day.
            </p>
          </div>
          <a
            href="#trial"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F4BA3E] text-[#1A1A1A] font-semibold text-sm shadow-md shadow-[#F4BA3E]/20 hover:bg-[#E0A82E] transition-colors"
          >
            Start Free Trial →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
