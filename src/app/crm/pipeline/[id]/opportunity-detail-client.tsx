"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useCallback, useRef } from "react";
import CallPage, { type CallLogEntry } from "@/components/crm/CallPage";
import DocumentUploader from "@/components/crm/DocumentUploader";
import DocumentList, { type SerializedDocument } from "@/components/crm/DocumentList";
import NewTaskForm from "@/components/crm/NewTaskForm";
import { cycleTaskStatus, undoTaskCompletion } from "@/lib/task-actions";
import { closeOpportunityWon, closeOpportunityLost, updateOpportunity } from "@/lib/crm-actions";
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
  ExternalLink,
  Clock,
  User,
  Home,
  Plus,
  Undo2,
  MessageSquare,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  X,
  Send,
  ArrowUpRight,
  ArrowDownLeft,
  BatteryCharging,
  Pencil,
  Save,
} from "lucide-react";
import CloseModal from "@/components/crm/CloseModal";
import QuoteSummaryCard from "@/components/crm/QuoteSummaryCard";
import QuoteTab from "@/components/crm/QuoteTab";
import type { SavedQuote } from "@/lib/hub/types";
import {
  OPPORTUNITY_STAGES,
  accountFullName,
  accountAddress,
  ownerName as getOwnerName,
  daysOpen,
  type CloseOutcome,
  type LostReason,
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

interface OpportunityData {
  id: string;
  stage: string;
  priority: string;
  systemSizeKw: number | null;
  annualKwh: number | null;
  grossPrice: number | null;
  itcAmount: number | null;
  netPrice: number | null;
  financingType: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  // New detail fields
  leadSource: string | null;
  bookedBy: string | null;
  isReferral: boolean;
  appointmentAt: string | null;
  designLink: string | null;
  utilityCompany: string | null;
  utilityBill: number | null;
  // Contract fields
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
  owner: { firstName: string | null; lastName: string | null } | null;
  tasks: Task[];
}

interface Props {
  opportunity: OpportunityData;
  initialDocuments: SerializedDocument[];
}

// ─── Stage Stepper ────────────────────────────────────────────────────────────

function StageStepper({ current, onCloseClick }: { current: string; onCloseClick?: () => void }) {
  const stages = OPPORTUNITY_STAGES;
  const currentIdx = stages.findIndex((s) => s.key === current);
  const isClosed = current === "CLOSED_WON" || current === "CLOSED_LOST";
  return (
    <div className="flex items-center gap-0 flex-wrap">
      {stages.map((stage, idx) => {
        const isClosedStage = stage.key === "CLOSED";
        const isActive = isClosedStage ? isClosed : idx === currentIdx;
        const isPast = !isClosedStage && idx < currentIdx;
        const content = (
          <span
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-all ${
              isActive ? "text-white font-bold" : isPast ? "text-[#2E7D32] bg-[#2E7D32]/10" : "text-gray-500 dark:text-[#424242]"
            } ${isClosedStage && !isClosed ? "hover:bg-gray-200 dark:hover:bg-white/10 cursor-pointer" : ""}`}
            style={isActive ? { backgroundColor: isClosed && current === "CLOSED_WON" ? "#16A34A" : isClosed && current === "CLOSED_LOST" ? "#DC2626" : stage.color } : {}}
          >
            {isClosedStage && isClosed ? (current === "CLOSED_WON" ? "Won" : "Lost") : stage.label}
          </span>
        );
        return (
          <div key={stage.key} className="flex items-center">
            {isClosedStage && !isClosed && onCloseClick ? (
              <button onClick={onCloseClick}>{content}</button>
            ) : (
              content
            )}
            {idx < stages.length - 1 && (
              <ChevronRight className={`w-3 h-3 mx-0.5 ${isPast ? "text-[#2E7D32]" : "text-gray-300 dark:text-[#2A2A2A]"}`} />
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

function DirectionBadge({ entry }: { entry: CommEntry }) {
  if (entry.direction === "log") return null;
  const isIn = entry.direction === "inbound";
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded ${
      isIn ? "bg-blue-400/10 text-blue-400" : "bg-[#2E7D32]/10 text-[#2E7D32]"
    }`}>
      {isIn ? <ArrowDownLeft className="w-2.5 h-2.5" /> : <ArrowUpRight className="w-2.5 h-2.5" />}
      {isIn ? "Received" : "Sent"}
    </span>
  );
}

function CommEntryCard({ entry }: { entry: CommEntry }) {
  const [expanded, setExpanded] = useState(entry.type !== "email");
  const isCustomer = entry.direction === "inbound";
  return (
    <div className={`flex gap-3 ${isCustomer ? "flex-row-reverse" : ""}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
        isCustomer ? "bg-blue-400/10" : "bg-gray-50 dark:bg-white/[0.06]"
      }`}>
        <CommIcon entry={entry} />
      </div>
      <div className={`flex-1 rounded-xl border p-3.5 ${
        isCustomer
          ? "bg-blue-400/5 border-blue-400/15"
          : entry.type === "note"
          ? "bg-[#FFB300]/5 border-[#FFB300]/15"
          : "bg-white dark:bg-white/[0.03] border-gray-200 dark:border-white/[0.06]"
      }`}>
        <div className={`flex items-center gap-2 mb-1.5 flex-wrap ${isCustomer ? "flex-row-reverse" : ""}`}>
          <span className="text-gray-500 dark:text-[#9E9E9E] text-[11px] font-semibold">{entry.author}</span>
          <span className="text-gray-500 dark:text-[#424242] text-[11px]">{entry.time}</span>
          <DirectionBadge entry={entry} />
          {entry.type === "call" && entry.duration && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
              entry.outcome === "missed" ? "bg-[#D32F2F]/10 text-[#D32F2F]" : "bg-blue-400/10 text-blue-400"
            }`}>
              {entry.outcome === "missed" ? "Missed" : entry.outcome === "voicemail" ? "Voicemail" : `${entry.duration}`}
            </span>
          )}
        </div>
        {entry.subject && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-semibold text-gray-800 dark:text-[#E0E0E0] mb-1.5 hover:text-gray-900 dark:hover:text-white transition-colors w-full text-left flex items-center gap-1"
          >
            {entry.subject}
            <ChevronRight className={`w-3 h-3 transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        )}
        {expanded && (
          <p className="text-gray-800 dark:text-[#E0E0E0] text-sm leading-relaxed whitespace-pre-wrap">{entry.text}</p>
        )}
      </div>
    </div>
  );
}

// ─── Compose Panels ───────────────────────────────────────────────────────────

function SMSComposer({ contactName, contactPhone, onSend, onCancel }: { contactName: string; contactPhone: string; onSend: (text: string) => void; onCancel: () => void }) {
  const [text, setText] = useState("");
  return (
    <div className="rounded-xl bg-white/[0.04] border border-[#2E7D32]/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#2E7D32]">
          <MessageSquare className="w-4 h-4" />
          <span className="text-sm font-semibold">Text Message</span>
          <span className="text-xs text-gray-400 dark:text-[#616161]">to {contactPhone}</span>
        </div>
        <button onClick={onCancel} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors"><X className="w-4 h-4" /></button>
      </div>
      <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={`Message to ${contactName}…`} className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-[#2E7D32]/50 resize-none h-24" />
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-gray-500 dark:text-[#424242]">{text.length} / 160 chars</span>
        <button onClick={() => { if (text.trim()) { onSend(text.trim()); setText(""); } }} disabled={!text.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#1B5E20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <Send className="w-3.5 h-3.5" /> Send SMS
        </button>
      </div>
    </div>
  );
}

function EmailComposer({ contactName, contactEmail, onSend, onCancel }: { contactName: string; contactEmail: string; onSend: (subject: string, body: string) => void; onCancel: () => void }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  return (
    <div className="rounded-xl bg-white/[0.04] border border-purple-400/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-purple-400">
          <Mail className="w-4 h-4" />
          <span className="text-sm font-semibold">New Email</span>
          <span className="text-xs text-gray-400 dark:text-[#616161]">to {contactEmail}</span>
        </div>
        <button onClick={onCancel} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors"><X className="w-4 h-4" /></button>
      </div>
      <input autoFocus value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] px-3 py-2 focus:outline-none focus:border-purple-400/40" />
      <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={`Hi ${contactName.split(" ")[0]},\n\n`} className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-purple-400/40 resize-none h-32" />
      <div className="flex items-center justify-end">
        <button onClick={() => { if (subject.trim() && body.trim()) { onSend(subject.trim(), body.trim()); } }} disabled={!subject.trim() || !body.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <Send className="w-3.5 h-3.5" /> Send Email
        </button>
      </div>
    </div>
  );
}

function CallLogger({ contactPhone, onLog, onCancel }: { contactPhone: string; onLog: (outcome: "answered" | "missed" | "voicemail", duration: string, notes: string) => void; onCancel: () => void }) {
  const [outcome, setOutcome] = useState<"answered" | "missed" | "voicemail">("answered");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  return (
    <div className="rounded-xl bg-white/[0.04] border border-blue-400/30 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-blue-400">
          <PhoneCall className="w-4 h-4" />
          <span className="text-sm font-semibold">Log Phone Call</span>
          <span className="text-xs text-gray-400 dark:text-[#616161]">{contactPhone}</span>
        </div>
        <button onClick={onCancel} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors"><X className="w-4 h-4" /></button>
      </div>
      <div className="flex gap-2">
        {(["answered", "missed", "voicemail"] as const).map((o) => (
          <button key={o} onClick={() => setOutcome(o)} className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
            outcome === o
              ? o === "answered" ? "bg-blue-400/20 text-blue-400 border border-blue-400/40"
                : o === "missed" ? "bg-[#D32F2F]/20 text-[#D32F2F] border border-[#D32F2F]/40"
                : "bg-[#FFB300]/20 text-[#FFB300] border border-[#FFB300]/40"
              : "bg-white/[0.04] text-gray-400 dark:text-[#616161] border border-gray-200 dark:border-white/[0.06] hover:text-gray-900 dark:hover:text-white"
          }`}>{o}</button>
        ))}
      </div>
      {outcome === "answered" && (
        <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Duration (e.g. 12 min)" className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] px-3 py-2 focus:outline-none focus:border-blue-400/40" />
      )}
      <textarea autoFocus value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Call notes — what was discussed, next steps…" className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-blue-400/40 resize-none h-24" />
      <div className="flex items-center justify-end">
        <button onClick={() => { if (notes.trim()) { onLog(outcome, duration || "0 min", notes.trim()); } }} disabled={!notes.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <CheckCircle2 className="w-3.5 h-3.5" /> Save Call Log
        </button>
      </div>
    </div>
  );
}

// ─── Communications Tab ───────────────────────────────────────────────────────

function CommsTab({ contactName, contactPhone, contactEmail, ownerNameStr, onCallRequested }: { contactName: string; contactPhone: string; contactEmail: string; ownerNameStr: string; onCallRequested: () => void }) {
  const [comms, setComms] = useState<CommEntry[]>([]);
  const [composer, setComposer] = useState<"none" | "sms" | "email" | "note">("none");
  const [noteText, setNoteText] = useState("");

  function now() { return new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
  function addEntry(entry: Omit<CommEntry, "id">) { setComms((prev) => [{ ...entry, id: String(Date.now()) }, ...prev]); setComposer("none"); }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={onCallRequested} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all bg-blue-400/10 text-blue-400 hover:bg-blue-400/20 border border-blue-400/20">
          <Phone className="w-3.5 h-3.5" /> Call
        </button>
        <button onClick={() => setComposer(composer === "sms" ? "none" : "sms")} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${composer === "sms" ? "bg-[#2E7D32] text-white" : "bg-[#2E7D32]/10 text-[#2E7D32] hover:bg-[#2E7D32]/20 border border-[#2E7D32]/20"}`}>
          <MessageSquare className="w-3.5 h-3.5" /> Text
        </button>
        <button onClick={() => setComposer(composer === "email" ? "none" : "email")} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${composer === "email" ? "bg-purple-600 text-white" : "bg-purple-400/10 text-purple-400 hover:bg-purple-400/20 border border-purple-400/20"}`}>
          <Mail className="w-3.5 h-3.5" /> Email
        </button>
        <button onClick={() => setComposer(composer === "note" ? "none" : "note")} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${composer === "note" ? "bg-[#FFB300] text-black" : "bg-[#FFB300]/10 text-[#FFB300] hover:bg-[#FFB300]/20 border border-[#FFB300]/20"}`}>
          <StickyNote className="w-3.5 h-3.5" /> Note
        </button>
      </div>

      {composer === "sms" && <SMSComposer contactName={contactName} contactPhone={contactPhone} onSend={(t) => addEntry({ type: "sms", direction: "outbound", time: now(), author: ownerNameStr, text: t })} onCancel={() => setComposer("none")} />}
      {composer === "email" && <EmailComposer contactName={contactName} contactEmail={contactEmail} onSend={(s, b) => addEntry({ type: "email", direction: "outbound", time: now(), author: ownerNameStr, subject: s, text: b })} onCancel={() => setComposer("none")} />}
      {composer === "note" && (
        <div className="rounded-xl bg-[#FFB300]/5 border border-[#FFB300]/20 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#FFB300]"><StickyNote className="w-4 h-4" /><span className="text-sm font-semibold">Add Note</span></div>
            <button onClick={() => setComposer("none")} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors"><X className="w-4 h-4" /></button>
          </div>
          <textarea autoFocus value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log next steps, internal notes, or context…" className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-[#FFB300]/40 resize-none h-24" />
          <div className="flex justify-end">
            <button onClick={() => { if (noteText.trim()) { addEntry({ type: "note", direction: "log", time: now(), author: ownerNameStr, text: noteText.trim() }); setNoteText(""); } }} disabled={!noteText.trim()} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFB300] text-black text-xs font-bold hover:bg-[#FF8F00] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <CheckCircle2 className="w-3.5 h-3.5" /> Save Note
            </button>
          </div>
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
        <div className="space-y-3">
          {comms.map((c) => <CommEntryCard key={c.id} entry={c} />)}
        </div>
      )}
    </div>
  );
}

// ─── Detail Field Helpers ─────────────────────────────────────────────────────

const inputClass = "w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.12] text-gray-900 dark:text-white text-sm px-2.5 py-1.5 focus:outline-none focus:border-[#E8A020]/50";

function DetailField({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">{label}</label>
      <p className="text-sm text-gray-900 dark:text-white">{value || "—"}</p>
    </div>
  );
}

function EditableTextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    </div>
  );
}

function EditableNumberField({ label, value, onChange, suffix }: { label: string; value: number | null; onChange: (v: number | null) => void; suffix?: string }) {
  return (
    <div>
      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">{label}</label>
      <div className="relative">
        <input
          type="number"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
          className={inputClass}
          step="any"
        />
        {suffix && <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#616161] text-xs">{suffix}</span>}
      </div>
    </div>
  );
}

function EditableMoneyField({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="flex justify-between items-center gap-4">
      <span className="text-gray-500 dark:text-[#9E9E9E] text-xs shrink-0">{label}</span>
      <input
        type="number"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        className="w-32 rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.12] text-gray-900 dark:text-white text-xs font-mono px-2.5 py-1.5 focus:outline-none focus:border-[#E8A020]/50 text-right"
        step="any"
        placeholder="$0"
      />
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

function SectionHeader({ title, icon: Icon, editing, onEdit, onSave, onCancel, saving }: { title: string; icon?: React.ComponentType<{ className?: string }>; editing: boolean; onEdit: () => void; onSave: () => void; onCancel: () => void; saving?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
        {Icon && <Icon className="w-3.5 h-3.5" />} {title}
      </p>
      {editing ? (
        <div className="flex items-center gap-2">
          <button onClick={onCancel} className="text-xs text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">Cancel</button>
          <button onClick={onSave} disabled={saving} className="flex items-center gap-1 text-xs text-[#2E7D32] font-semibold hover:text-[#1B5E20] transition-colors disabled:opacity-50">
            <Save className="w-3 h-3" /> Save
          </button>
        </div>
      ) : (
        <button onClick={onEdit} className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#E8A020] transition-colors">
          <Pencil className="w-3 h-3" /> Edit
        </button>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OpportunityDetailClient({ opportunity: opp, initialDocuments }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"comms" | "details" | "contract" | "quote" | "docs">("comms");
  const [savedQuote, setSavedQuote] = useState<SavedQuote | null>(null);
  const [callOpen, setCallOpen] = useState(false);
  const [documents, setDocuments] = useState(initialDocuments);
  const [tasks, setTasks] = useState(opp.tasks);
  const [showNewTask, setShowNewTask] = useState(false);
  const [undoTaskId, setUndoTaskId] = useState<string | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [showCloseModal, setShowCloseModal] = useState(false);

  // Editable opportunity data
  const [oppData, setOppData] = useState({
    leadSource: opp.leadSource || "",
    bookedBy: opp.bookedBy || "",
    isReferral: opp.isReferral,
    appointmentAt: opp.appointmentAt || "",
    designLink: opp.designLink || "",
    utilityCompany: opp.utilityCompany || "",
    utilityBill: opp.utilityBill,
    annualKwh: opp.annualKwh,
    systemSizeKw: opp.systemSizeKw,
    notes: opp.notes || "",
    priority: opp.priority,
    solarPanelBrand: opp.solarPanelBrand || "",
    solarPanelModel: opp.solarPanelModel || "",
    inverterBrand: opp.inverterBrand || "",
    inverterModel: opp.inverterModel || "",
    panelQty: opp.panelQty,
    batteryBrand: opp.batteryBrand || "",
    batteryModel: opp.batteryModel || "",
    primaryBatteryQty: opp.primaryBatteryQty,
    expansionBatteryQty: opp.expansionBatteryQty,
    isBackup: opp.isBackup,
    backupType: opp.backupType || "",
    roofType: opp.roofType || "",
    stories: opp.stories,
    mainPanelAmps: opp.mainPanelAmps,
    grossPrice: opp.grossPrice,
    itcAmount: opp.itcAmount,
    netPrice: opp.netPrice,
    solarAmount: opp.solarAmount,
    batteryAmount: opp.batteryAmount,
    roofAmount: opp.roofAmount,
    contractAmount: opp.contractAmount,
    prepaidAmount: opp.prepaidAmount,
    totalRevenue: opp.totalRevenue,
    financingType: opp.financingType || "",
  });
  const [editingDetails, setEditingDetails] = useState(false);
  const [editingContract, setEditingContract] = useState(false);
  const [saving, setSaving] = useState(false);

  async function saveFields(fields: Record<string, unknown>) {
    setSaving(true);
    try {
      // Convert empty strings to null for optional fields
      const cleaned: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(fields)) {
        cleaned[k] = v === "" ? null : v;
      }
      await updateOpportunity(opp.id, cleaned);
    } finally {
      setSaving(false);
    }
  }

  async function saveDetails() {
    await saveFields({
      leadSource: oppData.leadSource,
      bookedBy: oppData.bookedBy,
      isReferral: oppData.isReferral,
      appointmentAt: oppData.appointmentAt ? new Date(oppData.appointmentAt).toISOString() : null,
      designLink: oppData.designLink,
      utilityCompany: oppData.utilityCompany,
      utilityBill: oppData.utilityBill,
      annualKwh: oppData.annualKwh,
      notes: oppData.notes,
      priority: oppData.priority,
    });
    setEditingDetails(false);
  }

  async function saveContract() {
    await saveFields({
      solarPanelBrand: oppData.solarPanelBrand,
      solarPanelModel: oppData.solarPanelModel,
      inverterBrand: oppData.inverterBrand,
      inverterModel: oppData.inverterModel,
      panelQty: oppData.panelQty,
      systemSizeKw: oppData.systemSizeKw,
      batteryBrand: oppData.batteryBrand,
      batteryModel: oppData.batteryModel,
      primaryBatteryQty: oppData.primaryBatteryQty,
      expansionBatteryQty: oppData.expansionBatteryQty,
      isBackup: oppData.isBackup,
      backupType: oppData.backupType,
      roofType: oppData.roofType,
      stories: oppData.stories,
      mainPanelAmps: oppData.mainPanelAmps,
      grossPrice: oppData.grossPrice,
      itcAmount: oppData.itcAmount,
      netPrice: oppData.netPrice,
      solarAmount: oppData.solarAmount,
      batteryAmount: oppData.batteryAmount,
      roofAmount: oppData.roofAmount,
      contractAmount: oppData.contractAmount,
      prepaidAmount: oppData.prepaidAmount,
      totalRevenue: oppData.totalRevenue,
      financingType: oppData.financingType,
    });
    setEditingContract(false);
  }

  const fetchDocs = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents?accountId=${opp.account.id}`);
      if (res.ok) setDocuments(await res.json());
    } catch {}
  }, [opp.account.id]);

  const days = daysOpen(opp.createdAt);
  const addr = accountAddress(opp.account);
  const contactName = accountFullName(opp.account);
  const contactPhone = opp.account.phone || "";
  const contactEmail = opp.account.email || "";
  const ownerNameStr = getOwnerName(opp.owner);
  const initials = `${opp.account.firstName[0] || ""}${opp.account.lastName[0] || ""}`.toUpperCase();

  function handleCallLogged(entry: CallLogEntry) {
    setCallOpen(false);
  }

  const tabLabels: Record<string, string> = {
    comms: "Communications",
    details: "Details",
    contract: "Contract",
    quote: "Quote",
    docs: "Documents",
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {callOpen && (
        <CallPage contactName={contactName} contactPhone={contactPhone} onClose={() => setCallOpen(false)} onCallLogged={handleCallLogged} />
      )}

      {/* Top Bar */}
      <div className="px-6 py-3 border-b border-gray-200 dark:border-white/[0.06] shrink-0 bg-white dark:bg-[#0D1117]">
        <div className="flex items-center gap-3 mb-3">
          <Link href="/crm/pipeline" className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-1.5 text-sm">
            <ArrowLeft className="w-4 h-4" /> Opportunities
          </Link>
          <span className="text-gray-300 dark:text-[#2A2A2A]">/</span>
          <span className="text-gray-500 dark:text-[#9E9E9E] text-sm">{contactName}</span>
        </div>
        <StageStepper current={opp.stage} onCloseClick={() => setShowCloseModal(true)} />
      </div>

      {/* Body: 3 columns */}
      <div className="flex-1 overflow-hidden flex">

        {/* LEFT — Contact + Metrics */}
        <div className="w-[260px] shrink-0 border-r border-gray-200 dark:border-white/[0.06] overflow-y-auto p-4 space-y-4">
          {/* Contact Card */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E8A020] to-[#D97706] flex items-center justify-center text-white font-bold text-sm">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 dark:text-white font-semibold text-sm">{contactName}</p>
                <p className="text-gray-400 dark:text-[#616161] text-[11px]">{opp.account.source || "Direct"}</p>
              </div>
              <Link href={`/crm/accounts/${opp.account.id}`} className="text-gray-400 hover:text-[#E8A020] transition-colors" title="Edit Account">
                <Pencil className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {addr && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="leading-tight">{addr}</span>
                </div>
              )}
              {contactPhone && (
                <button onClick={() => setCallOpen(true)} className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs hover:text-blue-400 transition-colors group w-full text-left">
                  <Phone className="w-3.5 h-3.5 shrink-0 group-hover:text-blue-400" />
                  <span className="group-hover:underline">{contactPhone}</span>
                </button>
              )}
              {contactEmail && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                  <Mail className="w-3.5 h-3.5 shrink-0" /> {contactEmail}
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                <User className="w-3.5 h-3.5 shrink-0" /> {ownerNameStr}
              </div>
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                <Clock className="w-3.5 h-3.5 shrink-0" /> Open {days} days
              </div>
            </div>
          </div>

          {/* Quote Summary (replaces Solar Metrics when quote exists) */}
          {savedQuote ? (
            <QuoteSummaryCard quote={savedQuote} onViewQuote={() => setActiveTab("quote")} />
          ) : (
            <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
              <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold mb-3">Solar Metrics</p>
              <div className="space-y-3">
                {[
                  { icon: Zap, label: "System Size", val: oppData.systemSizeKw ? `${oppData.systemSizeKw} kW` : "—", color: "text-[#FFB300]" },
                  { icon: Sun, label: "Annual Production", val: oppData.annualKwh ? `${oppData.annualKwh.toLocaleString()} kWh` : "—", color: "text-orange-400" },
                  { icon: DollarSign, label: "Net Price", val: oppData.netPrice ? `$${oppData.netPrice.toLocaleString()}` : "—", color: "text-[#2E7D32]" },
                ].map(({ icon: Icon, label, val, color }) => (
                  <div key={label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-3.5 h-3.5 ${color}`} />
                      <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">{label}</span>
                    </div>
                    <span className={`font-mono text-xs font-semibold ${color}`}>{val}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setActiveTab("quote")}
                className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#1B5E20] transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                Build Quote
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="space-y-2">
            <button className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-gray-50 dark:bg-white/[0.06] border border-gray-200 dark:border-white/[0.06] text-gray-500 dark:text-[#9E9E9E] text-xs hover:bg-gray-100 dark:hover:bg-white/[0.08] transition-colors w-full justify-center">
              <ExternalLink className="w-3.5 h-3.5" /> Send Contract
            </button>
          </div>
        </div>

        {/* CENTER — Tabs */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex border-b border-gray-200 dark:border-white/[0.06] px-4 shrink-0">
            {(["comms", "details", "contract", "quote", "docs"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  activeTab === tab
                    ? "border-[#E8A020] text-[#E8A020]"
                    : "border-transparent text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tabLabels[tab]}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {/* Communications */}
            {activeTab === "comms" && (
              <CommsTab
                contactName={contactName}
                contactPhone={contactPhone}
                contactEmail={contactEmail}
                ownerNameStr={ownerNameStr}
                onCallRequested={() => setCallOpen(true)}
              />
            )}

            {/* Details Tab */}
            {activeTab === "details" && (
              <div className="space-y-4 max-w-2xl">
                {/* Contact — read-only, edit links to account page */}
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">Contact Information</p>
                    <Link href={`/crm/accounts/${opp.account.id}`} className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#E8A020] transition-colors">
                      <Pencil className="w-3 h-3" /> Edit Account
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Name" value={contactName} />
                    <DetailField label="Phone" value={contactPhone} />
                    <DetailField label="Email" value={contactEmail} />
                    <DetailField label="Address" value={addr} />
                    <DetailField label="Source" value={opp.account.source} />
                  </div>
                </div>

                {/* Opportunity Details — editable */}
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <SectionHeader
                    title="Opportunity Details"
                    editing={editingDetails}
                    onEdit={() => setEditingDetails(true)}
                    onSave={saveDetails}
                    onCancel={() => setEditingDetails(false)}
                    saving={saving}
                  />
                  {editingDetails ? (
                    <div className="grid grid-cols-2 gap-4">
                      <EditableTextField label="Lead Source" value={oppData.leadSource} onChange={(v) => setOppData((d) => ({ ...d, leadSource: v }))} />
                      <EditableTextField label="Booked By" value={oppData.bookedBy} onChange={(v) => setOppData((d) => ({ ...d, bookedBy: v }))} />
                      <div>
                        <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Referral</label>
                        <button
                          onClick={() => setOppData((d) => ({ ...d, isReferral: !d.isReferral }))}
                          className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${oppData.isReferral ? "bg-[#2E7D32]/20 text-[#2E7D32] border border-[#2E7D32]/30" : "bg-gray-100 dark:bg-white/[0.06] text-gray-500 dark:text-[#616161] border border-gray-200 dark:border-white/[0.06]"}`}
                        >
                          {oppData.isReferral ? "Yes" : "No"}
                        </button>
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Appointment</label>
                        <input
                          type="datetime-local"
                          value={oppData.appointmentAt ? oppData.appointmentAt.slice(0, 16) : ""}
                          onChange={(e) => setOppData((d) => ({ ...d, appointmentAt: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                      <div className="col-span-2">
                        <EditableTextField label="Design Link" value={oppData.designLink} onChange={(v) => setOppData((d) => ({ ...d, designLink: v }))} />
                      </div>
                      <EditableTextField label="Utility Company" value={oppData.utilityCompany} onChange={(v) => setOppData((d) => ({ ...d, utilityCompany: v }))} />
                      <EditableNumberField label="Utility Bill" value={oppData.utilityBill} onChange={(v) => setOppData((d) => ({ ...d, utilityBill: v }))} suffix="/mo" />
                      <EditableNumberField label="Annual kWh" value={oppData.annualKwh} onChange={(v) => setOppData((d) => ({ ...d, annualKwh: v }))} suffix="kWh" />
                      <div>
                        <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Priority</label>
                        <select
                          value={oppData.priority}
                          onChange={(e) => setOppData((d) => ({ ...d, priority: e.target.value }))}
                          className={inputClass}
                        >
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="URGENT">Urgent</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Notes</label>
                        <textarea
                          value={oppData.notes}
                          onChange={(e) => setOppData((d) => ({ ...d, notes: e.target.value }))}
                          className={`${inputClass} resize-none h-24`}
                          placeholder="Add notes…"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <DetailField label="Lead Source" value={oppData.leadSource} />
                        <DetailField label="Booked By" value={oppData.bookedBy} />
                        <div>
                          <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Referral</label>
                          <p className="text-sm text-gray-900 dark:text-white">{oppData.isReferral ? "Yes" : "No"}</p>
                        </div>
                        <div>
                          <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Appointment</label>
                          <p className="text-sm text-gray-900 dark:text-white">
                            {oppData.appointmentAt ? new Date(oppData.appointmentAt).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "—"}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Design Link</label>
                          {oppData.designLink ? (
                            <a href={oppData.designLink} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:underline flex items-center gap-1">
                              {oppData.designLink} <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <p className="text-sm text-gray-900 dark:text-white">—</p>
                          )}
                        </div>
                        <DetailField label="Utility Company" value={oppData.utilityCompany} />
                        <div>
                          <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Utility Bill</label>
                          <p className="text-sm text-gray-900 dark:text-white">{oppData.utilityBill != null ? `$${oppData.utilityBill.toLocaleString()}/mo` : "—"}</p>
                        </div>
                        <div>
                          <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Annual kWh</label>
                          <p className="text-sm text-gray-900 dark:text-white">{oppData.annualKwh ? `${oppData.annualKwh.toLocaleString()} kWh` : "—"}</p>
                        </div>
                        <DetailField label="Priority" value={oppData.priority} />
                      </div>
                      {oppData.notes && (
                        <div className="rounded-xl bg-[#FFB300]/5 border border-[#FFB300]/15 p-3 mt-3">
                          <div className="flex items-center gap-2 mb-1.5">
                            <StickyNote className="w-3.5 h-3.5 text-[#FFB300]" />
                            <span className="text-xs font-semibold text-[#FFB300]">Notes</span>
                          </div>
                          <p className="text-gray-800 dark:text-[#E0E0E0] text-sm leading-relaxed whitespace-pre-wrap">{oppData.notes}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {opp.account.altContactName && (
                  <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
                    <p className="text-gray-400 dark:text-[#616161] text-xs uppercase tracking-wide font-semibold mb-2">Alternate Contact</p>
                    <div className="space-y-1.5">
                      <p className="text-gray-800 dark:text-[#E0E0E0] text-xs">{opp.account.altContactName}</p>
                      {opp.account.altPhone && <p className="text-gray-500 dark:text-[#9E9E9E] text-xs">{opp.account.altPhone}</p>}
                      {opp.account.altEmail && <p className="text-gray-500 dark:text-[#9E9E9E] text-xs">{opp.account.altEmail}</p>}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Contract Tab */}
            {activeTab === "contract" && (
              <div className="space-y-4 max-w-2xl">
                {/* Solar Equipment */}
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <SectionHeader
                    title="Solar Equipment"
                    icon={Sun}
                    editing={editingContract}
                    onEdit={() => setEditingContract(true)}
                    onSave={saveContract}
                    onCancel={() => setEditingContract(false)}
                    saving={saving}
                  />
                  {editingContract ? (
                    <div className="grid grid-cols-2 gap-4">
                      <EditableTextField label="Solar Panel Brand" value={oppData.solarPanelBrand} onChange={(v) => setOppData((d) => ({ ...d, solarPanelBrand: v }))} />
                      <EditableTextField label="Solar Panel Model" value={oppData.solarPanelModel} onChange={(v) => setOppData((d) => ({ ...d, solarPanelModel: v }))} />
                      <EditableTextField label="Inverter Brand" value={oppData.inverterBrand} onChange={(v) => setOppData((d) => ({ ...d, inverterBrand: v }))} />
                      <EditableTextField label="Inverter Model" value={oppData.inverterModel} onChange={(v) => setOppData((d) => ({ ...d, inverterModel: v }))} />
                      <EditableNumberField label="Panel Quantity" value={oppData.panelQty} onChange={(v) => setOppData((d) => ({ ...d, panelQty: v }))} />
                      <EditableNumberField label="System Size" value={oppData.systemSizeKw} onChange={(v) => setOppData((d) => ({ ...d, systemSizeKw: v }))} suffix="kW" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <DetailField label="Solar Panel Brand" value={oppData.solarPanelBrand} />
                      <DetailField label="Solar Panel Model" value={oppData.solarPanelModel} />
                      <DetailField label="Inverter Brand" value={oppData.inverterBrand} />
                      <DetailField label="Inverter Model" value={oppData.inverterModel} />
                      <DetailField label="Panel Quantity" value={oppData.panelQty?.toString()} />
                      <DetailField label="System Size" value={oppData.systemSizeKw ? `${oppData.systemSizeKw} kW` : null} />
                    </div>
                  )}
                </div>

                {/* Battery & Backup */}
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
                    <BatteryCharging className="w-3.5 h-3.5" /> Battery & Backup
                  </p>
                  {editingContract ? (
                    <div className="grid grid-cols-2 gap-4">
                      <EditableTextField label="Battery Brand" value={oppData.batteryBrand} onChange={(v) => setOppData((d) => ({ ...d, batteryBrand: v }))} />
                      <EditableTextField label="Battery Model" value={oppData.batteryModel} onChange={(v) => setOppData((d) => ({ ...d, batteryModel: v }))} />
                      <EditableNumberField label="Primary Battery Qty" value={oppData.primaryBatteryQty} onChange={(v) => setOppData((d) => ({ ...d, primaryBatteryQty: v }))} />
                      <EditableNumberField label="Expansion Battery Qty" value={oppData.expansionBatteryQty} onChange={(v) => setOppData((d) => ({ ...d, expansionBatteryQty: v }))} />
                      <div>
                        <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Backup</label>
                        <button
                          onClick={() => setOppData((d) => ({ ...d, isBackup: !d.isBackup }))}
                          className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${oppData.isBackup ? "bg-[#2E7D32]/20 text-[#2E7D32] border border-[#2E7D32]/30" : "bg-gray-100 dark:bg-white/[0.06] text-gray-500 dark:text-[#616161] border border-gray-200 dark:border-white/[0.06]"}`}
                        >
                          {oppData.isBackup ? "Yes" : "No"}
                        </button>
                      </div>
                      <EditableTextField label="Backup Type" value={oppData.backupType} onChange={(v) => setOppData((d) => ({ ...d, backupType: v }))} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <DetailField label="Battery Brand" value={oppData.batteryBrand} />
                      <DetailField label="Battery Model" value={oppData.batteryModel} />
                      <DetailField label="Primary Battery Qty" value={oppData.primaryBatteryQty?.toString()} />
                      <DetailField label="Expansion Battery Qty" value={oppData.expansionBatteryQty?.toString()} />
                      <DetailField label="Backup" value={oppData.isBackup ? "Yes" : "No"} />
                      <DetailField label="Backup Type" value={oppData.backupType} />
                    </div>
                  )}
                </div>

                {/* Property */}
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
                    <Home className="w-3.5 h-3.5" /> Property
                  </p>
                  {editingContract ? (
                    <div className="grid grid-cols-3 gap-4">
                      <EditableTextField label="Roof Type" value={oppData.roofType} onChange={(v) => setOppData((d) => ({ ...d, roofType: v }))} />
                      <div>
                        <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Stories</label>
                        <select value={oppData.stories ?? ""} onChange={(e) => setOppData((d) => ({ ...d, stories: e.target.value ? Number(e.target.value) : null }))} className={inputClass}>
                          <option value="">—</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                        </select>
                      </div>
                      <EditableNumberField label="Main Panel Amps" value={oppData.mainPanelAmps} onChange={(v) => setOppData((d) => ({ ...d, mainPanelAmps: v }))} suffix="A" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-4">
                      <DetailField label="Roof Type" value={oppData.roofType} />
                      <DetailField label="Stories" value={oppData.stories?.toString()} />
                      <DetailField label="Main Panel Amps" value={oppData.mainPanelAmps ? `${oppData.mainPanelAmps}A` : null} />
                    </div>
                  )}
                </div>

                {/* Pricing */}
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-3">
                  <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5" /> Pricing
                  </p>
                  {editingContract ? (
                    <div className="space-y-2">
                      <EditableMoneyField label="Solar Amount" value={oppData.solarAmount} onChange={(v) => setOppData((d) => ({ ...d, solarAmount: v }))} />
                      <EditableMoneyField label="Battery Amount" value={oppData.batteryAmount} onChange={(v) => setOppData((d) => ({ ...d, batteryAmount: v }))} />
                      <EditableMoneyField label="Roof Amount" value={oppData.roofAmount} onChange={(v) => setOppData((d) => ({ ...d, roofAmount: v }))} />
                      <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2">
                        <EditableMoneyField label="Contract Amount" value={oppData.contractAmount} onChange={(v) => setOppData((d) => ({ ...d, contractAmount: v }))} />
                      </div>
                      <EditableMoneyField label="Prepaid Amount" value={oppData.prepaidAmount} onChange={(v) => setOppData((d) => ({ ...d, prepaidAmount: v }))} />
                      <EditableMoneyField label="Gross Price" value={oppData.grossPrice} onChange={(v) => setOppData((d) => ({ ...d, grossPrice: v }))} />
                      <EditableMoneyField label="ITC Amount" value={oppData.itcAmount} onChange={(v) => setOppData((d) => ({ ...d, itcAmount: v }))} />
                      <EditableMoneyField label="Net Price" value={oppData.netPrice} onChange={(v) => setOppData((d) => ({ ...d, netPrice: v }))} />
                      <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2">
                        <EditableMoneyField label="Total Revenue" value={oppData.totalRevenue} onChange={(v) => setOppData((d) => ({ ...d, totalRevenue: v }))} />
                      </div>
                      <div className="flex justify-between items-center gap-4 pt-1">
                        <span className="text-gray-500 dark:text-[#9E9E9E] text-xs shrink-0">Financing Type</span>
                        <select value={oppData.financingType} onChange={(e) => setOppData((d) => ({ ...d, financingType: e.target.value }))} className="w-32 rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.12] text-gray-900 dark:text-white text-xs px-2.5 py-1.5 focus:outline-none focus:border-[#E8A020]/50">
                          <option value="">—</option>
                          <option value="CASH">Cash</option>
                          <option value="LOAN">Loan</option>
                          <option value="LEASE">Lease</option>
                          <option value="PPA">PPA</option>
                          <option value="PACE">PACE</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <MoneyField label="Solar Amount" value={oppData.solarAmount} />
                      <MoneyField label="Battery Amount" value={oppData.batteryAmount} />
                      <MoneyField label="Roof Amount" value={oppData.roofAmount} />
                      <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2">
                        <MoneyField label="Contract Amount" value={oppData.contractAmount} />
                      </div>
                      <MoneyField label="Prepaid Amount" value={oppData.prepaidAmount} />
                      <MoneyField label="Gross Price" value={oppData.grossPrice} />
                      {oppData.itcAmount != null && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">ITC Amount</span>
                          <span className="font-mono text-xs text-[#2E7D32]">−${oppData.itcAmount.toLocaleString()}</span>
                        </div>
                      )}
                      <MoneyField label="Net Price" value={oppData.netPrice} />
                      <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2">
                        <MoneyField label="Total Revenue" value={oppData.totalRevenue} bold />
                      </div>
                      {oppData.financingType && (
                        <div className="flex justify-between items-center pt-1">
                          <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">Financing Type</span>
                          <span className="text-xs font-semibold text-gray-900 dark:text-white">{oppData.financingType}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quote Tab */}
            {activeTab === "quote" && (
              <QuoteTab
                customerName={contactName}
                recordType="opportunity"
                recordId={opp.id}
                existingQuote={savedQuote}
                onQuoteSaved={(quote) => setSavedQuote(quote)}
              />
            )}

            {/* Documents Tab */}
            {activeTab === "docs" && (
              <div className="space-y-4">
                <DocumentUploader accountId={opp.account.id} onUploaded={fetchDocs} />
                <DocumentList documents={documents} onRefresh={fetchDocs} />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Tasks + Notes */}
        <div className="w-[260px] shrink-0 border-l border-gray-200 dark:border-white/[0.06] overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-900 dark:text-white text-sm font-semibold">Tasks</p>
            <button onClick={() => setShowNewTask(true)} className="text-[#2E7D32] hover:text-gray-900 dark:hover:text-white transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showNewTask && (
            <div className="mb-3">
              <NewTaskForm
                defaultRelated={{ type: "opportunity", id: opp.id, label: `Opp: ${contactName}` }}
                onCreated={(task) => { setTasks((prev) => [...prev, task]); setShowNewTask(false); }}
                onCancel={() => setShowNewTask(false)}
              />
            </div>
          )}

          <div className="space-y-2">
            {tasks.map((task) => {
              const isDone = task.status === "DONE" || task.status === "CANCELLED";
              const isInProgress = task.status === "IN_PROGRESS";
              const isUrgent = task.priority === "URGENT" || task.priority === "HIGH";
              const canCycle = task.status === "OPEN" || task.status === "IN_PROGRESS";
              return (
                <div key={task.id} className={`flex items-start gap-2.5 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors ${isDone ? "opacity-50" : ""}`}>
                  <button
                    disabled={!canCycle}
                    onClick={async () => {
                      if (!canCycle) return;
                      const result = await cycleTaskStatus(task.id);
                      setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: result.status, completedAt: result.completedAt } : t));
                      if (result.status === "DONE") {
                        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
                        setUndoTaskId(task.id);
                        undoTimerRef.current = setTimeout(() => setUndoTaskId(null), 1500);
                      }
                    }}
                    className="shrink-0 mt-0.5 disabled:cursor-default"
                    title={task.status === "OPEN" ? "Mark in progress" : task.status === "IN_PROGRESS" ? "Mark done" : ""}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                    ) : isInProgress ? (
                      <Clock className="w-4 h-4 text-[#E8A020] hover:text-[#2E7D32] transition-colors cursor-pointer" />
                    ) : (
                      <Circle className="w-4 h-4 text-gray-500 dark:text-[#424242] hover:text-[#E8A020] transition-colors cursor-pointer" />
                    )}
                  </button>
                  {isDone && undoTaskId === task.id && (
                    <button
                      onClick={async () => {
                        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
                        setUndoTaskId(null);
                        const result = await undoTaskCompletion(task.id);
                        setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: result.status, completedAt: result.completedAt } : t));
                      }}
                      className="shrink-0 mt-0.5 p-0.5 rounded text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                      title="Undo"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-tight ${isDone ? "line-through text-gray-400 dark:text-[#616161]" : "text-gray-800 dark:text-[#E0E0E0]"}`}>
                      {task.title}
                    </p>
                    {task.dueAt && (
                      <p className={`text-[11px] mt-1 ${isUrgent && !isDone ? "text-[#FFB300]" : "text-gray-400 dark:text-[#616161]"}`}>
                        {new Date(task.dueAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            {tasks.length === 0 && !showNewTask && (
              <p className="text-xs text-gray-500 dark:text-[#424242] text-center py-4">No tasks</p>
            )}
          </div>

          {/* Pricing Summary */}
          <div className="mt-6 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold mb-3">Pricing</p>
            <div className="space-y-2">
              <MoneyField label="Gross price" value={oppData.grossPrice} />
              {oppData.itcAmount != null && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">ITC</span>
                  <span className="font-mono text-xs text-[#2E7D32]">−${oppData.itcAmount.toLocaleString()}</span>
                </div>
              )}
              {oppData.netPrice != null && (
                <div className="border-t border-gray-200 dark:border-white/[0.06] pt-2">
                  <MoneyField label="Net Price" value={oppData.netPrice} bold />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showCloseModal && (
        <CloseModal
          type="opportunity"
          account={opp.account}
          onClose={() => setShowCloseModal(false)}
          onSubmit={async (outcome: CloseOutcome, lostReason?: LostReason, notes?: string) => {
            if (outcome === "won") {
              const { projectId } = await closeOpportunityWon(opp.id);
              setShowCloseModal(false);
              router.push(`/crm/projects/${projectId}`);
            } else {
              await closeOpportunityLost(opp.id, lostReason!, notes);
              setShowCloseModal(false);
              router.push("/crm/pipeline");
            }
          }}
        />
      )}
    </div>
  );
}
