"use client";

import Link from "next/link";
import { useState, useCallback, useRef } from "react";
import CallPage, { type CallLogEntry } from "@/components/crm/CallPage";
import DocumentUploader from "@/components/crm/DocumentUploader";
import DocumentList, { type SerializedDocument } from "@/components/crm/DocumentList";
import NewTaskForm from "@/components/crm/NewTaskForm";
import { cycleTaskStatus, undoTaskCompletion } from "@/lib/task-actions";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Zap,
  Sun,
  DollarSign,
  FileText,
  StickyNote,
  CheckCircle2,
  Circle,
  ChevronRight,
  Clock,
  User,
  Plus,
  Undo2,
  ExternalLink,
  Home,
  Pencil,
  BatteryCharging,
  MessageSquare,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  X,
  Send,
  ArrowUpRight,
  ArrowDownLeft,
  Shield,
  AlertTriangle,
  Loader2,
  Check,
  ChevronDown,
} from "lucide-react";
import {
  PROJECT_STAGES,
  accountFullName,
  accountAddress,
  daysOpen,
} from "@/lib/crm-data";

// ─── Types ────────────────────────────────────────────────────────────────────

type CommType = "note" | "sms" | "call" | "email";
type CommDirection = "outbound" | "inbound" | "log";

interface CommEntry {
  id: string;
  type: CommType;
  direction: CommDirection;
  time: string;
  author: string;
  text: string;
  subject?: string;
  duration?: string;
  outcome?: "answered" | "missed" | "voicemail";
}

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueAt: string | null;
  completedAt: string | null;
  assignee: { firstName: string | null; lastName: string | null } | null;
}

interface ProjectData {
  id: string;
  stage: string;
  priority: string;
  systemSizeKw: number | null;
  annualKwh: number | null;
  grossPrice: number | null;
  netPrice: number | null;
  notes: string | null;
  leadSource: string | null;
  bookedBy: string | null;
  isReferral: boolean;
  utilityCompany: string | null;
  utilityBill: number | null;
  solarPanelBrand: string | null;
  solarPanelModel: string | null;
  inverterBrand: string | null;
  inverterModel: string | null;
  panelQty: number | null;
  batteryBrand: string | null;
  batteryModel: string | null;
  primaryBatteryQty: number | null;
  expansionBatteryQty: number | null;
  isBackup: boolean;
  backupType: string | null;
  roofType: string | null;
  stories: number | null;
  mainPanelAmps: number | null;
  solarAmount: number | null;
  batteryAmount: number | null;
  roofAmount: number | null;
  contractAmount: number | null;
  prepaidAmount: number | null;
  totalRevenue: number | null;
  contractSignedAt: string | null;
  permittingStartAt: string | null;
  permittingApprovedAt: string | null;
  installScheduledAt: string | null;
  installCompletedAt: string | null;
  inspectionAt: string | null;
  ptoSubmittedAt: string | null;
  ptoGrantedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  account: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    altContactName: string | null;
    altPhone: string | null;
    altEmail: string | null;
    addressLine1: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
    source: string | null;
    updatedAt: string;
  };
  tasks: Task[];
  documents: SerializedDocument[];
}

interface Props {
  project: ProjectData;
}

// ─── Stage Stepper ────────────────────────────────────────────────────────────

function StageStepper({ current }: { current: string }) {
  const stages = PROJECT_STAGES;
  const currentIdx = stages.findIndex((s) => s.key === current);
  return (
    <div className="flex items-center gap-0 flex-wrap">
      {stages.map((stage, idx) => {
        const isActive = idx === currentIdx;
        const isPast = idx < currentIdx;
        return (
          <div key={stage.key} className="flex items-center">
            <span
              className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-all ${
                isActive ? "text-white font-bold" : isPast ? "text-blue-500 bg-blue-500/10" : "text-gray-500 dark:text-[#424242]"
              }`}
              style={isActive ? { backgroundColor: stage.color } : {}}
            >
              {stage.label}
            </span>
            {idx < stages.length - 1 && (
              <ChevronRight className={`w-3 h-3 mx-0.5 ${isPast ? "text-blue-500" : "text-gray-300 dark:text-[#2A2A2A]"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Comm Components ──────────────────────────────────────────────────────────

function CommIcon({ entry }: { entry: CommEntry }) {
  if (entry.type === "call") {
    if (entry.outcome === "missed") return <PhoneMissed className="w-3.5 h-3.5 text-[#D32F2F]" />;
    if (entry.direction === "inbound") return <PhoneIncoming className="w-3.5 h-3.5 text-blue-400" />;
    return <PhoneCall className="w-3.5 h-3.5 text-blue-400" />;
  }
  if (entry.type === "sms") return <MessageSquare className="w-3.5 h-3.5 text-[#2E7D32]" />;
  if (entry.type === "email") return <Mail className="w-3.5 h-3.5 text-purple-400" />;
  return <StickyNote className="w-3.5 h-3.5 text-[#FFB300]" />;
}

function CommEntryCard({ entry }: { entry: CommEntry }) {
  const [expanded, setExpanded] = useState(entry.type !== "email");
  const isCustomer = entry.direction === "inbound";
  return (
    <div className={`flex gap-3 ${isCustomer ? "flex-row-reverse" : ""}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isCustomer ? "bg-blue-400/10" : "bg-gray-50 dark:bg-white/[0.06]"}`}>
        <CommIcon entry={entry} />
      </div>
      <div className={`flex-1 rounded-xl border p-3.5 ${
        isCustomer ? "bg-blue-400/5 border-blue-400/15" : entry.type === "note" ? "bg-[#FFB300]/5 border-[#FFB300]/15" : "bg-white dark:bg-white/[0.03] border-gray-200 dark:border-white/[0.06]"
      }`}>
        <div className={`flex items-center gap-2 mb-1.5 flex-wrap ${isCustomer ? "flex-row-reverse" : ""}`}>
          <span className="text-gray-500 dark:text-[#9E9E9E] text-[11px] font-semibold">{entry.author}</span>
          <span className="text-gray-500 dark:text-[#424242] text-[11px]">{entry.time}</span>
        </div>
        {entry.subject && (
          <button onClick={() => setExpanded((v) => !v)} className="text-xs font-semibold text-gray-800 dark:text-[#E0E0E0] mb-1.5 w-full text-left flex items-center gap-1">
            {entry.subject} <ChevronRight className={`w-3 h-3 transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        )}
        {expanded && <p className="text-gray-800 dark:text-[#E0E0E0] text-sm leading-relaxed whitespace-pre-wrap">{entry.text}</p>}
      </div>
    </div>
  );
}

function CommsTab({ contactName, contactPhone, contactEmail, ownerNameStr, onCallRequested }: { contactName: string; contactPhone: string; contactEmail: string; ownerNameStr: string; onCallRequested: () => void }) {
  const [comms, setComms] = useState<CommEntry[]>([]);
  const [composer, setComposer] = useState<"none" | "sms" | "email" | "note">("none");
  const [noteText, setNoteText] = useState("");
  const [smsText, setSmsText] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  function now() { return new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
  function addEntry(entry: Omit<CommEntry, "id">) { setComms((prev) => [{ ...entry, id: String(Date.now()) }, ...prev]); setComposer("none"); }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={onCallRequested} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-blue-400/10 text-blue-400 hover:bg-blue-400/20 border border-blue-400/20"><Phone className="w-3.5 h-3.5" /> Call</button>
        <button onClick={() => setComposer(composer === "sms" ? "none" : "sms")} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold ${composer === "sms" ? "bg-[#2E7D32] text-white" : "bg-[#2E7D32]/10 text-[#2E7D32] hover:bg-[#2E7D32]/20 border border-[#2E7D32]/20"}`}><MessageSquare className="w-3.5 h-3.5" /> Text</button>
        <button onClick={() => setComposer(composer === "email" ? "none" : "email")} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold ${composer === "email" ? "bg-purple-600 text-white" : "bg-purple-400/10 text-purple-400 hover:bg-purple-400/20 border border-purple-400/20"}`}><Mail className="w-3.5 h-3.5" /> Email</button>
        <button onClick={() => setComposer(composer === "note" ? "none" : "note")} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold ${composer === "note" ? "bg-[#FFB300] text-black" : "bg-[#FFB300]/10 text-[#FFB300] hover:bg-[#FFB300]/20 border border-[#FFB300]/20"}`}><StickyNote className="w-3.5 h-3.5" /> Note</button>
      </div>

      {composer === "sms" && (
        <div className="rounded-xl bg-white/[0.04] border border-[#2E7D32]/30 p-4 space-y-3">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-[#2E7D32]"><MessageSquare className="w-4 h-4" /><span className="text-sm font-semibold">Text Message</span></div><button onClick={() => setComposer("none")} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button></div>
          <textarea autoFocus value={smsText} onChange={(e) => setSmsText(e.target.value)} placeholder={`Message to ${contactName}…`} className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm p-3 focus:outline-none resize-none h-24" />
          <div className="flex justify-end"><button onClick={() => { if (smsText.trim()) { addEntry({ type: "sms", direction: "outbound", time: now(), author: ownerNameStr, text: smsText.trim() }); setSmsText(""); } }} disabled={!smsText.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2E7D32] text-white text-xs font-bold disabled:opacity-40"><Send className="w-3.5 h-3.5" /> Send SMS</button></div>
        </div>
      )}
      {composer === "email" && (
        <div className="rounded-xl bg-white/[0.04] border border-purple-400/30 p-4 space-y-3">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-purple-400"><Mail className="w-4 h-4" /><span className="text-sm font-semibold">New Email</span></div><button onClick={() => setComposer("none")} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button></div>
          <input autoFocus value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Subject" className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm px-3 py-2 focus:outline-none" />
          <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder={`Hi ${contactName.split(" ")[0]},`} className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm p-3 focus:outline-none resize-none h-32" />
          <div className="flex justify-end"><button onClick={() => { if (emailSubject.trim() && emailBody.trim()) { addEntry({ type: "email", direction: "outbound", time: now(), author: ownerNameStr, subject: emailSubject.trim(), text: emailBody.trim() }); setEmailSubject(""); setEmailBody(""); } }} disabled={!emailSubject.trim() || !emailBody.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-xs font-bold disabled:opacity-40"><Send className="w-3.5 h-3.5" /> Send Email</button></div>
        </div>
      )}
      {composer === "note" && (
        <div className="rounded-xl bg-[#FFB300]/5 border border-[#FFB300]/20 p-4 space-y-3">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-[#FFB300]"><StickyNote className="w-4 h-4" /><span className="text-sm font-semibold">Add Note</span></div><button onClick={() => setComposer("none")} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button></div>
          <textarea autoFocus value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log next steps, internal notes…" className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm p-3 focus:outline-none resize-none h-24" />
          <div className="flex justify-end"><button onClick={() => { if (noteText.trim()) { addEntry({ type: "note", direction: "log", time: now(), author: ownerNameStr, text: noteText.trim() }); setNoteText(""); } }} disabled={!noteText.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFB300] text-black text-xs font-bold disabled:opacity-40"><CheckCircle2 className="w-3.5 h-3.5" /> Save Note</button></div>
        </div>
      )}

      <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-[#424242]">
        <span className="flex items-center gap-1"><ArrowDownLeft className="w-3 h-3 text-blue-400" /> Customer</span>
        <span className="flex items-center gap-1"><ArrowUpRight className="w-3 h-3 text-[#2E7D32]" /> You</span>
        <span className="flex items-center gap-1"><StickyNote className="w-3 h-3 text-[#FFB300]" /> Note</span>
      </div>

      {comms.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="w-8 h-8 text-[#424242] mx-auto mb-2" />
          <p className="text-sm text-[#616161]">No communications yet</p>
          <p className="text-xs text-[#424242] mt-1">Start by sending a text, email, or adding a note</p>
        </div>
      ) : (
        <div className="space-y-3">{comms.map((c) => <CommEntryCard key={c.id} entry={c} />)}</div>
      )}
    </div>
  );
}

// ─── Detail Helpers ───────────────────────────────────────────────────────────

function DetailField({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">{label}</label>
      <p className="text-sm text-gray-900 dark:text-white">{value || "—"}</p>
    </div>
  );
}

function MoneyField({ label, value, bold }: { label: string; value: number | null | undefined; bold?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">{label}</span>
      <span className={`font-mono text-xs ${bold ? "text-[#2E7D32] font-bold text-sm" : "text-gray-900 dark:text-white"}`}>
        {value != null ? `$${value.toLocaleString()}` : "—"}
      </span>
    </div>
  );
}

// ─── SolarAPP+ Permitting Tab ─────────────────────────────────────────────────

type SolarAppStatus = "not_started" | "drafting" | "ready" | "submitted" | "approved" | "failed";

const SOLARAPP_STATUS_CONFIG: Record<SolarAppStatus, { label: string; color: string; bgColor: string }> = {
  not_started: { label: "Not Started", color: "#6B7280", bgColor: "#6B728015" },
  drafting: { label: "Drafting", color: "#E8A020", bgColor: "#E8A02015" },
  ready: { label: "Ready to Submit", color: "#3B82F6", bgColor: "#3B82F615" },
  submitted: { label: "Submitted", color: "#8B5CF6", bgColor: "#8B5CF615" },
  approved: { label: "Approved", color: "#16A34A", bgColor: "#16A34A15" },
  failed: { label: "Needs Revision", color: "#DC2626", bgColor: "#DC262615" },
};

const INTERCONNECTION_METHODS = [
  { value: "100_PERCENT", label: "100% Rule" },
  { value: "120_PERCENT", label: "120% Rule" },
  { value: "SUM_OF_BREAKERS", label: "Sum of Breakers Rule" },
  { value: "POWER_CONTROL", label: "Power Control System" },
  { value: "SUPPLY_SIDE", label: "Supply Side Connection" },
];

const ROOF_MATERIALS = [
  { value: "ASPHALT_SHINGLE", label: "Asphalt Shingle" },
  { value: "TILE", label: "Tile" },
  { value: "METAL_STANDING_SEAM", label: "Metal (Standing Seam)" },
  { value: "METAL_CORRUGATED", label: "Metal (Corrugated)" },
  { value: "FLAT_MEMBRANE", label: "Flat / Membrane" },
  { value: "WOOD_SHAKE", label: "Wood Shake" },
  { value: "SLATE", label: "Slate" },
];

interface SolarAppFormData {
  utilityCompany: string;
  serviceRatingAmps: string;
  mainPanelAmps: string;
  interconnectionMethod: string;
  ocpdRating: string;
  moduleManufacturer: string;
  moduleModel: string;
  moduleQuantity: string;
  moduleWattage: string;
  fireRatingType: string;
  inverterType: string;
  inverterManufacturer: string;
  inverterModel: string;
  inverterQuantity: string;
  maxVoc: string;
  maxIsc: string;
  mountType: string;
  roofMaterial: string;
  roofPitch: string;
  framingType: string;
  framingSpacing: string;
  attachmentSpacing: string;
  hasStorage: boolean;
  storageManufacturer: string;
  storageModel: string;
  storageQuantity: string;
  ahjName: string;
  ahjSolarappEnabled: boolean;
}

function PermitSection({ id, title, icon: Icon, expandedSection, setExpandedSection, children }: { id: string; title: string; icon: React.ElementType; expandedSection: string | null; setExpandedSection: (id: string | null) => void; children: React.ReactNode }) {
  const isOpen = expandedSection === id;
  return (
    <div className="rounded-xl border border-gray-200 dark:border-white/[0.06] overflow-hidden">
      <button onClick={() => setExpandedSection(isOpen ? null : id)} className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-white/[0.02] hover:bg-gray-100 dark:hover:bg-white/[0.04] transition-colors text-left">
        <Icon className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-semibold text-gray-800 dark:text-[#E0E0E0] flex-1">{title}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 dark:text-[#616161] transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && <div className="px-4 py-4 space-y-3 bg-white dark:bg-transparent">{children}</div>}
    </div>
  );
}

function PermitField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">{label}</label>
      {children}
    </div>
  );
}

function SolarAppTab({ project }: { project: ProjectData }) {
  const [status, setStatus] = useState<SolarAppStatus>(
    project.permittingApprovedAt ? "approved" : project.permittingStartAt ? "drafting" : "not_started"
  );
  const [form, setForm] = useState<SolarAppFormData>({
    utilityCompany: project.utilityCompany || "",
    serviceRatingAmps: "200",
    mainPanelAmps: project.mainPanelAmps ? String(project.mainPanelAmps) : "200",
    interconnectionMethod: "120_PERCENT",
    ocpdRating: "20",
    moduleManufacturer: project.solarPanelBrand || "",
    moduleModel: project.solarPanelModel || "",
    moduleQuantity: project.panelQty ? String(project.panelQty) : "",
    moduleWattage: project.systemSizeKw && project.panelQty ? String(Math.round(project.systemSizeKw * 1000 / project.panelQty)) : "425",
    fireRatingType: "1",
    inverterType: "MICROINVERTER",
    inverterManufacturer: project.inverterBrand || "",
    inverterModel: project.inverterModel || "",
    inverterQuantity: "",
    maxVoc: "",
    maxIsc: "",
    mountType: "FLUSH",
    roofMaterial: "ASPHALT_SHINGLE",
    roofPitch: "4",
    framingType: "RAFTER",
    framingSpacing: "24",
    attachmentSpacing: "48",
    hasStorage: (project.primaryBatteryQty ?? 0) > 0,
    storageManufacturer: project.batteryBrand || "",
    storageModel: project.batteryModel || "",
    storageQuantity: project.primaryBatteryQty ? String(project.primaryBatteryQty) : "1",
    ahjName: project.account.city ? `City of ${project.account.city}` : "",
    ahjSolarappEnabled: false,
  });
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>("ahj");

  const sc = SOLARAPP_STATUS_CONFIG[status];

  function updateField(field: keyof SolarAppFormData, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setValidationErrors([]);
  }

  function validateForm(): string[] {
    const errors: string[] = [];
    if (!form.ahjName) errors.push("AHJ jurisdiction is required");
    if (!form.utilityCompany) errors.push("Utility company is required");
    if (!form.moduleManufacturer) errors.push("Module manufacturer is required");
    if (!form.moduleModel) errors.push("Module model is required");
    if (!form.moduleQuantity || parseInt(form.moduleQuantity) < 1) errors.push("Module quantity must be at least 1");
    if (!form.inverterManufacturer) errors.push("Inverter manufacturer is required");
    if (!form.inverterModel) errors.push("Inverter model is required");
    if (!form.roofPitch) errors.push("Roof pitch is required");
    if (form.hasStorage && !form.storageManufacturer) errors.push("Storage manufacturer is required when storage is included");
    return errors;
  }

  function handleStartDraft() {
    setStatus("drafting");
    setExpandedSection("ahj");
  }

  function handleValidate() {
    const errors = validateForm();
    setValidationErrors(errors);
    if (errors.length === 0) setStatus("ready");
  }

  async function handleSubmit() {
    const errors = validateForm();
    if (errors.length > 0) { setValidationErrors(errors); return; }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 2500));
    setSubmitting(false);
    setStatus("submitted");
    setTimeout(() => setStatus("approved"), 3000);
  }

  const inputCls = "w-full rounded-lg bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm px-3 py-2 focus:outline-none focus:border-blue-500/50 transition-colors";
  const selectCls = `${inputCls} appearance-none`;

  // ── Not Started ──
  if (status === "not_started") {
    return (
      <div className="max-w-lg mx-auto text-center py-12 space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mx-auto">
          <Shield className="w-8 h-8 text-blue-500" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white font-[Manrope]">SolarAPP+ Automated Permitting</h3>
          <p className="text-sm text-gray-500 dark:text-[#9E9E9E] mt-2 max-w-sm mx-auto">
            Submit permit applications through SolarAPP+ for instant automated approval in 310+ jurisdictions.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
          {[{ val: "310+", label: "Jurisdictions" }, { val: "$35", label: "Per Permit" }, { val: "Instant", label: "Approval" }].map(({ val, label }) => (
            <div key={label} className="rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-3">
              <p className="font-mono text-lg font-bold text-blue-500">{val}</p>
              <p className="text-[10px] text-gray-400 dark:text-[#616161] uppercase tracking-wide mt-0.5">{label}</p>
            </div>
          ))}
        </div>
        <button onClick={handleStartDraft} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-bold hover:bg-blue-600 transition-colors">
          <Shield className="w-4 h-4" /> Start Permit Application
        </button>
        <p className="text-[11px] text-gray-400 dark:text-[#424242]">
          Powered by <a href="https://gosolarapp.org" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">SolarAPP+ <ExternalLink className="w-2.5 h-2.5 inline" /></a>
        </p>
      </div>
    );
  }

  // ── Submitted / Approved ──
  if (status === "submitted" || status === "approved") {
    return (
      <div className="max-w-lg mx-auto py-8 space-y-6">
        <div className="rounded-2xl border-2 border-dashed p-8 text-center space-y-4" style={{ borderColor: sc.color + "40" }}>
          {status === "submitted" ? (
            <>
              <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-[Manrope]">Processing Permit Application</h3>
              <p className="text-sm text-gray-500 dark:text-[#9E9E9E]">SolarAPP+ is running automated code compliance checks against NEC, NFPA 70, and local building codes...</p>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-[#16A34A]/10 flex items-center justify-center mx-auto"><Check className="w-8 h-8 text-[#16A34A]" /></div>
              <h3 className="text-lg font-bold text-[#16A34A] font-[Manrope]">Permit Approved</h3>
              <p className="text-sm text-gray-500 dark:text-[#9E9E9E]">SolarAPP+ has verified code compliance and issued an instant permit approval.</p>
            </>
          )}
        </div>
        {status === "approved" && (
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-3">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">Approval Details</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Approval ID", `SAP-${Date.now().toString(36).toUpperCase().slice(-8)}`],
                ["AHJ", form.ahjName],
                ["System Size", project.systemSizeKw ? `${project.systemSizeKw} kW` : "—"],
                ["Modules", `${form.moduleQuantity}× ${form.moduleManufacturer}`],
                ["Inverter", form.inverterManufacturer],
                ["Method", INTERCONNECTION_METHODS.find((m) => m.value === form.interconnectionMethod)?.label || "—"],
                ["Fee", form.hasStorage ? "$60.00" : "$35.00"],
                ["Issued", new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })],
              ].map(([k, v]) => (
                <div key={k} className="bg-gray-50 dark:bg-white/[0.03] rounded-lg p-2.5">
                  <p className="text-gray-400 dark:text-[#616161] text-[10px] uppercase tracking-wide">{k}</p>
                  <p className="text-gray-900 dark:text-white text-xs font-mono mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <button className="flex-1 flex items-center gap-2 justify-center px-3 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-bold hover:bg-[#15803D] transition-colors">
                <FileText className="w-3.5 h-3.5" /> Download Approval PDF
              </button>
              <button className="flex-1 flex items-center gap-2 justify-center px-3 py-2.5 rounded-lg bg-gray-100 dark:bg-white/[0.06] border border-gray-200 dark:border-white/[0.06] text-gray-600 dark:text-[#9E9E9E] text-xs font-bold hover:bg-gray-200 dark:hover:bg-white/[0.08] transition-colors">
                <FileText className="w-3.5 h-3.5" /> Inspection Checklist
              </button>
            </div>
          </div>
        )}
        <div className="rounded-xl bg-blue-500/5 border border-blue-500/15 p-4">
          <p className="text-xs text-gray-500 dark:text-[#9E9E9E] leading-relaxed">
            <strong className="text-blue-500">Next steps:</strong> The approval document includes a detailed inspection checklist. Your field inspector will use this to verify the installation matches the approved design.
          </p>
        </div>
      </div>
    );
  }

  // ── Drafting / Ready / Failed — Form ──
  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-blue-500" />
          <h3 className="text-sm font-bold text-gray-900 dark:text-white font-[Manrope]">SolarAPP+ Permit Application</h3>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ backgroundColor: sc.bgColor, color: sc.color }}>{sc.label}</span>
        </div>
        <a href="https://gosolarapp.org" target="_blank" rel="noopener noreferrer" className="text-[11px] text-blue-500 hover:underline flex items-center gap-1">gosolarapp.org <ExternalLink className="w-3 h-3" /></a>
      </div>

      {validationErrors.length > 0 && (
        <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-3">
          <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4 text-[#D32F2F]" /><span className="text-xs font-semibold text-[#D32F2F]">{validationErrors.length} field{validationErrors.length > 1 ? "s" : ""} need attention</span></div>
          <ul className="space-y-1">{validationErrors.map((err) => <li key={err} className="text-xs text-gray-500 dark:text-[#9E9E9E] flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-[#D32F2F] shrink-0" />{err}</li>)}</ul>
        </div>
      )}

      <PermitSection expandedSection={expandedSection} setExpandedSection={setExpandedSection} id="ahj" title="Jurisdiction (AHJ)" icon={Shield}>
        <div className="grid grid-cols-2 gap-3">
          <PermitField label="AHJ Name"><input value={form.ahjName} onChange={(e) => updateField("ahjName", e.target.value)} placeholder="e.g. City of San Jose" className={inputCls} /></PermitField>
          <PermitField label="SolarAPP+ Enabled">
            <div className="flex items-center gap-3 mt-1">
              <button onClick={() => updateField("ahjSolarappEnabled", !form.ahjSolarappEnabled)} className={`relative w-10 h-5 rounded-full transition-colors ${form.ahjSolarappEnabled ? "bg-[#16A34A]" : "bg-gray-300 dark:bg-white/[0.12]"}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.ahjSolarappEnabled ? "left-5" : "left-0.5"}`} />
              </button>
              <span className="text-xs text-gray-500 dark:text-[#9E9E9E]">{form.ahjSolarappEnabled ? "Yes" : "Not verified"}</span>
            </div>
          </PermitField>
        </div>
      </PermitSection>

      <PermitSection expandedSection={expandedSection} setExpandedSection={setExpandedSection} id="utility" title="Utility & Electrical" icon={Zap}>
        <div className="grid grid-cols-2 gap-3">
          <PermitField label="Utility Company"><input value={form.utilityCompany} onChange={(e) => updateField("utilityCompany", e.target.value)} placeholder="e.g. PG&E" className={inputCls} /></PermitField>
          <PermitField label="Service Rating (Amps)">
            <select value={form.serviceRatingAmps} onChange={(e) => updateField("serviceRatingAmps", e.target.value)} className={selectCls}>
              {["100", "125", "150", "200", "225", "320", "400"].map((a) => <option key={a} value={a}>{a}A</option>)}
            </select>
          </PermitField>
          <PermitField label="Main Panel Rating (Amps)">
            <select value={form.mainPanelAmps} onChange={(e) => updateField("mainPanelAmps", e.target.value)} className={selectCls}>
              {["100", "125", "150", "200", "225"].map((a) => <option key={a} value={a}>{a}A</option>)}
            </select>
          </PermitField>
          <PermitField label="Interconnection Method">
            <select value={form.interconnectionMethod} onChange={(e) => updateField("interconnectionMethod", e.target.value)} className={selectCls}>
              {INTERCONNECTION_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </PermitField>
          <PermitField label="PV OCPD Rating (Amps)"><input value={form.ocpdRating} onChange={(e) => updateField("ocpdRating", e.target.value)} placeholder="20" className={inputCls} /></PermitField>
        </div>
      </PermitSection>

      <PermitSection expandedSection={expandedSection} setExpandedSection={setExpandedSection} id="modules" title="PV Modules" icon={Sun}>
        <div className="grid grid-cols-2 gap-3">
          <PermitField label="Manufacturer"><input value={form.moduleManufacturer} onChange={(e) => updateField("moduleManufacturer", e.target.value)} placeholder="e.g. REC, Q Cells" className={inputCls} /></PermitField>
          <PermitField label="Model"><input value={form.moduleModel} onChange={(e) => updateField("moduleModel", e.target.value)} placeholder="e.g. REC Alpha Pure-R 430" className={inputCls} /></PermitField>
          <PermitField label="Quantity"><input value={form.moduleQuantity} onChange={(e) => updateField("moduleQuantity", e.target.value)} placeholder="24" type="number" min="1" max="500" className={inputCls} /></PermitField>
          <PermitField label="Wattage (W)"><input value={form.moduleWattage} onChange={(e) => updateField("moduleWattage", e.target.value)} placeholder="425" type="number" className={inputCls} /></PermitField>
          <PermitField label="Fire Rating Type">
            <select value={form.fireRatingType} onChange={(e) => updateField("fireRatingType", e.target.value)} className={selectCls}>
              <option value="1">Type 1</option><option value="2">Type 2</option><option value="3">Type 3</option>
            </select>
          </PermitField>
        </div>
        {form.moduleQuantity && form.moduleWattage && (
          <div className="rounded-lg bg-[#FFB300]/5 border border-[#FFB300]/15 px-3 py-2 mt-1">
            <p className="text-xs text-gray-500 dark:text-[#9E9E9E]">System size: <span className="font-mono font-semibold text-[#FFB300]">{((parseInt(form.moduleQuantity) * parseInt(form.moduleWattage)) / 1000).toFixed(2)} kW</span></p>
          </div>
        )}
      </PermitSection>

      <PermitSection expandedSection={expandedSection} setExpandedSection={setExpandedSection} id="inverter" title="Inverter" icon={Zap}>
        <div className="grid grid-cols-2 gap-3">
          <PermitField label="Type">
            <select value={form.inverterType} onChange={(e) => updateField("inverterType", e.target.value)} className={selectCls}>
              <option value="MICROINVERTER">Microinverter</option><option value="STRING">String Inverter</option><option value="HYBRID">Hybrid Inverter</option>
            </select>
          </PermitField>
          <PermitField label="Manufacturer"><input value={form.inverterManufacturer} onChange={(e) => updateField("inverterManufacturer", e.target.value)} placeholder="e.g. Enphase, SolarEdge" className={inputCls} /></PermitField>
          <PermitField label="Model"><input value={form.inverterModel} onChange={(e) => updateField("inverterModel", e.target.value)} placeholder="e.g. IQ8+" className={inputCls} /></PermitField>
          <PermitField label="Quantity"><input value={form.inverterQuantity} onChange={(e) => updateField("inverterQuantity", e.target.value)} placeholder={form.inverterType === "MICROINVERTER" ? form.moduleQuantity || "24" : "1"} type="number" min="1" className={inputCls} /></PermitField>
          {form.inverterType === "STRING" && (
            <>
              <PermitField label="Max Voc (V)"><input value={form.maxVoc} onChange={(e) => updateField("maxVoc", e.target.value)} placeholder="480" type="number" className={inputCls} /></PermitField>
              <PermitField label="Max Isc (A)"><input value={form.maxIsc} onChange={(e) => updateField("maxIsc", e.target.value)} placeholder="12" type="number" className={inputCls} /></PermitField>
            </>
          )}
        </div>
      </PermitSection>

      <PermitSection expandedSection={expandedSection} setExpandedSection={setExpandedSection} id="roof" title="Racking & Roof" icon={Home}>
        <div className="grid grid-cols-2 gap-3">
          <PermitField label="Mount Type">
            <select value={form.mountType} onChange={(e) => updateField("mountType", e.target.value)} className={selectCls}>
              <option value="FLUSH">Flush Mount</option><option value="TILT">Tilt-Up</option>
            </select>
          </PermitField>
          <PermitField label="Roof Material">
            <select value={form.roofMaterial} onChange={(e) => updateField("roofMaterial", e.target.value)} className={selectCls}>
              {ROOF_MATERIALS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </PermitField>
          <PermitField label="Roof Pitch (/12)"><input value={form.roofPitch} onChange={(e) => updateField("roofPitch", e.target.value)} placeholder="4" type="number" min="0" max="12" step="0.25" className={inputCls} /></PermitField>
          <PermitField label="Framing Type">
            <select value={form.framingType} onChange={(e) => updateField("framingType", e.target.value)} className={selectCls}>
              <option value="RAFTER">Rafter</option><option value="TRUSS">Truss</option>
            </select>
          </PermitField>
          <PermitField label="Framing Spacing (in)">
            <select value={form.framingSpacing} onChange={(e) => updateField("framingSpacing", e.target.value)} className={selectCls}>
              {["16", "24", "32", "48"].map((s) => <option key={s} value={s}>{s}&quot;</option>)}
            </select>
          </PermitField>
          <PermitField label="Attachment Spacing (in)"><input value={form.attachmentSpacing} onChange={(e) => updateField("attachmentSpacing", e.target.value)} placeholder="48" type="number" min="12" max="72" className={inputCls} /></PermitField>
        </div>
      </PermitSection>

      <PermitSection expandedSection={expandedSection} setExpandedSection={setExpandedSection} id="storage" title="Energy Storage (Optional)" icon={BatteryCharging}>
        <div className="flex items-center gap-3 mb-2">
          <button onClick={() => updateField("hasStorage", !form.hasStorage)} className={`relative w-10 h-5 rounded-full transition-colors ${form.hasStorage ? "bg-blue-500" : "bg-gray-300 dark:bg-white/[0.12]"}`}>
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.hasStorage ? "left-5" : "left-0.5"}`} />
          </button>
          <span className="text-xs text-gray-500 dark:text-[#9E9E9E]">Include battery storage (+$25 SolarAPP+ fee)</span>
        </div>
        {form.hasStorage && (
          <div className="grid grid-cols-2 gap-3">
            <PermitField label="Manufacturer"><input value={form.storageManufacturer} onChange={(e) => updateField("storageManufacturer", e.target.value)} placeholder="e.g. Tesla, Enphase" className={inputCls} /></PermitField>
            <PermitField label="Model"><input value={form.storageModel} onChange={(e) => updateField("storageModel", e.target.value)} placeholder="e.g. Powerwall 3" className={inputCls} /></PermitField>
            <PermitField label="Quantity"><input value={form.storageQuantity} onChange={(e) => updateField("storageQuantity", e.target.value)} placeholder="1" type="number" min="1" max="10" className={inputCls} /></PermitField>
          </div>
        )}
      </PermitSection>

      <div className="rounded-xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200 dark:border-white/[0.06] p-4 space-y-3">
        <div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-[#9E9E9E]">SolarAPP+ admin fee</span><span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">$35.00</span></div>
        {form.hasStorage && <div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-[#9E9E9E]">Storage add-on</span><span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">$25.00</span></div>}
        <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-900 dark:text-white">Total</span>
          <span className="font-mono text-sm font-bold text-blue-500">${form.hasStorage ? "60.00" : "35.00"}</span>
        </div>
        <p className="text-[10px] text-gray-400 dark:text-[#424242]">+ jurisdiction permit fee (varies by AHJ, collected separately)</p>
      </div>

      <div className="flex gap-3">
        {status === "drafting" && (
          <button onClick={handleValidate} className="flex-1 flex items-center gap-2 justify-center px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/[0.06] border border-gray-200 dark:border-white/[0.06] text-gray-700 dark:text-[#E0E0E0] text-sm font-bold hover:bg-gray-200 dark:hover:bg-white/[0.08] transition-colors">
            <CheckCircle2 className="w-4 h-4" /> Validate Application
          </button>
        )}
        <button onClick={handleSubmit} disabled={submitting || status === "drafting"} className="flex-1 flex items-center gap-2 justify-center px-4 py-2.5 rounded-xl bg-blue-500 text-white text-sm font-bold hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting to SolarAPP+...</> : <><Shield className="w-4 h-4" /> Submit to SolarAPP+</>}
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProjectDetailClient({ project: proj }: Props) {
  const [activeTab, setActiveTab] = useState<"comms" | "details" | "contract" | "permitting" | "files">("comms");
  const [callOpen, setCallOpen] = useState(false);
  const [tasks, setTasks] = useState(proj.tasks);
  const [documents, setDocuments] = useState(proj.documents);
  const [showNewTask, setShowNewTask] = useState(false);
  const [undoTaskId, setUndoTaskId] = useState<string | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fetchDocs = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents?accountId=${proj.account.id}`);
      if (res.ok) setDocuments(await res.json());
    } catch {}
  }, [proj.account.id]);

  const days = daysOpen(proj.createdAt);
  const addr = accountAddress(proj.account);
  const contactName = accountFullName(proj.account);
  const contactPhone = proj.account.phone || "";
  const contactEmail = proj.account.email || "";
  const ownerNameStr = "You";
  const initials = `${proj.account.firstName[0] || ""}${proj.account.lastName[0] || ""}`.toUpperCase();

  const milestones = [
    { label: "Contract Signed", date: proj.contractSignedAt },
    { label: "Permitting Started", date: proj.permittingStartAt },
    { label: "Permitting Approved", date: proj.permittingApprovedAt },
    { label: "Install Scheduled", date: proj.installScheduledAt },
    { label: "Install Completed", date: proj.installCompletedAt },
    { label: "Inspection", date: proj.inspectionAt },
    { label: "PTO Submitted", date: proj.ptoSubmittedAt },
    { label: "PTO Granted", date: proj.ptoGrantedAt },
    { label: "Completed", date: proj.completedAt },
  ];

  function handleCallLogged(entry: CallLogEntry) { setCallOpen(false); }

  const tabLabels: Record<string, string> = { comms: "Communications", details: "Details", contract: "Contract", permitting: "Permitting", files: "Files" };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {callOpen && <CallPage contactName={contactName} contactPhone={contactPhone} onClose={() => setCallOpen(false)} onCallLogged={handleCallLogged} />}

      {/* Top Bar */}
      <div className="px-6 py-3 border-b border-gray-200 dark:border-white/[0.06] shrink-0 bg-white dark:bg-[#0D1117]">
        <div className="flex items-center gap-3 mb-3">
          <Link href="/crm/projects" className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-1.5 text-sm">
            <ArrowLeft className="w-4 h-4" /> Projects
          </Link>
          <span className="text-gray-300 dark:text-[#2A2A2A]">/</span>
          <span className="text-gray-500 dark:text-[#9E9E9E] text-sm">{contactName}</span>
        </div>
        <StageStepper current={proj.stage} />
      </div>

      {/* Body: 3 columns */}
      <div className="flex-1 overflow-hidden flex">

        {/* LEFT — Contact + Metrics */}
        <div className="w-[260px] shrink-0 border-r border-gray-200 dark:border-white/[0.06] overflow-y-auto p-4 space-y-4">
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">{initials}</div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 dark:text-white font-semibold text-sm">{contactName}</p>
                <p className="text-gray-400 dark:text-[#616161] text-[11px]">{proj.account.source || "Direct"}</p>
              </div>
              <Link href={`/crm/accounts/${proj.account.id}`} className="text-gray-400 hover:text-blue-400 transition-colors" title="Edit Account">
                <Pencil className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {addr && <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs"><MapPin className="w-3.5 h-3.5 shrink-0" /><span>{addr}</span></div>}
              {contactPhone && (
                <button onClick={() => setCallOpen(true)} className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs hover:text-blue-400 group w-full text-left">
                  <Phone className="w-3.5 h-3.5 shrink-0 group-hover:text-blue-400" /><span className="group-hover:underline">{contactPhone}</span>
                </button>
              )}
              {contactEmail && <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs"><Mail className="w-3.5 h-3.5 shrink-0" /> {contactEmail}</div>}
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs"><Clock className="w-3.5 h-3.5 shrink-0" /> Open {days} days</div>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold mb-3">System</p>
            <div className="space-y-3">
              {[
                { icon: Zap, label: "System Size", val: proj.systemSizeKw ? `${proj.systemSizeKw} kW` : "—", color: "text-[#FFB300]" },
                { icon: Sun, label: "Annual kWh", val: proj.annualKwh ? `${proj.annualKwh.toLocaleString()} kWh` : "—", color: "text-orange-400" },
                { icon: DollarSign, label: "Net Price", val: proj.netPrice ? `$${proj.netPrice.toLocaleString()}` : "—", color: "text-[#2E7D32]" },
              ].map(({ icon: Icon, label, val, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><Icon className={`w-3.5 h-3.5 ${color}`} /><span className="text-gray-500 dark:text-[#9E9E9E] text-xs">{label}</span></div>
                  <span className={`font-mono text-xs font-semibold ${color}`}>{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold mb-3">Milestones</p>
            <div className="space-y-2">
              {milestones.map(({ label, date }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">{label}</span>
                  {date ? <span className="text-xs font-mono text-[#2E7D32]">{new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span> : <span className="text-xs text-gray-400 dark:text-[#424242]">—</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER — Tabs */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex border-b border-gray-200 dark:border-white/[0.06] px-4 shrink-0">
            {(["comms", "details", "contract", "permitting", "files"] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${activeTab === tab ? "border-blue-500 text-blue-500" : "border-transparent text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white"}`}>
                {tabLabels[tab]}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === "comms" && <CommsTab contactName={contactName} contactPhone={contactPhone} contactEmail={contactEmail} ownerNameStr={ownerNameStr} onCallRequested={() => setCallOpen(true)} />}

            {activeTab === "details" && (
              <div className="space-y-4 max-w-2xl">
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">Contact Information</p>
                    <Link href={`/crm/accounts/${proj.account.id}`} className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-400 transition-colors"><Pencil className="w-3 h-3" /> Edit Account</Link>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Name" value={contactName} />
                    <DetailField label="Phone" value={contactPhone} />
                    <DetailField label="Email" value={contactEmail} />
                    <DetailField label="Address" value={addr} />
                    <DetailField label="Source" value={proj.account.source} />
                    <DetailField label="Priority" value={proj.priority} />
                  </div>
                </div>

                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">Project Details</p>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Lead Source" value={proj.leadSource} />
                    <DetailField label="Booked By" value={proj.bookedBy} />
                    <DetailField label="Referral" value={proj.isReferral ? "Yes" : "No"} />
                    <DetailField label="Utility Company" value={proj.utilityCompany} />
                    <DetailField label="Utility Bill" value={proj.utilityBill != null ? `$${proj.utilityBill.toLocaleString()}/mo` : null} />
                    <DetailField label="Annual kWh" value={proj.annualKwh ? `${proj.annualKwh.toLocaleString()} kWh` : null} />
                  </div>
                </div>

                {proj.notes && (
                  <div className="rounded-xl bg-[#FFB300]/5 border border-[#FFB300]/15 p-4">
                    <div className="flex items-center gap-2 mb-2"><StickyNote className="w-4 h-4 text-[#FFB300]" /><span className="text-sm font-semibold text-[#FFB300]">Notes</span></div>
                    <p className="text-gray-800 dark:text-[#E0E0E0] text-sm leading-relaxed whitespace-pre-wrap">{proj.notes}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "contract" && (
              <div className="space-y-4 max-w-2xl">
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2"><Sun className="w-3.5 h-3.5" /> Solar Equipment</p>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Solar Panel Brand" value={proj.solarPanelBrand} />
                    <DetailField label="Solar Panel Model" value={proj.solarPanelModel} />
                    <DetailField label="Inverter Brand" value={proj.inverterBrand} />
                    <DetailField label="Inverter Model" value={proj.inverterModel} />
                    <DetailField label="Panel Quantity" value={proj.panelQty?.toString()} />
                    <DetailField label="System Size" value={proj.systemSizeKw ? `${proj.systemSizeKw} kW` : null} />
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2"><BatteryCharging className="w-3.5 h-3.5" /> Battery & Backup</p>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Battery Brand" value={proj.batteryBrand} />
                    <DetailField label="Battery Model" value={proj.batteryModel} />
                    <DetailField label="Primary Battery Qty" value={proj.primaryBatteryQty?.toString()} />
                    <DetailField label="Expansion Battery Qty" value={proj.expansionBatteryQty?.toString()} />
                    <DetailField label="Backup" value={proj.isBackup ? "Yes" : "No"} />
                    <DetailField label="Backup Type" value={proj.backupType} />
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2"><Home className="w-3.5 h-3.5" /> Property</p>
                  <div className="grid grid-cols-3 gap-4">
                    <DetailField label="Roof Type" value={proj.roofType} />
                    <DetailField label="Stories" value={proj.stories?.toString()} />
                    <DetailField label="Main Panel Amps" value={proj.mainPanelAmps ? `${proj.mainPanelAmps}A` : null} />
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-3">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2"><DollarSign className="w-3.5 h-3.5" /> Pricing</p>
                  <div className="space-y-2">
                    <MoneyField label="Solar Amount" value={proj.solarAmount} />
                    <MoneyField label="Battery Amount" value={proj.batteryAmount} />
                    <MoneyField label="Roof Amount" value={proj.roofAmount} />
                    <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2"><MoneyField label="Contract Amount" value={proj.contractAmount} /></div>
                    <MoneyField label="Prepaid Amount" value={proj.prepaidAmount} />
                    <MoneyField label="Gross Price" value={proj.grossPrice} />
                    <MoneyField label="Net Price" value={proj.netPrice} />
                    <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2"><MoneyField label="Total Revenue" value={proj.totalRevenue} bold /></div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "permitting" && <SolarAppTab project={proj} />}

            {activeTab === "files" && (
              <div className="space-y-4">
                <DocumentUploader accountId={proj.account.id} onUploaded={fetchDocs} />
                <DocumentList documents={documents} onRefresh={fetchDocs} />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Tasks (wider panel) */}
        <div className="w-[300px] shrink-0 border-l border-gray-200 dark:border-white/[0.06] overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-900 dark:text-white text-sm font-semibold">Tasks</p>
            <button onClick={() => setShowNewTask(true)} className="text-[#2E7D32] hover:text-gray-900 dark:hover:text-white transition-colors"><Plus className="w-4 h-4" /></button>
          </div>

          {showNewTask && (
            <div className="mb-3">
              <NewTaskForm
                defaultRelated={{ type: "project", id: proj.id, label: `Project: ${contactName}` }}
                onCreated={(task) => { setTasks((prev) => [...prev, task]); setShowNewTask(false); }}
                onCancel={() => setShowNewTask(false)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            {tasks.map((task) => {
              const isDone = task.status === "DONE" || task.status === "CANCELLED";
              const isInProgress = task.status === "IN_PROGRESS";
              const isUrgent = task.priority === "URGENT" || task.priority === "HIGH";
              const canCycle = task.status === "OPEN" || task.status === "IN_PROGRESS";
              return (
                <div key={task.id} className={`flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors ${isDone ? "opacity-50" : ""}`}>
                  <button disabled={!canCycle} onClick={async () => {
                    if (!canCycle) return;
                    const result = await cycleTaskStatus(task.id);
                    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: result.status, completedAt: result.completedAt } : t));
                    if (result.status === "DONE") { if (undoTimerRef.current) clearTimeout(undoTimerRef.current); setUndoTaskId(task.id); undoTimerRef.current = setTimeout(() => setUndoTaskId(null), 1500); }
                  }} className="shrink-0 mt-0.5 disabled:cursor-default" title={task.status === "OPEN" ? "Mark in progress" : task.status === "IN_PROGRESS" ? "Mark done" : ""}>
                    {isDone ? <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" /> : isInProgress ? <Clock className="w-4 h-4 text-[#E8A020] hover:text-[#2E7D32] transition-colors cursor-pointer" /> : <Circle className="w-4 h-4 text-gray-500 dark:text-[#424242] hover:text-[#E8A020] transition-colors cursor-pointer" />}
                  </button>
                  {isDone && undoTaskId === task.id && (
                    <button onClick={async () => { if (undoTimerRef.current) clearTimeout(undoTimerRef.current); setUndoTaskId(null); const result = await undoTaskCompletion(task.id); setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: result.status, completedAt: result.completedAt } : t)); }} className="shrink-0 mt-0.5 p-0.5 rounded text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all" title="Undo">
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-tight ${isDone ? "line-through text-gray-400 dark:text-[#616161]" : "text-gray-800 dark:text-[#E0E0E0]"}`}>{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {task.dueAt && <span className={`text-[11px] ${isUrgent && !isDone ? "text-[#FFB300]" : "text-gray-400 dark:text-[#616161]"}`}>{new Date(task.dueAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>}
                      {task.assignee && <span className="text-[11px] text-gray-400 dark:text-[#424242]">{task.assignee.firstName} {task.assignee.lastName?.[0]}.</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            {tasks.length === 0 && !showNewTask && <p className="text-xs text-gray-500 dark:text-[#424242] text-center py-4">No tasks</p>}
          </div>

          <div className="mt-6 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold mb-3">Pricing</p>
            <div className="space-y-2">
              <MoneyField label="Gross price" value={proj.grossPrice} />
              {proj.netPrice != null && <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2"><MoneyField label="Net Price" value={proj.netPrice} bold /></div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
