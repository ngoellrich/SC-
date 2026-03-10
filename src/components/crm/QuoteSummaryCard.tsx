"use client";

import { Zap, Sun, DollarSign, Battery, Wrench } from "lucide-react";
import { fmt$, fmtPPW } from "@/lib/hub/format";
import type { SavedQuote } from "@/lib/hub/types";

interface QuoteSummaryCardProps {
  quote: SavedQuote;
  onViewQuote?: () => void;
}

export default function QuoteSummaryCard({ quote, onViewQuote }: QuoteSummaryCardProps) {
  return (
    <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">
          Quote Summary
        </p>
        <span className="text-[10px] font-mono text-gray-400">{quote.display_id}</span>
      </div>

      <div className="space-y-3">
        {quote.system_size_kw > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#FFB300]" />
              <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">System Size</span>
            </div>
            <span className="font-mono text-xs font-semibold text-[#FFB300]">
              {quote.system_size_kw.toFixed(2)} kW
            </span>
          </div>
        )}

        {quote.numPanels > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-3.5 h-3.5 text-orange-400" />
              <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">
                {quote.numPanels}x {quote.panel}
              </span>
            </div>
          </div>
        )}

        {quote.battery && quote.numBatteries > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Battery className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">
                {quote.numBatteries}x {quote.battery}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="w-3.5 h-3.5 text-[#2E7D32]" />
            <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">Total Price</span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#2E7D32]">
            {fmt$(quote.total_price)}
          </span>
        </div>

        {quote.ppw > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">Eff. PPW</span>
            </div>
            <span className="font-mono text-xs font-semibold text-gray-600 dark:text-gray-300">
              {fmtPPW(quote.ppw)}
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-white/[0.06]">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-gray-400">{quote.installer}</span>
          <span className="text-gray-400">{quote.projectType}</span>
        </div>
        {quote.financeType && (
          <span className="text-[11px] text-gray-400">{quote.financeType}</span>
        )}
      </div>

      {onViewQuote && (
        <button
          onClick={onViewQuote}
          className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#FFB300]/10 text-[#FFB300] text-xs font-semibold hover:bg-[#FFB300]/20 transition-colors"
        >
          View / Edit Quote
        </button>
      )}
    </div>
  );
}
