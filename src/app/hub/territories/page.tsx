"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, MapPin, Search, Building2 } from "lucide-react";

const TERRITORY_DATA = [
  {
    name: "NorCal",
    color: "#FFB300",
    installers: ["ACDC"],
    counties: "Sacramento, Fresno, Modesto, Stockton, San Jose, San Francisco, Oakland and surrounding areas",
    desc: "Northern California territory served exclusively by ACDC.",
    zipRange: "929–961",
  },
  {
    name: "SoCal",
    color: "#3b82f6",
    installers: ["ACDC", "Sun Capital"],
    counties: "Los Angeles, San Diego, Orange County, Riverside, San Bernardino, Ventura and surrounding areas",
    desc: "Southern California territory served by both ACDC and Sun Capital.",
    zipRange: "900–928",
  },
];

function lookupZip(zip: string): { state: string; territory: string; installers: string[] } | null {
  const num = parseInt(zip, 10);
  if (isNaN(num) || zip.length !== 5) return null;
  if (num >= 900 && num <= 928) {
    return { state: "California", territory: "SoCal", installers: ["ACDC", "Sun Capital"] };
  }
  if (num >= 929 && num <= 961) {
    return { state: "California", territory: "NorCal", installers: ["ACDC"] };
  }
  return null;
}

export default function TerritoriesPage() {
  const [zip, setZip] = useState("");
  const [result, setResult] = useState<ReturnType<typeof lookupZip>>(null);
  const [searched, setSearched] = useState(false);

  function handleSearch() {
    setResult(lookupZip(zip));
    setSearched(true);
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/hub" className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
          <ChevronLeft className="w-5 h-5 text-gray-400" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white font-[family-name:var(--font-heading)]">
            Territories
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            View coverage areas and look up zip codes.
          </p>
        </div>
      </div>

      {/* Zip Code Lookup */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-4 h-4 text-gray-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white text-base">Zip Code Lookup</h2>
        </div>
        <div className="flex gap-3">
          <input
            value={zip}
            onChange={(e) => {
              setZip(e.target.value.replace(/\D/g, "").slice(0, 5));
              setSearched(false);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Enter a 5-digit zip code..."
            className="flex-1 max-w-xs px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
          />
          <button
            onClick={handleSearch}
            disabled={zip.length !== 5}
            className="px-5 py-2.5 rounded-xl bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C] text-sm font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            Look Up
          </button>
        </div>

        {searched && (
          <div className="mt-4">
            {result ? (
              <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-4 flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: TERRITORY_DATA.find((t) => t.name === result.territory)?.color + "20" }}
                >
                  <MapPin
                    className="w-5 h-5"
                    style={{ color: TERRITORY_DATA.find((t) => t.name === result.territory)?.color }}
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {zip} — {result.territory}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{result.state}</p>
                  <div className="flex gap-2 mt-2">
                    {result.installers.map((inst) => (
                      <span
                        key={inst}
                        className="px-2.5 py-0.5 rounded-lg bg-[#FFB300]/10 text-[#FFB300] text-xs font-semibold"
                      >
                        {inst}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl p-4 text-sm text-red-600 dark:text-red-400">
                No territory found for zip code <span className="font-mono font-semibold">{zip}</span>.
                Currently only California zip codes (900–961) are supported.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Territory Cards */}
      <div className="grid grid-cols-2 gap-6">
        {TERRITORY_DATA.map((t) => (
          <div
            key={t.name}
            className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden"
          >
            {/* Color bar */}
            <div className="h-2" style={{ backgroundColor: t.color }} />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: t.color + "20" }}
                >
                  <MapPin className="w-5 h-5" style={{ color: t.color }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t.name}</h3>
                  <p className="text-xs text-gray-500">Zip codes: {t.zipRange}</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{t.desc}</p>

              <div className="mb-4">
                <p className="text-xs text-gray-500 font-semibold mb-1">Counties & Areas</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{t.counties}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500 font-semibold mb-2">Installers</p>
                <div className="flex gap-2">
                  {t.installers.map((inst) => (
                    <div
                      key={inst}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-[#30363D]"
                    >
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{inst}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
