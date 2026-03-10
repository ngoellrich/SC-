"use client";

import { useState, useMemo } from "react";
import {
  DollarSign,
  Sun,
  Battery,
  Wrench,
  MapPin,
  List,
  ChevronDown,
  Save,
  RotateCcw,
  X,
  Search,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { calcPrice } from "@/lib/hub/calculator-engine";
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

// ── Reusable Field Components ────────────────────────────────────────────────

function SelectField({
  label,
  value,
  onChange,
  placeholder,
  options,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options?: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full appearance-none border border-gray-200 dark:border-[#30363D] rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-[#161B22] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40 focus:border-[#FFB300] disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:text-gray-400 disabled:cursor-not-allowed"
        >
          <option value="">{placeholder}</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-[#161B22] text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40 focus:border-[#FFB300]"
      />
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
      <div className="flex items-center gap-2 mb-5">
        {icon}
        <h2 className="font-semibold text-gray-900 dark:text-white text-base">{title}</h2>
      </div>
      {children}
    </div>
  );
}

// ── Main Calculator Page ─────────────────────────────────────────────────────

export default function CalculatorPage() {
  // Form state
  const [customerName, setCustomerName] = useState("");
  const [territory, setTerritory] = useState("");
  const [installer, setInstaller] = useState("");
  const [projectType, setProjectType] = useState("");
  const [financeType, setFinanceType] = useState("");
  const [panel, setPanel] = useState("");
  const [numPanels, setNumPanels] = useState(0);
  const [inverter, setInverter] = useState("");
  const [battery, setBattery] = useState("");
  const [numBatteries, setNumBatteries] = useState(0);
  const [mounting, setMounting] = useState("");
  const [backup, setBackup] = useState("");
  const [addWork, setAddWork] = useState<string[]>([]);
  const [secondSystem, setSecondSystem] = useState(false);
  const [commAmtRaw, setCommAmtRaw] = useState(0);

  // UI state
  const [showList, setShowList] = useState(false);
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([]);
  const [quoteSaved, setQuoteSaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Current user (mock)
  const currentUser = USERS[0];

  // Derived: filtered options based on cascading dependencies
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

  // Rep min PPW
  const minPPW = currentUser.min_ppw?.[installer] ?? 0;

  // Panel/inverter/mounting PPW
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

  // Commission with PPW cap enforcement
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

  // Cascading reset handlers
  function handleTerritoryChange(v: string) {
    setTerritory(v);
    setInstaller("");
    setPanel("");
    setNumPanels(0);
    setInverter("");
    setBattery("");
    setNumBatteries(0);
    setMounting("");
    setBackup("");
    setFinanceType("");
    setAddWork([]);
    setSecondSystem(false);
    setCommAmtRaw(0);
  }

  function handleInstallerChange(v: string) {
    setInstaller(v);
    setPanel("");
    setNumPanels(0);
    setInverter("");
    setBattery("");
    setNumBatteries(0);
    setMounting("");
    setBackup("");
    setFinanceType("");
    setAddWork([]);
    setSecondSystem(false);
    setCommAmtRaw(0);
  }

  function handleInverterChange(v: string) {
    setInverter(v);
    setBattery("");
    setNumBatteries(0);
    setBackup("");
  }

  function handleBatteryChange(v: string) {
    setBattery(v);
    setNumBatteries(0);
    setBackup("");
  }

  function resetForm() {
    setCustomerName("");
    setTerritory("");
    setInstaller("");
    setProjectType("");
    setFinanceType("");
    setPanel("");
    setNumPanels(0);
    setInverter("");
    setBattery("");
    setNumBatteries(0);
    setMounting("");
    setBackup("");
    setAddWork([]);
    setSecondSystem(false);
    setCommAmtRaw(0);
    setQuoteSaved(false);
  }

  function handleSaveQuote() {
    if (!customerName || !installer) return;
    const quote: SavedQuote = {
      id: genId(),
      display_id: `SC-${String(savedQuotes.length + 1).padStart(5, "0")}`,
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
      reps: [
        {
          rep_id: currentUser.id,
          rep_name: currentUser.name,
          commission_amount: commAmt,
          is_primary: true,
        },
      ],
      total_commission: commAmt,
      status: "pending",
      created_at: new Date().toISOString().split("T")[0],
    };
    setSavedQuotes((prev) => [quote, ...prev]);
    setQuoteSaved(true);
    setTimeout(() => setQuoteSaved(false), 3000);
  }

  const filteredQuotes = savedQuotes.filter((q) =>
    q.customer_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Saved Quotes Modal ───────────────────────────────────────────────────
  if (showList) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">
            Saved Quotes
          </h1>
          <button
            onClick={() => setShowList(false)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFB300] text-white text-sm font-semibold hover:bg-[#e6a200] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Back to Calculator
          </button>
        </div>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
          />
        </div>

        {filteredQuotes.length === 0 ? (
          <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] p-12 text-center text-gray-400">
            <List className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
            <p className="text-sm font-medium">
              {savedQuotes.length === 0
                ? "No saved quotes yet"
                : "No quotes match your search"}
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-[#30363D]">
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">ID</th>
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">Customer</th>
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">Installer</th>
                  <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">kW</th>
                  <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">Total</th>
                  <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">PPW</th>
                  <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">Commission</th>
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotes.map((q) => (
                  <tr
                    key={q.id}
                    className="border-b border-gray-100 dark:border-[#30363D]/50 hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{q.display_id}</td>
                    <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{q.customer_name}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{q.installer}</td>
                    <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300 font-mono">{q.system_size_kw.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-gray-900 dark:text-white font-semibold font-mono">{fmt$(q.total_price)}</td>
                    <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300 font-mono">{fmtPPW(q.ppw)}</td>
                    <td className="px-4 py-3 text-right text-[#2E7D32] font-semibold font-mono">{fmt$(q.total_commission)}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{q.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // ── Main Calculator View ─────────────────────────────────────────────────
  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-3xl font-[family-name:var(--font-heading)]">
            Pricing Calculator
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Configure your solar system to get an instant quote
          </p>
        </div>
        <button
          onClick={() => setShowList(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <List className="w-4 h-4" />
          View Submissions ({savedQuotes.length})
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left column — form sections */}
        <div className="col-span-8 space-y-6">
          {/* Customer Information */}
          <Section icon={<DollarSign className="w-4 h-4 text-[#FFB300]" />} title="Customer Information">
            <InputField
              label="Customer Name"
              value={customerName}
              onChange={setCustomerName}
              placeholder="Enter customer name"
              required
            />
          </Section>

          {/* Location & Project */}
          <Section icon={<MapPin className="w-4 h-4 text-[#FFB300]" />} title="Location & Project">
            <div className="grid grid-cols-2 gap-4">
              <SelectField
                label="Territory"
                value={territory}
                onChange={handleTerritoryChange}
                placeholder="Select territory"
                options={TERRITORIES.map((t) => ({ value: t.name, label: t.name }))}
              />
              <SelectField
                label="Installer"
                value={installer}
                onChange={handleInstallerChange}
                placeholder={territory ? "Select installer" : "Select territory first"}
                disabled={!territory}
                options={filteredInstallers.map((i) => ({ value: i, label: i }))}
              />
              <SelectField
                label="Project Type"
                value={projectType}
                onChange={(v) => {
                  setProjectType(v);
                  setFinanceType("");
                }}
                placeholder="Select project type"
                options={PROJECT_TYPES.map((t) => ({ value: t, label: t }))}
              />
              <SelectField
                label="Mounting Type"
                value={mounting}
                onChange={setMounting}
                placeholder="Select mounting type"
                options={MOUNTING_TYPES.map((m) => ({ value: m.name, label: m.name }))}
              />
              <SelectField
                label="Finance Type"
                value={financeType}
                onChange={setFinanceType}
                placeholder={
                  installer && projectType
                    ? "Select finance type"
                    : "Select installer & project first"
                }
                disabled={!installer || !projectType}
                options={filteredFinance.map((f) => ({
                  value: f.name,
                  label: `${f.name}${f.multiplier !== 1 ? ` (\u00d7${f.multiplier.toFixed(2)})` : ""}`,
                }))}
              />
            </div>
          </Section>

          {/* Solar Configuration */}
          {projectType !== "Battery Only" && (
            <Section icon={<Sun className="w-4 h-4 text-[#FFB300]" />} title="Solar Configuration">
              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  label="Panel"
                  value={panel}
                  onChange={setPanel}
                  placeholder={installer ? "Select panel" : "Select installer first"}
                  disabled={!installer}
                  options={filteredPanels.map((p) => ({
                    value: p.name,
                    label: `${p.name} (${p.wattage}W)`,
                  }))}
                />
                <div>
                  <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
                    Number of Panels
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={numPanels || ""}
                    onChange={(e) => setNumPanels(Math.max(0, Math.min(60, parseInt(e.target.value) || 0)))}
                    placeholder="0"
                    className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-[#161B22] text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40 focus:border-[#FFB300]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
                    System Size
                  </label>
                  <div className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-4 py-2.5 text-sm bg-[#FFB300]/10 text-gray-800 dark:text-gray-200 font-mono font-semibold">
                    {kw > 0 ? `${kw.toFixed(2)} kW` : "\u2014"}
                  </div>
                </div>
                <SelectField
                  label="Inverter"
                  value={inverter}
                  onChange={handleInverterChange}
                  placeholder={installer ? "Select inverter" : "Select installer first"}
                  disabled={!installer}
                  options={filteredInverters.map((i) => ({ value: i.name, label: i.name }))}
                />
              </div>
            </Section>
          )}

          {/* Battery Configuration */}
          {projectType !== "Solar Only" && (
            <Section icon={<Battery className="w-4 h-4 text-[#FFB300]" />} title="Battery Configuration">
              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  label="Battery"
                  value={battery}
                  onChange={handleBatteryChange}
                  placeholder={inverter ? "Select battery" : "Select inverter first"}
                  disabled={!inverter && projectType !== "Battery Only"}
                  options={filteredBatteries.map((b) => ({ value: b, label: b }))}
                />
                <SelectField
                  label="Number of Batteries"
                  value={numBatteries ? String(numBatteries) : ""}
                  onChange={(v) => setNumBatteries(parseInt(v) || 0)}
                  placeholder={battery ? "Select quantity" : "Select battery first"}
                  disabled={!battery}
                  options={[1, 2, 3, 4, 5, 6].map((n) => ({
                    value: String(n),
                    label: `${n}${battery ? ` (${fmt$(BATTERIES[battery]?.[installer]?.[String(n)] ?? 0)})` : ""}`,
                  }))}
                />
                <SelectField
                  label="Backup Type"
                  value={backup}
                  onChange={setBackup}
                  placeholder={battery ? "Select backup" : "Select battery first"}
                  disabled={!battery}
                  options={filteredBackup.map((b) => ({
                    value: b.name,
                    label: `${b.name}${b.prices[installer] ? ` (${fmt$(b.prices[installer])})` : ""}`,
                  }))}
                />
              </div>
            </Section>
          )}

          {/* Additional Work */}
          <Section icon={<Wrench className="w-4 h-4 text-[#FFB300]" />} title="Additional Work">
            <div className="grid grid-cols-2 gap-3">
              {filteredAddWork.map((w) => (
                <label
                  key={w.name}
                  className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-gray-200 dark:border-[#30363D] hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={addWork.includes(w.name)}
                    onChange={(e) => {
                      if (e.target.checked) setAddWork((prev) => [...prev, w.name]);
                      else setAddWork((prev) => prev.filter((n) => n !== w.name));
                    }}
                    className="w-4 h-4 rounded border-gray-300 text-[#FFB300] focus:ring-[#FFB300]"
                  />
                  <div className="flex-1 flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                      {w.name}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">
                      {fmt$(w.prices[installer] ?? 0)}
                    </span>
                  </div>
                </label>
              ))}
            </div>
            {!installer && (
              <p className="text-xs text-gray-400 mt-3">Select an installer to see available options</p>
            )}
            <div className="mt-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={secondSystem}
                  onChange={(e) => setSecondSystem(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#FFB300] focus:ring-[#FFB300]"
                />
                <div>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    Second system installation
                  </span>
                  {installer && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      +{fmt$(INSTALLERS[installer]?.second_system_cost ?? 0)}
                    </p>
                  )}
                </div>
              </label>
            </div>
          </Section>

          {/* Action buttons */}
          <div className="flex gap-4">
            <button
              onClick={resetForm}
              className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Calculator
            </button>
            <button
              onClick={handleSaveQuote}
              disabled={!customerName || !hasData}
              className="flex-1 py-3 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#1B5E20] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {quoteSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Quote Saved!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Quote
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right column — Price Summary */}
        <div className="col-span-4">
          <div className="sticky top-6 space-y-4">
            {/* Effective PPW */}
            <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-2">
                  Effective PPW
                </p>
                <p
                  className={`text-4xl font-bold font-mono ${
                    finMinViolation
                      ? "text-red-500"
                      : effPPW > 0
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-300 dark:text-gray-600"
                  }`}
                >
                  {effPPW > 0 ? fmtPPW(effPPW) : totalSystemPPW > 0 ? fmtPPW(totalSystemPPW) : "--"}
                </p>
                {finMinViolation && (
                  <p className="text-xs text-red-500 mt-1 flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Below {financeType} minimum ({fmtPPW(finPPWMin!)})
                  </p>
                )}
              </div>

              {/* Finance constraints */}
              {financeType && (finPPWMin != null || finPPWCap != null) && (
                <div className="flex gap-2 mt-4">
                  {finPPWMin != null && (
                    <div className="flex-1 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs">
                      <span className="font-bold text-amber-700 dark:text-amber-400">
                        {financeType} min: {fmtPPW(finPPWMin)}
                      </span>
                    </div>
                  )}
                  {finPPWCap != null && (
                    <div
                      className={`flex-1 px-3 py-2 rounded-lg text-xs border ${
                        finCapApplied
                          ? "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800"
                          : "bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800"
                      }`}
                    >
                      <span
                        className={`font-bold ${
                          finCapApplied
                            ? "text-blue-700 dark:text-blue-400"
                            : "text-green-700 dark:text-green-400"
                        }`}
                      >
                        {financeType} cap: {fmtPPW(finPPWCap)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Commission Slider */}
            <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
              <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold mb-3">
                Commission
              </p>
              <div className="flex items-baseline justify-between mb-3">
                <span className="text-2xl font-bold text-[#2E7D32] font-mono">
                  {fmt$(commAmt)}
                </span>
                {watts > 0 && (
                  <span className="text-xs text-gray-500 font-mono">
                    {fmtPPW(commAmt / watts)} adder
                  </span>
                )}
              </div>
              <input
                type="range"
                min={0}
                max={50000}
                step={100}
                value={commAmtRaw}
                onChange={(e) => setCommAmtRaw(Number(e.target.value))}
                className="w-full accent-[#2E7D32] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>$0</span>
                <span>$50,000</span>
              </div>
              {finCapApplied && (
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Capped by {financeType} PPW limit
                </p>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-[#FFB300]" />
                <h2 className="font-semibold text-gray-900 dark:text-white text-base">
                  Price Breakdown
                </h2>
              </div>

              {!hasData ? (
                <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                  <DollarSign className="w-12 h-12 mb-2 text-gray-300 dark:text-gray-600" />
                  <p className="text-sm">Configure system to see pricing</p>
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  {/* Solar system */}
                  {panel && watts > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-300">
                          {numPanels}x {panel} ({kw.toFixed(2)} kW)
                        </span>
                        <span className="font-semibold text-gray-900 dark:text-white font-mono">
                          {fmt$(systemCost)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs pl-3">
                        <span className="text-gray-400">Base PPW</span>
                        <span className="text-gray-400 font-mono">{fmtPPW(basePPW)}</span>
                      </div>
                      {panelPPW > 0 && (
                        <div className="flex justify-between text-xs pl-3">
                          <span className="text-gray-400">{panel} adder</span>
                          <span className="text-gray-400 font-mono">{fmtPPW(panelPPW)}</span>
                        </div>
                      )}
                      {inverterPPW > 0 && (
                        <div className="flex justify-between text-xs pl-3">
                          <span className="text-gray-400">{inverter} adder</span>
                          <span className="text-gray-400 font-mono">{fmtPPW(inverterPPW)}</span>
                        </div>
                      )}
                      {mountPPW > 0 && (
                        <div className="flex justify-between text-xs pl-3">
                          <span className="text-gray-400">{mounting} adder</span>
                          <span className="text-gray-400 font-mono">{fmtPPW(mountPPW)}</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Battery */}
                  {battCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">
                        {numBatteries}x {battery}
                      </span>
                      <span className="font-mono">{fmt$(battCost)}</span>
                    </div>
                  )}

                  {/* Backup */}
                  {backupCost > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">{backup}</span>
                      <span className="font-mono">{fmt$(backupCost)}</span>
                    </div>
                  )}

                  {/* Battery Only Adder */}
                  {battOnlyAdder > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Battery Only Adder</span>
                      <span className="font-mono">{fmt$(battOnlyAdder)}</span>
                    </div>
                  )}

                  {/* Additional work */}
                  {(addBreak.length > 0 || secCost > 0) && (
                    <>
                      <div className="border-t border-gray-100 dark:border-[#30363D] pt-2" />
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
                    </>
                  )}

                  {/* Commission */}
                  {commAmt > 0 && (
                    <>
                      <div className="border-t border-gray-100 dark:border-[#30363D] pt-2" />
                      <div className="flex justify-between">
                        <span className="text-[#2E7D32] font-semibold">Commission</span>
                        <span className="text-[#2E7D32] font-semibold font-mono">
                          {fmt$(commAmt)}
                        </span>
                      </div>
                    </>
                  )}

                  {/* Total */}
                  <div className="border-t-2 border-gray-200 dark:border-[#30363D] pt-3 mt-3">
                    <div className="flex justify-between">
                      <span className="text-gray-900 dark:text-white font-bold text-base">Total</span>
                      <span className="text-gray-900 dark:text-white font-bold text-lg font-mono">
                        {fmt$(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
