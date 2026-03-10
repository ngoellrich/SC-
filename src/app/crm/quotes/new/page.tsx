"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Zap,
  Sun,
  DollarSign,
  TrendingUp,
  FileText,
  ChevronDown,
  Info,
  Send,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface LineItem {
  id: string;
  category: string;
  description: string;
  qty: number;
  unitPrice: number;
}

// ─── Constants (from DB in production) ───────────────────────────────────────

const PANEL_OPTIONS = [
  { label: "REC Alpha Pure 430W", wattage: 430, costPer: 220 },
  { label: "Maxeon 6 AC 425W", wattage: 425, costPer: 235 },
  { label: "Jinko Tiger Neo 410W", wattage: 410, costPer: 195 },
  { label: "Q.PEAK DUO BLK ML-G10+ 400W", wattage: 400, costPer: 185 },
];

const INVERTER_OPTIONS = [
  { label: "Enphase IQ8+ Microinverter", costPer: 210 },
  { label: "Enphase IQ8M Microinverter", costPer: 240 },
  { label: "SolarEdge HD-Wave 10kW", costPer: 1_800 },
  { label: "SolarEdge HD-Wave 7.6kW", costPer: 1_550 },
];

const FINANCING_OPTIONS = [
  { label: "Cash", desc: "Full upfront payment" },
  { label: "Loan — 2.99% APR / 25yr", desc: "Low-APR solar loan" },
  { label: "Loan — 4.99% APR / 20yr", desc: "Standard solar loan" },
  { label: "PPA — $0.089/kWh", desc: "Power Purchase Agreement" },
  { label: "Lease — $89/mo", desc: "Fixed monthly lease" },
];

const ITC_RATE = 0.30;
const DEGRADATION_RATE = 0.005; // 0.5%/yr — from config in production

// ─── Helpers ─────────────────────────────────────────────────────────────────

function calcAnnualKwh(kw: number, sunHours = 5.2, tsf = 0.92) {
  return Math.round(kw * sunHours * 365 * tsf);
}

function calcLifetimeProduction(annualKwh: number, years = 25) {
  let total = 0;
  for (let y = 0; y < years; y++) {
    total += annualKwh * Math.pow(1 - DEGRADATION_RATE, y);
  }
  return Math.round(total);
}

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function QuoteBuilderPage() {
  const [panels, setPanels] = useState(24);
  const [panelOption, setPanelOption] = useState(0);
  const [inverterOption, setInverterOption] = useState(0);
  const [financing, setFinancing] = useState(0);
  const [utilityRate, setUtilityRate] = useState(0.28); // $/kWh — from utility config
  const [sunHours, setSunHours] = useState(5.2);
  const [includeStorage, setIncludeStorage] = useState(false);

  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: uid(), category: "Labor", description: "Installation labor (3-person crew)", qty: 1, unitPrice: 3_200 },
    { id: uid(), category: "Permit", description: "Permit & interconnection fees", qty: 1, unitPrice: 650 },
    { id: uid(), category: "Materials", description: "Racking system & hardware", qty: 1, unitPrice: 980 },
    { id: uid(), category: "Materials", description: "Conduit, wiring, disconnects", qty: 1, unitPrice: 420 },
  ]);

  // Derived calcs
  const panel = PANEL_OPTIONS[panelOption];
  const inverter = INVERTER_OPTIONS[inverterOption];
  const systemKw = (panels * panel.wattage) / 1000;
  const annualKwh = calcAnnualKwh(systemKw, sunHours);
  const lifetimeKwh = calcLifetimeProduction(annualKwh);
  const annualSavings = Math.round(annualKwh * utilityRate);
  const lifetimeSavings = Math.round(lifetimeKwh * utilityRate);

  const panelCost = panels * panel.costPer;
  const inverterCost = panels * inverter.costPer; // microinverter: 1 per panel
  const storageCost = includeStorage ? 9_800 : 0; // Powerwall 3 placeholder
  const lineItemCost = lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0);
  const grossPrice = panelCost + inverterCost + storageCost + lineItemCost;
  const itcCredit = Math.round(grossPrice * ITC_RATE);
  const afterItcPrice = grossPrice - itcCredit;
  const paybackYears = (afterItcPrice / annualSavings).toFixed(1);
  const roi25yr = (((lifetimeSavings - afterItcPrice) / afterItcPrice) * 100).toFixed(1);
  const pricePerWatt = (grossPrice / (systemKw * 1000)).toFixed(2);

  function updateItem(id: string, field: keyof LineItem, val: string | number) {
    setLineItems((prev) =>
      prev.map((li) => (li.id === id ? { ...li, [field]: val } : li))
    );
  }

  function removeItem(id: string) {
    setLineItems((prev) => prev.filter((li) => li.id !== id));
  }

  function addItem() {
    setLineItems((prev) => [
      ...prev,
      { id: uid(), category: "Other", description: "", qty: 1, unitPrice: 0 },
    ]);
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Bar */}
      <div className="px-6 py-4 border-b border-white/[0.06] shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/crm/leads/opp-001" className="text-[#616161] hover:text-white transition-colors flex items-center gap-1.5 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Chen Residence
          </Link>
          <span className="text-[#2A2A2A]">/</span>
          <span className="text-white text-sm font-semibold">Quote Builder</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-[#9E9E9E] text-sm hover:bg-white/[0.08] transition-colors">
            Save Draft
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#00C853] text-black text-sm font-bold hover:bg-[#00A040] transition-colors">
            <Send className="w-4 h-4" />
            Generate & Send PDF
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6 grid grid-cols-3 gap-6">

          {/* LEFT COL — Config */}
          <div className="col-span-2 space-y-5">

            {/* System Sizing */}
            <section className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-5">
              <h2 className="text-white font-heading font-bold text-base mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#FFEB3B]" />
                System Sizing
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {/* Panel count */}
                <div>
                  <label className="text-[#9E9E9E] text-xs mb-1.5 block">Number of Panels</label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPanels((p) => Math.max(1, p - 1))}
                      className="w-8 h-8 rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.1] transition-colors"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={panels}
                      onChange={(e) => setPanels(Number(e.target.value))}
                      className="w-16 text-center font-mono text-white bg-white/[0.06] border border-white/[0.08] rounded-lg py-1.5 text-sm focus:outline-none focus:border-[#00C853]/50"
                    />
                    <button
                      onClick={() => setPanels((p) => p + 1)}
                      className="w-8 h-8 rounded-lg bg-white/[0.06] text-white hover:bg-white/[0.1] transition-colors"
                    >
                      +
                    </button>
                    <span className="text-[#616161] text-xs">=</span>
                    <span className="font-mono text-[#FFEB3B] font-bold">{systemKw.toFixed(2)} kW</span>
                  </div>
                </div>

                {/* Panel model */}
                <div>
                  <label className="text-[#9E9E9E] text-xs mb-1.5 block">Panel Model</label>
                  <div className="relative">
                    <select
                      value={panelOption}
                      onChange={(e) => setPanelOption(Number(e.target.value))}
                      className="w-full appearance-none bg-white/[0.06] border border-white/[0.08] text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#00C853]/50 pr-8"
                    >
                      {PANEL_OPTIONS.map((p, i) => (
                        <option key={i} value={i} style={{ background: "#1a1a1a" }}>{p.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#616161] pointer-events-none" />
                  </div>
                </div>

                {/* Inverter */}
                <div>
                  <label className="text-[#9E9E9E] text-xs mb-1.5 block">Inverter</label>
                  <div className="relative">
                    <select
                      value={inverterOption}
                      onChange={(e) => setInverterOption(Number(e.target.value))}
                      className="w-full appearance-none bg-white/[0.06] border border-white/[0.08] text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#00C853]/50 pr-8"
                    >
                      {INVERTER_OPTIONS.map((inv, i) => (
                        <option key={i} value={i} style={{ background: "#1a1a1a" }}>{inv.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#616161] pointer-events-none" />
                  </div>
                </div>

                {/* Sun hours */}
                <div>
                  <label className="text-[#9E9E9E] text-xs mb-1.5 flex items-center gap-1">
                    Peak Sun Hours / Day
                    <Info className="w-3 h-3 text-[#424242]" />
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={sunHours}
                    onChange={(e) => setSunHours(Number(e.target.value))}
                    className="w-full bg-white/[0.06] border border-white/[0.08] text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#00C853]/50 font-mono"
                  />
                </div>

                {/* Utility rate */}
                <div>
                  <label className="text-[#9E9E9E] text-xs mb-1.5 flex items-center gap-1">
                    Utility Rate ($/kWh)
                    <Info className="w-3 h-3 text-[#424242]" />
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={utilityRate}
                    onChange={(e) => setUtilityRate(Number(e.target.value))}
                    className="w-full bg-white/[0.06] border border-white/[0.08] text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-[#00C853]/50 font-mono"
                  />
                </div>

                {/* Battery storage */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIncludeStorage((v) => !v)}
                    className={`w-10 h-5 rounded-full transition-colors relative ${includeStorage ? "bg-[#00C853]" : "bg-white/[0.1]"}`}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${includeStorage ? "left-5" : "left-0.5"}`} />
                  </button>
                  <span className="text-[#9E9E9E] text-sm">Add Tesla Powerwall 3 (+$9,800)</span>
                </div>
              </div>
            </section>

            {/* Line Items */}
            <section className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-5">
              <h2 className="text-white font-heading font-bold text-base mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                Line Items
              </h2>

              {/* Header */}
              <div className="grid grid-cols-12 gap-2 mb-2 px-2">
                <span className="col-span-2 text-[#616161] text-[10px] uppercase tracking-wide">Category</span>
                <span className="col-span-5 text-[#616161] text-[10px] uppercase tracking-wide">Description</span>
                <span className="col-span-1 text-[#616161] text-[10px] uppercase tracking-wide text-center">Qty</span>
                <span className="col-span-2 text-[#616161] text-[10px] uppercase tracking-wide text-right">Unit Price</span>
                <span className="col-span-2 text-[#616161] text-[10px] uppercase tracking-wide text-right">Total</span>
              </div>

              {/* Equipment rows (non-editable) */}
              {[
                { cat: "Equipment", desc: `${panels}× ${panel.label}`, qty: 1, total: panelCost },
                { cat: "Equipment", desc: `${panels}× ${inverter.label}`, qty: 1, total: inverterCost },
                ...(includeStorage ? [{ cat: "Storage", desc: "Tesla Powerwall 3", qty: 1, total: storageCost }] : []),
              ].map((row, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 px-2 py-2 rounded-lg bg-white/[0.02] mb-1">
                  <span className="col-span-2 text-[#616161] text-xs">{row.cat}</span>
                  <span className="col-span-5 text-[#9E9E9E] text-xs">{row.desc}</span>
                  <span className="col-span-1 font-mono text-xs text-[#9E9E9E] text-center">{row.qty}</span>
                  <span className="col-span-2 font-mono text-xs text-[#9E9E9E] text-right">—</span>
                  <span className="col-span-2 font-mono text-xs text-white text-right">${row.total.toLocaleString()}</span>
                </div>
              ))}

              {/* Editable line items */}
              {lineItems.map((li) => (
                <div key={li.id} className="grid grid-cols-12 gap-2 px-2 py-1.5 mb-1 group">
                  <input
                    value={li.category}
                    onChange={(e) => updateItem(li.id, "category", e.target.value)}
                    className="col-span-2 bg-white/[0.04] border border-white/[0.06] rounded text-xs text-white px-2 py-1 focus:outline-none focus:border-[#00C853]/50"
                  />
                  <input
                    value={li.description}
                    onChange={(e) => updateItem(li.id, "description", e.target.value)}
                    placeholder="Description…"
                    className="col-span-5 bg-white/[0.04] border border-white/[0.06] rounded text-xs text-white px-2 py-1 focus:outline-none focus:border-[#00C853]/50 placeholder-[#424242]"
                  />
                  <input
                    type="number"
                    value={li.qty}
                    onChange={(e) => updateItem(li.id, "qty", Number(e.target.value))}
                    className="col-span-1 bg-white/[0.04] border border-white/[0.06] rounded text-xs text-white px-2 py-1 text-center focus:outline-none focus:border-[#00C853]/50 font-mono"
                  />
                  <input
                    type="number"
                    value={li.unitPrice}
                    onChange={(e) => updateItem(li.id, "unitPrice", Number(e.target.value))}
                    className="col-span-2 bg-white/[0.04] border border-white/[0.06] rounded text-xs text-white px-2 py-1 text-right focus:outline-none focus:border-[#00C853]/50 font-mono"
                  />
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <span className="font-mono text-xs text-white">${(li.qty * li.unitPrice).toLocaleString()}</span>
                    <button
                      onClick={() => removeItem(li.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#616161] hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={addItem}
                className="flex items-center gap-2 text-[#616161] hover:text-white text-xs transition-colors mt-2 ml-2"
              >
                <Plus className="w-3.5 h-3.5" />
                Add line item
              </button>
            </section>

            {/* Financing */}
            <section className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-5">
              <h2 className="text-white font-heading font-bold text-base mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#00C853]" />
                Financing Option
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {FINANCING_OPTIONS.map((f, i) => (
                  <button
                    key={i}
                    onClick={() => setFinancing(i)}
                    className={`text-left px-3 py-2.5 rounded-lg border transition-all ${
                      financing === i
                        ? "border-[#00C853] bg-[#00C853]/10 text-white"
                        : "border-white/[0.06] bg-white/[0.03] text-[#9E9E9E] hover:border-white/20"
                    }`}
                  >
                    <p className="text-xs font-semibold">{f.label}</p>
                    <p className="text-[11px] mt-0.5 opacity-70">{f.desc}</p>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COL — Live Summary */}
          <div className="space-y-4">
            {/* Pricing summary */}
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-5 sticky top-0">
              <h3 className="text-white font-heading font-bold text-sm mb-4">Quote Summary</h3>

              {/* System stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { icon: Zap, label: "System Size", val: `${systemKw.toFixed(2)} kW`, color: "text-[#FFEB3B]" },
                  { icon: Sun, label: "Annual kWh", val: annualKwh.toLocaleString(), color: "text-orange-400" },
                  { icon: DollarSign, label: "Yr 1 Savings", val: `$${annualSavings.toLocaleString()}`, color: "text-[#00C853]" },
                  { icon: TrendingUp, label: "$/Watt", val: `$${pricePerWatt}`, color: "text-blue-400" },
                ].map(({ icon: Icon, label, val, color }) => (
                  <div key={label} className="bg-white/[0.03] rounded-lg p-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Icon className={`w-3 h-3 ${color}`} />
                      <span className="text-[#616161] text-[10px]">{label}</span>
                    </div>
                    <span className={`font-mono text-sm font-bold ${color}`}>{val}</span>
                  </div>
                ))}
              </div>

              {/* Price breakdown */}
              <div className="space-y-2 border-t border-white/[0.06] pt-4">
                {[
                  { label: "Equipment", val: panelCost + inverterCost + storageCost },
                  { label: "Labor & Permits", val: lineItemCost },
                ].map(({ label, val }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-[#9E9E9E] text-xs">{label}</span>
                    <span className="font-mono text-xs text-white">${val.toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-white/[0.04] pt-2">
                  <span className="text-[#9E9E9E] text-xs font-semibold">Gross Total</span>
                  <span className="font-mono text-sm text-white font-bold">${grossPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#00C853] text-xs">ITC Credit (30%)</span>
                  <span className="font-mono text-xs text-[#00C853]">−${itcCredit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between bg-[#00C853]/10 rounded-lg p-2.5 mt-1">
                  <span className="text-[#00C853] text-sm font-bold">After ITC</span>
                  <span className="font-mono text-lg text-[#00C853] font-bold">${afterItcPrice.toLocaleString()}</span>
                </div>
              </div>

              {/* ROI */}
              <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                <div className="flex justify-between">
                  <span className="text-[#9E9E9E] text-xs">Payback Period</span>
                  <span className="font-mono text-xs text-white">{paybackYears} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9E9E9E] text-xs">25-yr Lifetime Production</span>
                  <span className="font-mono text-xs text-white">{(lifetimeKwh / 1000).toFixed(0)}k kWh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9E9E9E] text-xs">25-yr Savings</span>
                  <span className="font-mono text-xs text-[#00C853]">${lifetimeSavings.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9E9E9E] text-xs">25-yr ROI</span>
                  <span className="font-mono text-xs text-[#00C853] font-bold">{roi25yr}%</span>
                </div>
              </div>

              {/* Action */}
              <button className="mt-5 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#00C853] text-black font-bold text-sm hover:bg-[#00A040] transition-colors">
                <Send className="w-4 h-4" />
                Generate PDF & Send to Client
              </button>
              <button className="mt-2 w-full py-2 rounded-xl border border-white/[0.08] text-[#9E9E9E] text-sm hover:bg-white/[0.04] transition-colors">
                Save as Draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
