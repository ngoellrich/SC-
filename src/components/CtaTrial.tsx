"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const perks = [
  "14-day free trial, no credit card",
  "Full feature access from day one",
  "Onboarding call included",
  "Cancel any time, no questions",
];

export default function CtaTrial() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    window.location.href = `/sign-up?email=${encodeURIComponent(email)}`;
  }

  return (
    <section id="trial" className="py-24 bg-[#F0ECE4]">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative rounded-3xl overflow-hidden border border-[#F4BA3E]/30 bg-white p-10 sm:p-14 shadow-xl"
        >
          {/* Background glow */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#F4BA3E]/6 rounded-full blur-[100px]" />
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center gap-12">
            {/* Left — copy */}
            <div className="flex-1">
              <span className="inline-block text-xs font-semibold text-[#C49A2E] tracking-widest uppercase mb-4">
                Get started today
              </span>
              <h2 className="text-4xl sm:text-5xl font-bold text-[#1A1A1A] leading-tight mb-4"
                style={{ fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
              >
                Your competition is already
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg, #C49A2E 0%, #F4BA3E 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  closing faster.
                </span>
              </h2>
              <p className="text-[#5A5A5A] text-base leading-relaxed mb-8">
                Join 540+ solar installers who stopped losing deals to slow proposals,
                dropped balls, and invisible margin leaks.
              </p>

              <ul className="flex flex-col gap-3">
                {perks.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-sm text-[#424242]">
                    <CheckCircle2 className="w-4 h-4 text-[#C49A2E] shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right — form */}
            <div className="w-full lg:w-80 shrink-0">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center p-8 rounded-2xl bg-[#F4BA3E]/10 border border-[#F4BA3E]/30"
                >
                  <CheckCircle2 className="w-10 h-10 text-[#C49A2E] mx-auto mb-4" />
                  <p className="text-[#1A1A1A] font-semibold text-lg mb-2">You're in!</p>
                  <p className="text-[#7A7A7A] text-sm">
                    Check your inbox — your free trial access is on its way.
                  </p>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-4 p-8 rounded-2xl bg-[#FAFAFA] border border-[#E8E3D8]"
                >
                  <p className="text-[#1A1A1A] font-semibold text-base">
                    Start your free trial
                  </p>
                  <input
                    type="email"
                    required
                    placeholder="your@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0D9CC] text-[#1A1A1A] placeholder:text-[#ABABAB] text-sm focus:outline-none focus:border-[#F4BA3E]/60 focus:ring-1 focus:ring-[#F4BA3E]/30 transition"
                  />
                  <input
                    type="text"
                    placeholder="Company name"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-[#E0D9CC] text-[#1A1A1A] placeholder:text-[#ABABAB] text-sm focus:outline-none focus:border-[#F4BA3E]/60 focus:ring-1 focus:ring-[#F4BA3E]/30 transition"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#F4BA3E] text-[#1A1A1A] font-semibold text-sm shadow-md shadow-[#F4BA3E]/25 hover:bg-[#E0A82E] transition-colors"
                  >
                    Get Free Access
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-xs text-[#9A9A9A] text-center">
                    No credit card · 14-day trial · Cancel anytime
                  </p>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
