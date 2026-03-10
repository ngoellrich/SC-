"use client";

import { useState } from "react";
import { ArrowLeft, BookOpen, ChevronDown } from "lucide-react";
import { KB_CATEGORIES } from "@/lib/hub/mock-data";

const CATEGORY_ICONS: Record<string, string> = {
  inst: "\uD83D\uDC77",
  fin: "\uD83C\uDFE6",
  prog: "\uD83C\uDFAF",
};

export default function KnowledgePage() {
  const [view, setView] = useState("home");
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const active = KB_CATEGORIES.find((c) => c.id === view);

  return (
    <div className="p-6 max-w-[1100px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-7">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FFB300] to-[#3b82f6] flex items-center justify-center">
          <BookOpen className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">
            Knowledge Base
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Everything you need to know about selling SolarConnect.
          </p>
        </div>
      </div>

      {view === "home" ? (
        <>
          {/* Highlight Section */}
          <div className="grid grid-cols-3 gap-5 mb-8">
            <div
              className="col-span-2 rounded-2xl overflow-hidden relative min-h-[240px] cursor-pointer bg-gradient-to-t from-black/80 via-black/30 to-transparent bg-gray-800"
              onClick={() => { setView("programs"); setActiveCard("NEM 3.0 (California)"); }}
            >
              <div className="absolute bottom-0 left-0 p-6 w-full">
                <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-md text-white text-xs font-semibold mb-3">
                  FEATURED
                </span>
                <h3 className="text-white text-xl font-bold mb-2">NEM 3.0: What you need to know</h3>
                <p className="text-white/80 text-sm leading-relaxed max-w-[90%]">
                  A complete guide to navigating the new California solar billing structure and why battery storage is essential.
                </p>
              </div>
            </div>

            <div
              className="rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-6 flex flex-col justify-center cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setView("finance")}
            >
              <div className="w-10 h-10 rounded-xl bg-[#3b82f6] text-white flex items-center justify-center mb-4 text-lg">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
              </div>
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-300 mb-2">Finance Multipliers</h3>
              <p className="text-sm text-blue-600 dark:text-blue-400 leading-relaxed">
                Updated rates for Q3. See how Goodleap and Concert Finance compare.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-8">
            {/* Categories */}
            <div className="col-span-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Browse by Category</h2>
              <div className="grid grid-cols-2 gap-4">
                {KB_CATEGORIES.map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => { setView(cat.id); setActiveCard(null); }}
                    className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] p-5 cursor-pointer hover:-translate-y-0.5 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                        style={{ backgroundColor: cat.color + "15" }}
                      >
                        {CATEGORY_ICONS[cat.icon] || cat.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">{cat.title}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {cat.items.length} Articles
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Articles */}
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">Recently Updated</h2>
              <div className="flex flex-col gap-4">
                {[
                  { t: "ACDC Power Floor Pricing", d: "2 days ago" },
                  { t: "Federal ITC Form 5695", d: "1 week ago" },
                  { t: "Sunrun PPA Adders", d: "2 weeks ago" },
                ].map((art, i) => (
                  <div
                    key={i}
                    className={`cursor-pointer hover:opacity-70 transition-opacity ${
                      i !== 2 ? "pb-4 border-b border-gray-200 dark:border-[#30363D]" : ""
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-900 dark:text-white leading-snug mb-1.5">
                      {art.t}
                    </p>
                    <p className="text-xs text-gray-400">{art.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <button
            onClick={() => { setView("home"); setActiveCard(null); }}
            className="mb-6 px-3 py-2 rounded-lg bg-[#FFB300]/10 text-[#FFB300] text-sm font-semibold hover:bg-[#FFB300]/20 transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Overview
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{ backgroundColor: active!.color + "15" }}
            >
              {CATEGORY_ICONS[active!.icon] || active!.icon}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{active!.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{active!.desc}</p>
            </div>
          </div>

          <div className="space-y-3">
            {active!.items.map((item) => {
              const isOpen = activeCard === item.name;
              return (
                <div
                  key={item.name}
                  onClick={() => setActiveCard(isOpen ? null : item.name)}
                  className={`bg-white dark:bg-[#161B22] rounded-2xl border cursor-pointer transition-all ${
                    isOpen
                      ? "border-gray-300 dark:border-gray-500 shadow-md"
                      : "border-gray-200 dark:border-[#30363D] hover:shadow-sm"
                  } p-5`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <h3 className="font-bold text-gray-900 dark:text-white">{item.name}</h3>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded"
                        style={{ color: active!.color, backgroundColor: active!.color + "10" }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </div>

                  {isOpen && (
                    <div className="mt-5 pt-5 border-t border-gray-200 dark:border-[#30363D] grid grid-cols-2 gap-6">
                      {item.sections.map((s) => (
                        <div key={s.h}>
                          <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                            {s.h}
                          </p>
                          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            {s.c}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
