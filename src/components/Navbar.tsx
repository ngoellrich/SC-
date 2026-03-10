"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import AnimatedLogo from "@/components/AnimatedLogo";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Pricing", href: "#pricing" },
];

export default function Navbar() {
  const { isSignedIn } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-[#E8E8E8]"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo — text only, gold */}
        <a href="/" className="flex items-center group">
          <AnimatedLogo darkConnect />
        </a>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm font-medium text-[#424242] hover:text-[#C49A2E] transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          {isSignedIn ? (
            <a
              href="/crm"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F4BA3E] text-[#1A1A1A] text-sm font-semibold shadow-md hover:bg-[#E0A82E] transition-colors"
            >
              Go to Dashboard
            </a>
          ) : (
            <>
              <a
                href="/sign-in"
                className="text-sm font-medium text-[#424242] hover:text-[#212121] transition-colors"
              >
                Sign in
              </a>
              <a
                href="/sign-up"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F4BA3E] text-[#1A1A1A] text-sm font-semibold shadow-md hover:bg-[#E0A82E] transition-colors"
              >
                Start Free Trial
              </a>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden bg-white border-b border-[#E8E8E8] px-6 pb-6 pt-2 shadow-lg"
          >
            <ul className="flex flex-col gap-4 mb-5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-base font-medium text-[#212121] hover:text-[#C49A2E] transition-colors"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={isSignedIn ? "/crm" : "/sign-up"}
              className="block w-full text-center py-3 rounded-xl bg-[#F4BA3E] text-[#1A1A1A] font-semibold hover:bg-[#E0A82E] transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {isSignedIn ? "Go to Dashboard" : "Start Free Trial"}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
