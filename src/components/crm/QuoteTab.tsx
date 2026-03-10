"use client";

import { useState, useMemo } from "react";
import {
  DollarSign,
  Sun,
  Battery,
  Wrench,
  MapPin,
  ChevronDown,
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { fmt$, fmtPPW, genId } from "@/lib/hub/format";
import {
  TERRITORIES,
  INSTALLERS,
  PANELS,
  INVERTERS,
  BATTERIES,
  MOUNTING_TYPES,
  BACKUP_TYPES,
  FINANCE_TYPES,
  ADDITIONAL_WORK,
  PROJECT_TYPES,
  BATTERY_ONLY_ADDER,
  USERS,
} from "@/lib/hub/mock-data";
import type { SavedQuote } from "@/lib/hub/types";

// ── Field Components ────────────────────────────────────────────────────────

function SelectField({
  label, value, onChange, placeholder, options, disabled,
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder: string; options?: { value: string; label: string }[]; disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full appearance-none border border-gray-200 dark:border-[#30363D] rounded-lg px-3 py-2 text-xs bg-white dark:bg-[#161B22] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40 focus:border-[#FFB300] disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:text-gray-400 disabled:cursor-not-allowed"
        >
          <option value="">{placeholder}</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{title}</h3>
      {children}
    </div>
  );
}

// ── Props ───────────────────────────────────────────────────────────────────

interface QuoteTabProps {
  customerName: string;
  recordType: "lead" | "opportunity";
  recordId: string;
  existingQuote?: SavedQuote | null;
  onQuoteSaved: (quote: SavedQuote) => void;
}

export default function QuoteTab({ customerName, recordType, recordId, existingQuote, onQuoteSaved }: QuoteTabProps) {
  // Initialize from existing quote if present
  const [territory, setTerritory] = useState(existingQuote?.territory ?? "");
  const [installer, setInstaller] = useState(existingQuote?.installer ?? "");
  const [projectType, setProjectType] = useState(existingQuote?.projectType ?? "");
  const [financeType, setFinanceType] = useState(existingQuote?.financeType ?? "");
  const [panel, setPanel] = useState(existingQuote?.panel ?? "");
  const [numPanels, setNumPanels] = useState(existingQuote?.numPanels ?? 0);
  const [inverter, setInverter] = useState(existingQuote?.inverter ?? "");
  const [battery, setBattery] = useState(existingQuote?.battery ?? "");
  const [numBatteries, setNumBatteries] = useState(existingQuote?.numBatteries ?? 0);
  const [mounting, setMounting] = useState("");
  const [backup, setBackup] = useState("");
  const [addWork, setAddWork] = useState<string[]>([]);
  const [secondSystem, setSecondSystem] = useState(false);
  const [commAmtRaw, setCommAmtRaw] = useState(existingQuote?.total_commission ?? 0);
  const [quoteSaved, setQuoteSaved] = useState(false);

  const currentUser = USERS[0];

  // Derived: filtered options
  const filteredInstallers = useMemo(() => {
    if (!territory) return [];
    const t = TERRITORIES.find((t) => t.name === territory);
    return t ? t.installers : [];
  }, [territory]);

  const filteredPanels = useMemo(() => {
    if (!installer) return [];
    return PANELS.filter((p) => p.installers.includes(installer));
  }, [installer]);

  const filteredInverters = useMemo(() => {
    if (!installer) return [];
    return INVERTERS.filter((i) => i.ppw[installer] !== undefined);
  }, [installer]);

  const filteredFinance = useMemo(() => {
    if (!installer || !projectType) return [];
    return FINANCE_TYPES.filter(
      (f) => f.installers.includes(installer) && f.projectTypes.includes(projectType)
    );
  }, [installer, projectType]);

  const filteredBatteries = useMemo(() => {
    if (!inverter) return [];
    const inv = INVERTERS.find((i) => i.name === inverter);
    return inv ? inv.compatBatteries : [];
  }, [inverter]);

  const filteredBackup = useMemo(() => {
    if (!battery || !territory) return [];
    return BACKUP_TYPES.filter(
      (b) => b.territories.includes(territory) && b.batteries.includes(battery)
    );
  }, [battery, territory]);

  const filteredAddWork = useMemo(() => {
    if (!installer) return [];
    return ADDITIONAL_WORK.filter((w) => w.installers.includes(installer));
  }, [installer]);

  // Finance constraints
  const financeObj = FINANCE_TYPES.find((f) => f.name === financeType);
  const finPPWMin = financeObj?.ppw_min ?? null;
  const finPPWCap = financeObj?.ppw_cap ?? null;

  // PPW calculations
  const minPPW = currentUser.min_ppw?.[installer] ?? 0;
  const panelObj = PANELS.find((p) => p.name === panel);
  const inverterObj = INVERTERS.find((i) => i.name === inverter);
  const mountObj = MOUNTING_TYPES.find((m) => m.name === mounting);

  const watts = panelObj && numPanels > 0 ? panelObj.wattage * numPanels : 0;
  const kw = watts / 1000;

  const basePPW = minPPW || 0;
  const panelPPW = watts > 0 ? (panelObj?.prices[installer] ?? 0) : 0;
  const inverterPPW = watts > 0 ? (inverterObj?.ppw[installer] ?? 0) : 0;
  const mountPPW = watts > 0 ? (mountObj?.ppw[installer] ?? 0) : 0;

  const totalSystemPPW = Math.max(basePPW, panelPPW + inverterPPW + mountPPW);
  const systemCost = watts > 0 ? totalSystemPPW * watts : 0;

  const needsBattery = projectType !== "Solar Only";
  const battCost =
    needsBattery && battery && numBatteries > 0
      ? (BATTERIES[battery]?.[installer]?.[String(numBatteries)] ?? 0)
      : 0;
  const backupCost = backup
    ? (BACKUP_TYPES.find((b) => b.name === backup)?.prices[installer] ?? 0)
    : 0;
  const battOnlyAdder =
    projectType === "Battery Only" ? (BATTERY_ONLY_ADDER[installer] ?? 0) : 0;

  const addBreak = filteredAddWork
    .filter((w) => addWork.includes(w.name))
    .map((w) => ({ name: w.name, cost: w.prices[installer] ?? 0 }));
  const addTotal = addBreak.reduce((s, w) => s + w.cost, 0);
  const secCost = secondSystem ? (INSTALLERS[installer]?.second_system_cost ?? 0) : 0;
  const flatCosts = battCost + backupCost + battOnlyAdder + addTotal + secCost;

  // Commission with PPW cap
  const maxCommFromCap =
    finPPWCap != null && watts > 0
      ? Math.max(0, finPPWCap * watts - systemCost - flatCosts)
      : Infinity;
  const commAmt = Math.min(commAmtRaw, Math.max(0, maxCommFromCap));
  const finCapApplied = finPPWCap != null && commAmtRaw > commAmt;

  const subtotal = systemCost + flatCosts + commAmt;
  const effPPW = watts > 0 ? subtotal / watts : 0;
  const finMinViolation = finPPWMin != null && effPPW > 0 && effPPW < finPPWMin;
  const hasData = installer && (watts > 0 || battCost > 0);

  // Cascading resets
  function handleTerritoryChange(v: string) {
    setTerritory(v); setInstaller(""); setPanel(""); setNumPanels(0);
    setInverter(""); setBattery(""); setNumBatteries(0); setMounting("");
    setBackup(""); setFinanceType(""); setAddWork([]); setSecondSystem(false); setCommAmtRaw(0);
  }
  function handleInstallerChange(v: string) {
    setInstaller(v); setPanel(""); setNumPanels(0); setInverter("");
    setBattery(""); setNumBatteries(0); setMounting(""); setBackup("");
    setFinanceType(""); setAddWork([]); setSecondSystem(false); setCommAmtRaw(0);
  }
  function handleInverterChange(v: string) {
    setInverter(v); setBattery(""); setNumBatteries(0); setBackup("");
  }
  function handleBatteryChange(v: string) {
    setBattery(v); setNumBatteries(0); setBackup("");
  }

  function handleSaveQuote() {
    if (!installer || !hasData) return;
    const quote: SavedQuote = {
      id: existingQuote?.id ?? genId(),
      display_id: existingQuote?.display_id ?? `SC-${String(Math.floor(Math.random() * 99999)).padStart(5, "0")}`,
      customer_name: customerName,
      installer,
      territory,
      projectType,
      financeType,
      system_size_kw: kw,
      total_price: subtotal,
      ppw: effPPW,
      panel,
      numPanels,
      inverter,
      battery,
      numBatteries,
      reps: [{ rep_id: currentUser.id, rep_name: currentUser.name, commission_amount: commAmt, is_primary: true }],
      total_commission: commAmt,
      status: "pending",
      created_at: existingQuote?.created_at ?? new Date().toISOString().split("T")[0],
    };
    onQuoteSaved(quote);
    setQuoteSaved(true);
    setTimeout(() => setQuoteSaved(false), 3000);
  }

  return (
    <div className="grid grid-cols-5 gap-6">
      {/* Left — Configuration */}
      <div className="col-span-3 space-y-5">
        {/* Location & Project */}
        <SectionBlock title="Location & Project">
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Territory" value={territory} onChange={handleTerritoryChange}
              placeholder="Select territory"
              options={TERRITORIES.map((t) => ({ value: t.name, label: t.name }))}
            />
            <SelectField
              label="Installer" value={installer} onChange={handleInstallerChange}
              placeholder={territory ? "Select installer" : "Select territory first"}
              disabled={!territory}
              options={filteredInstallers.map((i) => ({ value: i, label: i }))}
            />
            <SelectField
              label="Project Type" value={projectType}
              onChange={(v) => { setProjectType(v); setFinanceType(""); }}
              placeholder="Select project type"
              options={PROJECT_TYPES.map((t) => ({ value: t, label: t }))}
            />
            <SelectField
              label="Mounting Type" value={mounting} onChange={setMounting}
              placeholder="Select mounting"
              options={MOUNTING_TYPES.map((m) => ({ value: m.name, label: m.name }))}
            />
            <SelectField
              label="Finance Type" value={financeType} onChange={setFinanceType}
              placeholder={installer && projectType ? "Select finance" : "Select installer & project first"}
              disabled={!installer || !projectType}
              options={filteredFinance.map((f) => ({
                value: f.name,
                label: `${f.name}${f.multiplier !== 1 ? ` (×${f.multiplier.toFixed(2)})` : ""}`,
              }))}
            />
          </div>
        </SectionBlock>

        {/* Solar Configuration */}
        {projectType !== "Battery Only" && (
          <SectionBlock title="Solar Configuration">
            <div className="grid grid-cols-2 gap-3">
              <SelectField
                label="Panel" value={panel} onChange={setPanel}
                placeholder={installer ? "Select panel" : "Select installer first"}
                disabled={!installer}
                options={filteredPanels.map((p) => ({ value: p.name, label: `${p.name} (${p.wattage}W)` }))}
              />
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1"># Panels</label>
                <input
                  type="number" min={0} max={60}
                  value={numPanels || ""}
                  onChange={(e) => setNumPanels(Math.max(0, Math.min(60, parseInt(e.target.value) || 0)))}
                  placeholder="0"
                  className="w-full border border-gray-200 dark:border-[#30363D] rounded-lg px-3 py-2 text-xs bg-white dark:bg-[#161B22] text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40 focus:border-[#FFB300]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">System Size</label>
                <div className="w-full border border-gray-200 dark:border-[#30363D] rounded-lg px-3 py-2 text-xs bg-[#FFB300]/10 text-gray-800 dark:text-gray-200 font-mono font-semibold">
                  {kw > 0 ? `${kw.toFixed(2)} kW` : "—"}
                </div>
              </div>
              <SelectField
                label="Inverter" value={inverter} onChange={handleInverterChange}
                placeholder={installer ? "Select inverter" : "Select installer first"}
                disabled={!installer}
                options={filteredInverters.map((i) => ({ value: i.name, label: i.name }))}
              />
            </div>
          </SectionBlock>
        )}

        {/* Battery Configuration */}
        {projectType !== "Solar Only" && (
          <SectionBlock title="Battery Configuration">
            <div className="grid grid-cols-2 gap-3">
              <SelectField
                label="Battery" value={battery} onChange={handleBatteryChange}
                placeholder={inverter ? "Select battery" : "Select inverter first"}
                disabled={!inverter && projectType !== "Battery Only"}
                options={filteredBatteries.map((b) => ({ value: b, label: b }))}
              />
              <SelectField
                label="# Batteries"
                value={numBatteries ? String(numBatteries) : ""}
                onChange={(v) => setNumBatteries(parseInt(v) || 0)}
                placeholder={battery ? "Select qty" : "Select battery first"}
                disabled={!battery}
                options={[1, 2, 3, 4, 5, 6].map((n) => ({
                  value: String(n),
                  label: `${n}${battery ? ` (${fmt$(BATTERIES[battery]?.[installer]?.[String(n)] ?? 0)})` : ""}`,
                }))}
              />
              <SelectField
                label="Backup Type" value={backup} onChange={setBackup}
                placeholder={battery ? "Select backup" : "Select battery first"}
                disabled={!battery}
                options={filteredBackup.map((b) => ({
                  value: b.name,
                  label: `${b.name}${b.prices[installer] ? ` (${fmt$(b.prices[installer])})` : ""}`,
                }))}
              />
            </div>
          </SectionBlock>
        )}

        {/* Additional Work */}
        <SectionBlock title="Additional Work">
          <div className="grid grid-cols-2 gap-2">
            {filteredAddWork.map((w) => (
              <label key={w.name} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg border border-gray-200 dark:border-[#30363D] hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors text-xs">
                <input
                  type="checkbox"
                  checked={addWork.includes(w.name)}
                  onChange={(e) => {
                    if (e.target.checked) setAddWork((prev) => [...prev, w.name]);
                    else setAddWork((prev) => prev.filter((n) => n !== w.name));
                  }}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-[#FFB300] focus:ring-[#FFB300]"
                />
                <span className="flex-1 flex justify-between items-center">
                  <span className="text-gray-800 dark:text-gray-200">{w.name}</span>
                  <span className="text-gray-500 font-mono">{fmt$(w.prices[installer] ?? 0)}</span>
                </span>
              </label>
            ))}
          </div>
          {!installer && (
            <p className="text-[11px] text-gray-400 mt-2">Select an installer to see available options</p>
          )}
          <label className="flex items-center gap-2 mt-3 cursor-pointer text-xs">
            <input
              type="checkbox" checked={secondSystem}
              onChange={(e) => setSecondSystem(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-gray-300 text-[#FFB300] focus:ring-[#FFB300]"
            />
            <span className="text-gray-800 dark:text-gray-200">Second system</span>
            {installer && (
              <span className="text-gray-400 font-mono ml-auto">
                +{fmt$(INSTALLERS[installer]?.second_system_cost ?? 0)}
              </span>
            )}
          </label>
        </SectionBlock>
      </div>

      {/* Right — Price Summary */}
      <div className="col-span-2 space-y-4">
        {/* Effective PPW */}
        <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 text-center">
          <p className="text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-1">
            Effective PPW
          </p>
          <p className={`text-3xl font-bold font-mono ${
            finMinViolation ? "text-red-500" : effPPW > 0 ? "text-gray-900 dark:text-white" : "text-gray-300 dark:text-gray-600"
          }`}>
            {effPPW > 0 ? fmtPPW(effPPW) : totalSystemPPW > 0 ? fmtPPW(totalSystemPPW) : "--"}
          </p>
          {finMinViolation && (
            <p className="text-[10px] text-red-500 mt-1 flex items-center justify-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Below {financeType} minimum ({fmtPPW(finPPWMin!)})
            </p>
          )}
        </div>

        {/* Commission Slider */}
        <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
          <p className="text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-2">Commission</p>
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xl font-bold text-[#2E7D32] font-mono">{fmt$(commAmt)}</span>
            {watts > 0 && (
              <span className="text-[10px] text-gray-500 font-mono">{fmtPPW(commAmt / watts)} adder</span>
            )}
          </div>
          <input
            type="range" min={0} max={50000} step={100}
            value={commAmtRaw}
            onChange={(e) => setCommAmtRaw(Number(e.target.value))}
            className="w-full accent-[#2E7D32] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>$0</span><span>$50,000</span>
          </div>
          {finCapApplied && (
            <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Capped by {financeType} PPW limit
            </p>
          )}
        </div>

        {/* Price Breakdown */}
        <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
          <h3 className="text-xs font-semibold text-gray-900 dark:text-white mb-3">Price Breakdown</h3>
          {!hasData ? (
            <div className="flex flex-col items-center py-6 text-gray-400">
              <DollarSign className="w-8 h-8 mb-2 text-gray-300 dark:text-gray-600" />
              <p className="text-xs">Configure system to see pricing</p>
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              {panel && watts > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">{numPanels}x {panel} ({kw.toFixed(2)} kW)</span>
                  <span className="font-semibold text-gray-900 dark:text-white font-mono">{fmt$(systemCost)}</span>
                </div>
              )}
              {battCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">{numBatteries}x {battery}</span>
                  <span className="font-mono">{fmt$(battCost)}</span>
                </div>
              )}
              {backupCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">{backup}</span>
                  <span className="font-mono">{fmt$(backupCost)}</span>
                </div>
              )}
              {battOnlyAdder > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Battery Only Adder</span>
                  <span className="font-mono">{fmt$(battOnlyAdder)}</span>
                </div>
              )}
              {addBreak.map((w) => (
                <div key={w.name} className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">{w.name}</span>
                  <span className="font-mono">{fmt$(w.cost)}</span>
                </div>
              ))}
              {secCost > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Second System</span>
                  <span className="font-mono">{fmt$(secCost)}</span>
                </div>
              )}
              {commAmt > 0 && (
                <>
                  <div className="border-t border-gray-100 dark:border-white/[0.06] pt-2" />
                  <div className="flex justify-between">
                    <span className="text-[#2E7D32] font-semibold">Commission</span>
                    <span className="text-[#2E7D32] font-semibold font-mono">{fmt$(commAmt)}</span>
                  </div>
                </>
              )}
              <div className="border-t-2 border-gray-200 dark:border-[#30363D] pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-gray-900 dark:text-white font-bold">Total</span>
                  <span className="text-gray-900 dark:text-white font-bold font-mono text-sm">{fmt$(subtotal)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <button
          onClick={handleSaveQuote}
          disabled={!hasData}
          className="w-full py-2.5 rounded-xl bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#1B5E20] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {quoteSaved ? (
            <><CheckCircle2 className="w-4 h-4" /> Quote Saved!</>
          ) : (
            <><Save className="w-4 h-4" /> {existingQuote ? "Update Quote" : "Save Quote"}</>
          )}
        </button>
      </div>
    </div>
  );
}
