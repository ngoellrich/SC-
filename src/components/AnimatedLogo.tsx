"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const SESSION_KEY = "logo-animated";

export default function AnimatedLogo({ darkConnect = false }: { darkConnect?: boolean }) {
  const connectColor = darkConnect ? "#1C1C1C" : "currentColor";

  // Always start collapsed to match server render, then check sessionStorage client-side
  const [skip, setSkip] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const already = sessionStorage.getItem(SESSION_KEY) === "1";
    setSkip(already);
    sessionStorage.setItem(SESSION_KEY, "1");
    setReady(true);
  }, []);

  // Don't render anything until we know whether to animate — avoids flash
  if (!ready) {
    return (
      <span
        className="font-bold text-xl inline-flex items-baseline"
        style={{ letterSpacing: "-0.12em", fontFamily: "var(--font-heading, Manrope, sans-serif)", opacity: 0 }}
      >
        sc+
      </span>
    );
  }

  return (
    <motion.span
      className="font-bold text-xl inline-flex items-baseline overflow-hidden"
      style={{ letterSpacing: "-0.12em", fontFamily: "var(--font-heading, Manrope, sans-serif)" }}
      initial={{ opacity: skip ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: skip ? 0 : 0.2 }}
    >
      <span className="text-[#F4BA3E]">s</span>

      <motion.span
        className="text-[#F4BA3E] inline-block overflow-hidden whitespace-nowrap"
        initial={skip ? { width: "auto", opacity: 1 } : { width: 0, opacity: 0 }}
        animate={{ width: "auto", opacity: 1 }}
        transition={{ duration: 0.7, delay: skip ? 0 : 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        olar
      </motion.span>

      <span style={{ color: connectColor }}>c</span>

      <motion.span
        className="inline-block overflow-hidden whitespace-nowrap"
        style={{ color: connectColor }}
        initial={skip ? { width: "auto", opacity: 1 } : { width: 0, opacity: 0 }}
        animate={{ width: "auto", opacity: 1 }}
        transition={{ duration: 0.7, delay: skip ? 0 : 1.0, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        onnect
      </motion.span>

      <span className="text-[#F4BA3E]">+</span>
    </motion.span>
  );
}
