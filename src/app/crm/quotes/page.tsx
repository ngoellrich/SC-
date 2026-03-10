"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Search,
  ChevronDown,
  Zap,
  Battery,
  Cpu,
  DollarSign,
  TrendingUp,
  Sun,
  CheckCircle2,
  Plus,
  Minus,
  Info,
  PenLine,
  User,
  FileText,
  ArrowRight,
} from "lucide-react";

// ─── Constants (from DB / tenant config in production) ────────────────────────

const ITC_RATE = 0.30;
const DEGRADATION_RATE_PER_YR = 0.005;
const DEFAULT_PEAK_SUN_HRS = 5.2;
const DEFAULT_TSF = 0.92; // temperature & system factor

// ─── Types ────────────────────────────────────────────────────────────────────

interface Lead {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  stage: string;
  monthlyBill: number;
}

interface SolarPanel {
  id: string;
  model: string;
  manufacturer: string;
  wattage: number;
  efficiency: number;
  costPer: number;
  warranty: number;
}

interface Battery {
  id: string;
  model: string;
  manufacturer: string;
  capacityKwh: number;
  powerKw: number;
  costPer: number;
  warranty: number;
}

interface Inverter {
  id: string;
  model: string;
  manufacturer: string;
  type: "microinverter" | "string" | "hybrid";
  maxPowerW: number;
  costPer: number;
  warranty: number;
}

// ─── Mock Data (replace with DB queries in production) ────────────────────────

const LEADS: Lead[] = [
  { id: "opp-001", name: "Sarah & Mike Chen",   address: "4821 Sun Ridge Dr, San Jose, CA 95123",      phone: "+16266332399", email: "s.chen@email.com",      stage: "Proposal",   monthlyBill: 320 },
  { id: "opp-002", name: "Rodriguez Family",    address: "1130 Harvest Ln, Fresno, CA 93706",           phone: "+15592341789", email: "j.rodriguez@email.com", stage: "Qualified",  monthlyBill: 280 },
  { id: "opp-003", name: "Patel Residence",     address: "902 Elmwood Ave, Sacramento, CA 95815",       phone: "+19165559023", email: "a.patel@email.com",     stage: "Site Survey", monthlyBill: 410 },
  { id: "opp-004", name: "Thompson Commercial", address: "300 Commerce Blvd, Stockton, CA 95206",       phone: "+12095554401", email: "b.thompson@email.com",  stage: "Lead",       monthlyBill: 1850 },
  { id: "opp-005", name: "Nguyen Residence",    address: "215 Oakdale Rd, Modesto, CA 95354",           phone: "+12095558812", email: "t.nguyen@email.com",    stage: "Qualified",  monthlyBill: 195 },
  { id: "opp-006", name: "Williams Solar",      address: "5509 Rosedale Hwy, Bakersfield, CA 93308",    phone: "+16615552234", email: "d.williams@email.com",  stage: "Contract",   monthlyBill: 620 },
];

const PANELS: SolarPanel[] = [
  { id: "p1", model: "Alpha Pure 430W",           manufacturer: "REC",     wattage: 430, efficiency: 22.3, costPer: 220, warranty: 25 },
  { id: "p2", model: "Maxeon 6 AC 425W",          manufacturer: "Maxeon",  wattage: 425, efficiency: 22.7, costPer: 235, warranty: 40 },
  { id: "p3", model: "Tiger Neo N-Type 410W",     manufacturer: "Jinko",   wattage: 410, efficiency: 21.8, costPer: 195, warranty: 30 },
  { id: "p4", model: "Q.PEAK DUO BLK ML-G10+",   manufacturer: "Q CELLS", wattage: 400, efficiency: 20.6, costPer: 185, warranty: 25 },
  { id: "p5", model: "Vertex S+ 435W",            manufacturer: "Trina",   wattage: 435, efficiency: 22.5, costPer: 210, warranty: 25 },
];

const BATTERIES: Battery[] = [
  { id: "b1", model: "Powerwall 3",        manufacturer: "Tesla",     capacityKwh: 13.5, powerKw: 11.5, costPer: 9_800,  warranty: 10 },
  { id: "b2", model: "IQ Battery 5P",      manufacturer: "Enphase",   capacityKwh: 5.0,  powerKw: 3.84, costPer: 5_400,  warranty: 15 },
  { id: "b3", model: "RESU Prime 16H",     manufacturer: "LG Energy", capacityKwh: 16.0, powerKw: 7.0,  costPer: 11_200, warranty: 10 },
  { id: "b4", model: "Encharge 10T",       manufacturer: "Enphase",   capacityKwh: 10.1, powerKw: 3.84, costPer: 9_200,  warranty: 15 },
];

const INVERTERS: Inverter[] = [
  { id: "i1", model: "IQ8+ Microinverter",   manufacturer: "Enphase",   type: "microinverter", maxPowerW: 295,   costPer: 210,  warranty: 25 },
  { id: "i2", model: "IQ8M Microinverter",   manufacturer: "Enphase",   type: "microinverter", maxPowerW: 330,   costPer: 240,  warranty: 25 },
  { id: "i3", model: "HD-Wave SE10000H",     manufacturer: "SolarEdge", type: "string",        maxPowerW: 10000, costPer: 1_800, warranty: 12 },
  { id: "i4", model: "HD-Wave SE7600H",      manufacturer: "SolarEdge", type: "string",        maxPowerW: 7600,  costPer: 1_550, warranty: 12 },
  { id: "i5", model: "Powerwall 3 Hybrid",   manufacturer: "Tesla",     type: "hybrid",        maxPowerW: 11500, costPer: 0,    warranty: 10 },
];

const STAGE_COLORS: Record<string, string> = {
  Lead:          "bg-[#9E9E9E]/15 text-gray-400",
  Qualified:     "bg-blue-400/15 text-blue-400",
  "Site Survey": "bg-purple-400/15 text-purple-400",
  Proposal:      "bg-[#FFB300]/15 text-[#FFB300]",
  Contract:      "bg-[#2E7D32]/15 text-[#2E7D32]",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcAnnualKwh(kw: number) {
  return Math.round(kw * DEFAULT_PEAK_SUN_HRS * 365 * DEFAULT_TSF);
}

function fmt$(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

function QtyControl({ value, onChange, min = 1, max = 200, disabled = false }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; disabled?: boolean;
}) {
  return (
    <div className={`flex items-center gap-1 ${disabled ? "opacity-40" : ""}`}>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        className="w-7 h-7 rounded-lg bg-gray-50 hover:bg-white/[0.12] flex items-center justify-center text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <Minus className="w-3 h-3" />
      </button>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Math.max(min, Math.min(max, parseInt(e.target.value) || min)))}
        disabled={disabled}
        className="w-14 text-center bg-gray-50 border border-gray-200 rounded-lg px-1 py-1 text-gray-800 text-sm font-mono focus:outline-none focus:border-[#2E7D32]/50 disabled:cursor-not-allowed"
      />
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        className="w-7 h-7 rounded-lg bg-gray-50 hover:bg-white/[0.12] flex items-center justify-center text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function QuotesPage() {
  // Lead selection
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Equipment
  const [panelIdx, setPanelIdx] = useState(0);
  const [panelQty, setPanelQty] = useState(20);
  const [batteryIdx, setBatteryIdx] = useState<number | null>(null);
  const [batteryQty, setBatteryQty] = useState(1);
  const [inverterIdx, setInverterIdx] = useState(0);
  const [inverterQty, setInverterQty] = useState(1);

  // Save state
  const [saved, setSaved] = useState(false);

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Derived
  const selectedLead = LEADS.find((l) => l.id === selectedLeadId) ?? null;
  const filteredLeads = LEADS.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.address.toLowerCase().includes(search.toLowerCase())
  );

  const panel = PANELS[panelIdx];
  const battery = batteryIdx !== null ? BATTERIES[batteryIdx] : null;
  const inverter = INVERTERS[inverterIdx];
  const isMicro = inverter.type === "microinverter";
  const effectiveInverterQty = isMicro ? panelQty : inverterQty;

  const totalKw = (panel.wattage * panelQty) / 1000;
  const annualKwh = calcAnnualKwh(totalKw);
  const equipmentCost =
    panelQty * panel.costPer +
    (battery ? battery.costPer * batteryQty : 0) +
    effectiveInverterQty * inverter.costPer;
  const laborCost = Math.round(totalKw * 500); // ~$500/kW labor estimate
  const totalGross = equipmentCost + laborCost;
  const itcCredit = Math.round(totalGross * ITC_RATE);
  const totalAfterItc = totalGross - itcCredit;
  const pricePerWatt = totalKw > 0 ? (totalGross / (totalKw * 1000)).toFixed(2) : "—";
  const totalStorageKwh = battery ? battery.capacityKwh * batteryQty : 0;

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const hasApiKey = !!apiKey && apiKey !== "REPLACE_ME" && apiKey.length > 10;

  function handleSave() {
    if (!selectedLead) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] overflow-hidden bg-[#F5F5F5]">
      {/* Top bar */}
      <div className="px-6 py-3.5 border-b border-gray-200 bg-white shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-gray-900 font-bold text-sm">Quotes</span>
          {selectedLead && (
            <>
              <span className="text-gray-300">/</span>
              <span className="text-gray-500 text-sm">{selectedLead.name}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selectedLead && (
            <Link
              href={`/crm/quotes/new?lead=${selectedLead.id}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all border border-gray-200"
            >
              <FileText className="w-3.5 h-3.5" />
              Full Quote Builder
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
          <button
            onClick={handleSave}
            disabled={!selectedLead || saved}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-semibold transition-all ${
              saved
                ? "bg-[#16A34A] text-white"
                : "bg-[#1C1C1C] hover:bg-black text-white disabled:opacity-40 disabled:cursor-not-allowed"
            }`}
          >
            {saved ? (
              <><CheckCircle2 className="w-4 h-4" /> Saved!</>
            ) : (
              <><FileText className="w-4 h-4" /> Save Quote</>
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── LEFT: Lead selector + Map ── */}
        <div className="w-[42%] shrink-0 flex flex-col border-r border-gray-200 overflow-hidden">

          {/* Lead selector */}
          <div className="px-4 pt-4 pb-3 border-b border-gray-200 shrink-0">
            <p className="text-gray-400 text-xs font-medium mb-2 uppercase tracking-wider">Select Lead</p>
            <div ref={dropdownRef} className="relative">
              <div
                className="flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-white/[0.15] transition-all"
                onClick={() => setDropdownOpen((v) => !v)}
              >
                <Search className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setDropdownOpen(true); }}
                  onClick={(e) => { e.stopPropagation(); setDropdownOpen(true); }}
                  placeholder={selectedLead ? selectedLead.name : "Search leads…"}
                  className="flex-1 bg-transparent text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none"
                />
                <ChevronDown className={`w-3.5 h-3.5 text-gray-500 shrink-0 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
              </div>

              {dropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl z-20 overflow-hidden max-h-64 overflow-y-auto">
                  {filteredLeads.length === 0 ? (
                    <div className="px-4 py-3 text-gray-500 text-sm">No leads found</div>
                  ) : (
                    filteredLeads.map((lead) => (
                      <button
                        key={lead.id}
                        onClick={() => {
                          setSelectedLeadId(lead.id);
                          setSearch("");
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 text-left transition-colors border-b border-white/[0.04] last:border-0 ${
                          selectedLeadId === lead.id ? "bg-[#2E7D32]/10" : ""
                        }`}
                      >
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-white text-[10px] font-bold">
                            {lead.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-900 text-sm font-medium truncate">{lead.name}</p>
                          <p className="text-gray-500 text-xs truncate flex items-center gap-1 mt-0.5">
                            <MapPin className="w-2.5 h-2.5 shrink-0" />
                            {lead.address}
                          </p>
                        </div>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 mt-1 ${STAGE_COLORS[lead.stage] ?? "bg-white/10 text-white"}`}>
                          {lead.stage}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Selected lead mini-card */}
            {selectedLead && (
              <div className="mt-3 flex items-center gap-3 px-3 py-2.5 bg-[#2E7D32]/8 border border-[#2E7D32]/20 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-bold">
                    {selectedLead.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 text-sm font-semibold truncate">{selectedLead.name}</p>
                  <p className="text-gray-500 text-xs truncate">{selectedLead.address}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${STAGE_COLORS[selectedLead.stage] ?? "bg-white/10 text-white"}`}>
                    {selectedLead.stage}
                  </span>
                  <span className="text-[#FFB300] text-[10px] font-mono">{fmt$(selectedLead.monthlyBill)}/mo bill</span>
                </div>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="flex-1 relative overflow-hidden min-h-0">
            {!selectedLead ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-8">
                <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-gray-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm font-medium">No lead selected</p>
                  <p className="text-[#2A2A2A] text-xs mt-1">Select a lead above to view their property on satellite</p>
                </div>
              </div>
            ) : hasApiKey ? (
              <>
                <iframe
                  src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(selectedLead.address)}&maptype=satellite&zoom=19`}
                  className="w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                {/* System layout overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-8 pb-3 px-4 pointer-events-none">
                  <div className="flex items-center gap-2">
                    <PenLine className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-gray-400 text-xs font-mono">System layout design coming soon</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-8">
                <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-[#2E7D32]" />
                </div>
                <div>
                  <p className="text-gray-900 dark:text-white text-sm font-medium">{selectedLead.name}</p>
                  <p className="text-gray-400 font-mono text-xs mt-1">{selectedLead.address}</p>
                </div>
                <p className="text-[#2A2A2A] text-[11px] mt-2">
                  Add <span className="font-mono text-gray-400">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</span> to .env.local to enable satellite view
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: Quote builder ── */}
        <div className="flex-1 overflow-y-auto">
          {!selectedLead ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-center px-12">
              <div className="w-16 h-16 rounded-2xl bg-white border border-gray-200 flex items-center justify-center">
                <Sun className="w-7 h-7 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm font-medium">Select a lead to build a quote</p>
                <p className="text-[#2A2A2A] text-xs mt-1">Choose a lead from the left panel to get started</p>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4 max-w-2xl">

              {/* ── Panels ── */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-[#FFB300]/15 flex items-center justify-center">
                    <Sun className="w-3.5 h-3.5 text-[#FFB300]" />
                  </div>
                  <span className="text-gray-900 dark:text-white text-sm font-semibold">Solar Panels</span>
                  <span className="ml-auto text-[#2E7D32] font-mono text-sm font-semibold">{totalKw.toFixed(2)} kW</span>
                </div>

                <div className="space-y-3">
                  {/* Model select */}
                  <div>
                    <label className="text-gray-500 text-xs mb-1.5 block">Model</label>
                    <div className="relative">
                      <select
                        value={panelIdx}
                        onChange={(e) => setPanelIdx(Number(e.target.value))}
                        className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#2E7D32]/50 cursor-pointer pr-8"
                      >
                        {PANELS.map((p, i) => (
                          <option key={p.id} value={i} className="bg-white">
                            {p.manufacturer} — {p.model} ({p.wattage}W, {p.efficiency}%)
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Qty + stats row */}
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <label className="text-gray-500 text-xs mb-1.5 block">Quantity</label>
                      <QtyControl value={panelQty} onChange={setPanelQty} min={1} max={200} />
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Per panel</p>
                        <p className="text-gray-900 dark:text-white font-mono text-sm">{fmt$(panel.costPer)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Warranty</p>
                        <p className="text-gray-900 dark:text-white font-mono text-sm">{panel.warranty} yr</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Subtotal</p>
                        <p className="text-[#FFB300] font-mono text-sm font-semibold">{fmt$(panelQty * panel.costPer)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Battery ── */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-blue-400/15 flex items-center justify-center">
                    <Battery className="w-3.5 h-3.5 text-blue-400" />
                  </div>
                  <span className="text-gray-900 dark:text-white text-sm font-semibold">Battery Storage</span>
                  <span className="text-gray-500 text-xs ml-1">(optional)</span>
                  {totalStorageKwh > 0 && (
                    <span className="ml-auto text-blue-400 font-mono text-sm font-semibold">{totalStorageKwh.toFixed(1)} kWh</span>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-gray-500 text-xs mb-1.5 block">Model</label>
                    <div className="relative">
                      <select
                        value={batteryIdx ?? -1}
                        onChange={(e) => setBatteryIdx(Number(e.target.value) === -1 ? null : Number(e.target.value))}
                        className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#2E7D32]/50 cursor-pointer pr-8"
                      >
                        <option value={-1} className="bg-white">None — no battery storage</option>
                        {BATTERIES.map((b, i) => (
                          <option key={b.id} value={i} className="bg-white">
                            {b.manufacturer} {b.model} — {b.capacityKwh} kWh / {b.powerKw} kW
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {battery && (
                    <div className="flex items-center gap-4 flex-wrap">
                      <div>
                        <label className="text-gray-500 text-xs mb-1.5 block">Quantity</label>
                        <QtyControl value={batteryQty} onChange={setBatteryQty} min={1} max={10} />
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Per unit</p>
                          <p className="text-gray-900 dark:text-white font-mono text-sm">{fmt$(battery.costPer)}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Warranty</p>
                          <p className="text-gray-900 dark:text-white font-mono text-sm">{battery.warranty} yr</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs mb-1">Subtotal</p>
                          <p className="text-blue-400 font-mono text-sm font-semibold">{fmt$(battery.costPer * batteryQty)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Inverter ── */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-purple-400/15 flex items-center justify-center">
                    <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <span className="text-gray-900 dark:text-white text-sm font-semibold">Inverter</span>
                  {isMicro && (
                    <span className="flex items-center gap-1 text-[#FFB300] text-xs ml-1">
                      <Info className="w-3 h-3" /> qty matches panels
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-gray-500 text-xs mb-1.5 block">Model</label>
                    <div className="relative">
                      <select
                        value={inverterIdx}
                        onChange={(e) => setInverterIdx(Number(e.target.value))}
                        className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#2E7D32]/50 cursor-pointer pr-8"
                      >
                        {INVERTERS.map((inv, i) => (
                          <option key={inv.id} value={i} className="bg-white">
                            {inv.manufacturer} {inv.model} ({inv.type})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-wrap">
                    <div title={isMicro ? "Microinverter quantity is locked to panel count" : undefined}>
                      <label className="text-gray-500 text-xs mb-1.5 block">Quantity</label>
                      <QtyControl
                        value={effectiveInverterQty}
                        onChange={setInverterQty}
                        min={1}
                        max={50}
                        disabled={isMicro}
                      />
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Per unit</p>
                        <p className="text-gray-900 dark:text-white font-mono text-sm">{inverter.costPer === 0 ? "Included" : fmt$(inverter.costPer)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Warranty</p>
                        <p className="text-gray-900 dark:text-white font-mono text-sm">{inverter.warranty} yr</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs mb-1">Subtotal</p>
                        <p className="text-purple-400 font-mono text-sm font-semibold">{fmt$(effectiveInverterQty * inverter.costPer)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── System Summary ── */}
              <div className="bg-gradient-to-br from-[#2E7D32]/10 to-[#1B5E20]/5 border border-[#2E7D32]/25 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-[#2E7D32]/20 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5 text-[#2E7D32]" />
                  </div>
                  <span className="text-gray-900 dark:text-white text-sm font-semibold">System Summary</span>
                </div>

                {/* Big number */}
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl font-bold text-gray-900 font-mono">{totalKw.toFixed(2)}</span>
                  <span className="text-gray-400 text-lg">kW system</span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Zap className="w-3 h-3 text-[#FFB300]" />
                      <span className="text-gray-400 text-xs">Est. Annual Production</span>
                    </div>
                    <p className="text-gray-800 font-mono text-sm font-semibold">{annualKwh.toLocaleString()} kWh</p>
                  </div>
                  {totalStorageKwh > 0 && (
                    <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Battery className="w-3 h-3 text-blue-400" />
                        <span className="text-gray-400 text-xs">Total Storage</span>
                      </div>
                      <p className="text-gray-800 font-mono text-sm font-semibold">{totalStorageKwh.toFixed(1)} kWh</p>
                    </div>
                  )}
                  <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <DollarSign className="w-3 h-3 text-gray-400" />
                      <span className="text-gray-400 text-xs">Price / Watt</span>
                    </div>
                    <p className="text-gray-800 font-mono text-sm font-semibold">${pricePerWatt}/W</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                    <div className="flex items-center gap-1.5 mb-1">
                      <User className="w-3 h-3 text-gray-400" />
                      <span className="text-gray-400 text-xs">Monthly Bill Offset</span>
                    </div>
                    <p className="text-gray-800 font-mono text-sm font-semibold">
                      {Math.round(Math.min(100, (annualKwh / 12 / Math.max(1, selectedLead.monthlyBill / 0.14)) * 100))}%
                    </p>
                  </div>
                </div>

                {/* Cost breakdown */}
                <div className="border-t border-gray-200 pt-3 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Equipment</span>
                    <span className="text-gray-900 dark:text-white font-mono">{fmt$(equipmentCost)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Labor (est.)</span>
                    <span className="text-gray-900 dark:text-white font-mono">{fmt$(laborCost)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Gross Total</span>
                    <span className="text-gray-900 dark:text-white font-mono font-semibold">{fmt$(totalGross)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#16A34A]">30% ITC Credit</span>
                    <span className="text-[#16A34A] font-mono">− {fmt$(itcCredit)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-1.5 border-t border-gray-200">
                    <span className="text-gray-900 font-semibold">After ITC</span>
                    <span className="text-[#E8A020] font-mono font-bold text-base">{fmt$(totalAfterItc)}</span>
                  </div>
                </div>
              </div>

              {/* Save button */}
              <button
                onClick={handleSave}
                className={`w-full py-3 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  saved
                    ? "bg-[#388E3C] text-white"
                    : "bg-[#2E7D32] hover:bg-[#1B5E20] text-white"
                }`}
              >
                {saved ? (
                  <><CheckCircle2 className="w-4 h-4" /> Quote Saved!</>
                ) : (
                  <><FileText className="w-4 h-4" /> Save Quote</>
                )}
              </button>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
