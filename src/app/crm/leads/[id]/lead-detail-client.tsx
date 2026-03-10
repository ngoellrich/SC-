"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import CallPage, { type CallLogEntry } from "@/components/crm/CallPage";
import DocumentUploader from "@/components/crm/DocumentUploader";
import DocumentList, { type SerializedDocument } from "@/components/crm/DocumentList";
import { cycleTaskStatus, undoTaskCompletion } from "@/lib/task-actions";
import { closeLeadWon, closeLeadLost } from "@/lib/crm-actions";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Zap,
  Sun,
  DollarSign,
  TrendingUp,
  MessageSquare,
  FileText,
  StickyNote,
  CheckCircle2,
  Circle,
  Plus,
  ChevronRight,
  ExternalLink,
  Clock,
  User,
  Home,
  Building2,
  Send,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Undo2,
  Pencil,
} from "lucide-react";

import {
  LEAD_STAGES,
  type CloseOutcome,
  type LostReason,
  type SerializedAccount,
} from "@/lib/crm-data";
import CloseModal from "@/components/crm/CloseModal";
import NewTaskForm from "@/components/crm/NewTaskForm";
import QuoteSummaryCard from "@/components/crm/QuoteSummaryCard";
import QuoteTab from "@/components/crm/QuoteTab";
import type { SavedQuote } from "@/lib/hub/types";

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

interface SerializedTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueAt: string | null;
  completedAt: string | null;
  assignee: { firstName: string | null; lastName: string | null } | null;
}

interface SerializedLead {
  id: string;
  stage: string;
  priority: string;
  systemSizeKw: number | null;
  annualKwh: number | null;
  estimatedValue: number | null;
  notes: string | null;
  daysOpen: number;
  createdAt: string;
  updatedAt: string;
  account: SerializedAccount;
  owner: { firstName: string | null; lastName: string | null } | null;
  tasks: SerializedTask[];
}

interface LeadDetailClientProps {
  lead: SerializedLead;
  initialDocuments: SerializedDocument[];
}

// ─── Stage Stepper ────────────────────────────────────────────────────────────

function StageStepper({ current, onCloseClick }: { current: string; onCloseClick?: () => void }) {
  const stages = LEAD_STAGES;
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

// ─── Comm Timeline Entry ──────────────────────────────────────────────────────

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
              entry.outcome === "missed"
                ? "bg-[#D32F2F]/10 text-[#D32F2F]"
                : "bg-blue-400/10 text-blue-400"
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
        <button onClick={onCancel} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Message to ${contactName}…`}
        className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-[#2E7D32]/50 resize-none h-24"
      />
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-gray-500 dark:text-[#424242]">{text.length} / 160 chars</span>
        <button
          onClick={() => { if (text.trim()) { onSend(text.trim()); setText(""); } }}
          disabled={!text.trim()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#1B5E20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Send SMS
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
        <button onClick={onCancel} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <input
        autoFocus
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject"
        className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] px-3 py-2 focus:outline-none focus:border-purple-400/40"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={`Hi ${contactName.split(" ")[0]},\n\n`}
        className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-purple-400/40 resize-none h-32"
      />
      <div className="flex items-center justify-end">
        <button
          onClick={() => { if (subject.trim() && body.trim()) { onSend(subject.trim(), body.trim()); } }}
          disabled={!subject.trim() || !body.trim()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Send Email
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
        <button onClick={onCancel} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex gap-2">
        {(["answered", "missed", "voicemail"] as const).map((o) => (
          <button
            key={o}
            onClick={() => setOutcome(o)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
              outcome === o
                ? o === "answered" ? "bg-blue-400/20 text-blue-400 border border-blue-400/40"
                  : o === "missed" ? "bg-[#D32F2F]/20 text-[#D32F2F] border border-[#D32F2F]/40"
                  : "bg-[#FFB300]/20 text-[#FFB300] border border-[#FFB300]/40"
                : "bg-white/[0.04] text-gray-400 dark:text-[#616161] border border-gray-200 dark:border-white/[0.06] hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {outcome === "answered" && (
        <input
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="Duration (e.g. 12 min)"
          className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] px-3 py-2 focus:outline-none focus:border-blue-400/40"
        />
      )}
      <textarea
        autoFocus
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Call notes — what was discussed, next steps…"
        className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-blue-400/40 resize-none h-24"
      />
      <div className="flex items-center justify-end">
        <button
          onClick={() => { if (notes.trim()) { onLog(outcome, duration || "0 min", notes.trim()); } }}
          disabled={!notes.trim()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Save Call Log
        </button>
      </div>
    </div>
  );
}

// ─── Communications Tab ───────────────────────────────────────────────────────

function CommsTab({
  contactName,
  contactPhone,
  contactEmail,
  ownerName,
  onCallRequested,
}: {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  ownerName: string;
  onCallRequested: () => void;
}) {
  const [comms, setComms] = useState<CommEntry[]>([]);
  const [composer, setComposer] = useState<"none" | "sms" | "email" | "note">("none");
  const [noteText, setNoteText] = useState("");

  function now() {
    return new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function addEntry(entry: Omit<CommEntry, "id">) {
    setComms((prev) => [{ ...entry, id: String(Date.now()) }, ...prev]);
    setComposer("none");
  }

  function handleSendSMS(text: string) {
    addEntry({ type: "sms", direction: "outbound", time: now(), author: ownerName, text });
  }

  function handleSendEmail(subject: string, body: string) {
    addEntry({ type: "email", direction: "outbound", time: now(), author: ownerName, subject, text: body });
  }

  function handleSaveNote() {
    if (!noteText.trim()) return;
    addEntry({ type: "note", direction: "log", time: now(), author: ownerName, text: noteText.trim() });
    setNoteText("");
  }

  return (
    <div className="space-y-4">
      {/* Action buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onCallRequested}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all bg-blue-400/10 text-blue-400 hover:bg-blue-400/20 border border-blue-400/20"
        >
          <Phone className="w-3.5 h-3.5" />
          Call
        </button>
        <button
          onClick={() => setComposer(composer === "sms" ? "none" : "sms")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
            composer === "sms"
              ? "bg-[#2E7D32] text-white"
              : "bg-[#2E7D32]/10 text-[#2E7D32] hover:bg-[#2E7D32]/20 border border-[#2E7D32]/20"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Text
        </button>
        <button
          onClick={() => setComposer(composer === "email" ? "none" : "email")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
            composer === "email"
              ? "bg-purple-600 text-white"
              : "bg-purple-400/10 text-purple-400 hover:bg-purple-400/20 border border-purple-400/20"
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          Email
        </button>
        <button
          onClick={() => setComposer(composer === "note" ? "none" : "note")}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
            composer === "note"
              ? "bg-[#FFB300] text-black"
              : "bg-[#FFB300]/10 text-[#FFB300] hover:bg-[#FFB300]/20 border border-[#FFB300]/20"
          }`}
        >
          <StickyNote className="w-3.5 h-3.5" />
          Note
        </button>
      </div>

      {/* Compose area */}
      {composer === "sms" && (
        <SMSComposer contactName={contactName} contactPhone={contactPhone} onSend={handleSendSMS} onCancel={() => setComposer("none")} />
      )}
      {composer === "email" && (
        <EmailComposer contactName={contactName} contactEmail={contactEmail} onSend={handleSendEmail} onCancel={() => setComposer("none")} />
      )}
      {composer === "note" && (
        <div className="rounded-xl bg-[#FFB300]/5 border border-[#FFB300]/20 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#FFB300]">
              <StickyNote className="w-4 h-4" />
              <span className="text-sm font-semibold">Add Note</span>
            </div>
            <button onClick={() => setComposer("none")} className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            autoFocus
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Log next steps, internal notes, or context…"
            className="w-full rounded-lg bg-white/[0.04] border border-gray-300 dark:border-white/[0.08] text-gray-900 dark:text-white text-sm placeholder-gray-500 dark:placeholder-[#424242] p-3 focus:outline-none focus:border-[#FFB300]/40 resize-none h-24"
          />
          <div className="flex justify-end">
            <button
              onClick={handleSaveNote}
              disabled={!noteText.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFB300] text-black text-xs font-bold hover:bg-[#FF8F00] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Save Note
            </button>
          </div>
        </div>
      )}

      {/* Filter legend */}
      <div className="flex items-center gap-3 text-[11px] text-gray-500 dark:text-[#424242]">
        <span className="flex items-center gap-1"><ArrowDownLeft className="w-3 h-3 text-blue-400" /> Customer</span>
        <span className="flex items-center gap-1"><ArrowUpRight className="w-3 h-3 text-[#2E7D32]" /> You</span>
        <span className="flex items-center gap-1"><StickyNote className="w-3 h-3 text-[#FFB300]" /> Note</span>
      </div>

      {/* Timeline */}
      {comms.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="w-8 h-8 text-[#424242] mx-auto mb-2" />
          <p className="text-sm text-[#616161]">No communications yet</p>
          <p className="text-xs text-[#424242] mt-1">Start by sending a text, email, or adding a note</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comms.map((c) => (
            <CommEntryCard key={c.id} entry={c} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Documents Tab ───────────────────────────────────────────────────────────

function DocumentsTab({ accountId, initialDocuments }: { accountId: string; initialDocuments: SerializedDocument[] }) {
  const [documents, setDocuments] = useState<SerializedDocument[]>(initialDocuments);
  const [loading, setLoading] = useState(false);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents?accountId=${accountId}`);
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch {
      // silent fail — will show empty state
    }
    setLoading(false);
  }, [accountId]);

  return (
    <div className="space-y-4">
      <DocumentUploader accountId={accountId} onUploaded={fetchDocs} />

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-5 h-5 border-2 border-[#2E7D32] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DocumentList documents={documents} onRefresh={fetchDocs} />
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LeadDetailClient({ lead, initialDocuments }: LeadDetailClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"comms" | "details" | "quote" | "docs">("comms");
  const [savedQuote, setSavedQuote] = useState<SavedQuote | null>(null);
  const [callOpen, setCallOpen] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);
  const [tasks, setTasks] = useState(lead.tasks);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [undoTaskId, setUndoTaskId] = useState<string | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const contactName = `${lead.account.firstName} ${lead.account.lastName}`;
  const contactPhone = lead.account.phone || "";
  const contactEmail = lead.account.email || "";
  const ownerName = lead.owner
    ? `${lead.owner.firstName || ""} ${lead.owner.lastName || ""}`.trim()
    : "You";
  const address = [lead.account.addressLine1, lead.account.city, lead.account.state, lead.account.zip]
    .filter(Boolean)
    .join(", ");
  const initials = `${lead.account.firstName[0] || ""}${lead.account.lastName[0] || ""}`.toUpperCase();

  function handleCallLogged(entry: CallLogEntry) {
    setCallOpen(false);
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Call page overlay */}
      {callOpen && (
        <CallPage
          contactName={contactName}
          contactPhone={contactPhone}
          onClose={() => setCallOpen(false)}
          onCallLogged={handleCallLogged}
        />
      )}

      {/* Top Bar */}
      <div className="px-6 py-3 border-b border-gray-200 dark:border-white/[0.06] shrink-0 bg-white dark:bg-[#0D1117]">
        <div className="flex items-center gap-3 mb-3">
          <Link href="/crm/leads" className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-1.5 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Leads
          </Link>
          <span className="text-gray-300 dark:text-[#2A2A2A]">/</span>
          <span className="text-gray-500 dark:text-[#9E9E9E] text-sm">{contactName}</span>
        </div>
        <StageStepper current={lead.stage} onCloseClick={() => setShowCloseModal(true)} />
      </div>

      {/* Body: 3 columns */}
      <div className="flex-1 overflow-hidden flex">

        {/* LEFT — Contact + Metrics */}
        <div className="w-[260px] shrink-0 border-r border-gray-200 dark:border-white/[0.06] overflow-y-auto p-4 space-y-4">

          {/* Contact Card */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center text-white font-bold text-sm">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 dark:text-white font-semibold text-sm">{contactName}</p>
                <p className="text-gray-400 dark:text-[#616161] text-[11px]">{lead.account.source || "Direct"}</p>
              </div>
              <Link href={`/crm/accounts/${lead.account.id}`} className="text-gray-400 hover:text-[#2E7D32] transition-colors" title="Edit Account">
                <Pencil className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-2">
              {address && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="leading-tight">{address}</span>
                </div>
              )}
              {contactPhone && (
                <button
                  onClick={() => setCallOpen(true)}
                  className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs hover:text-blue-400 transition-colors group w-full text-left"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0 group-hover:text-blue-400" />
                  <span className="group-hover:underline">{contactPhone}</span>
                </button>
              )}
              {contactEmail && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  {contactEmail}
                </div>
              )}
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                <User className="w-3.5 h-3.5 shrink-0" />
                {ownerName}
              </div>
              <div className="flex items-center gap-2 text-gray-500 dark:text-[#9E9E9E] text-xs">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                Open {lead.daysOpen} days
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
                  { icon: Zap,        label: "System Size",       val: lead.systemSizeKw ? `${lead.systemSizeKw} kW` : "—", color: "text-[#FFB300]" },
                  { icon: Sun,        label: "Annual Production",  val: lead.annualKwh ? `${lead.annualKwh.toLocaleString()} kWh` : "—", color: "text-orange-400" },
                  { icon: DollarSign, label: "Est. Value",          val: lead.estimatedValue ? `$${lead.estimatedValue.toLocaleString()}` : "—", color: "text-[#2E7D32]" },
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
              <ExternalLink className="w-3.5 h-3.5" />
              Send Contract
            </button>
          </div>
        </div>

        {/* CENTER — Tabs */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex border-b border-gray-200 dark:border-white/[0.06] px-4 shrink-0">
            {(["comms", "details", "quote", "docs"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                  activeTab === tab
                    ? "border-[#2E7D32] text-[#2E7D32]"
                    : "border-transparent text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab === "comms" ? "Communications" : tab === "details" ? "Details" : tab === "quote" ? "Quote" : "Documents"}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === "comms" && (
              <CommsTab
                contactName={contactName}
                contactPhone={contactPhone}
                contactEmail={contactEmail}
                ownerName={ownerName}
                onCallRequested={() => setCallOpen(true)}
              />
            )}

            {activeTab === "details" && (
              <div className="space-y-4 max-w-lg">
                <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">Contact Information</p>
                    <Link href={`/crm/accounts/${lead.account.id}`} className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#2E7D32] transition-colors">
                      <Pencil className="w-3 h-3" /> Edit Account
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Name</label>
                      <p className="text-sm text-gray-900 dark:text-white">{contactName}</p>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Phone</label>
                      <p className="text-sm text-gray-900 dark:text-white">{contactPhone || "—"}</p>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Email</label>
                      <p className="text-sm text-gray-900 dark:text-white">{contactEmail || "—"}</p>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Address</label>
                      <p className="text-sm text-gray-900 dark:text-white">{address || "—"}</p>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Source</label>
                      <p className="text-sm text-gray-900 dark:text-white">{lead.account.source || "—"}</p>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Priority</label>
                      <p className="text-sm text-gray-900 dark:text-white">{lead.priority}</p>
                    </div>
                  </div>
                </div>

                {lead.notes && (
                  <div className="rounded-xl bg-[#FFB300]/5 border border-[#FFB300]/15 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <StickyNote className="w-4 h-4 text-[#FFB300]" />
                      <span className="text-sm font-semibold text-[#FFB300]">Notes</span>
                    </div>
                    <p className="text-gray-800 dark:text-[#E0E0E0] text-sm leading-relaxed whitespace-pre-wrap">{lead.notes}</p>
                  </div>
                )}

                {lead.account.altContactName && (
                  <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
                    <p className="text-gray-400 dark:text-[#616161] text-xs uppercase tracking-wide font-semibold mb-2">Alternate Contact</p>
                    <div className="space-y-1.5">
                      <p className="text-gray-800 dark:text-[#E0E0E0] text-xs">{lead.account.altContactName}</p>
                      {lead.account.altPhone && <p className="text-gray-500 dark:text-[#9E9E9E] text-xs">{lead.account.altPhone}</p>}
                      {lead.account.altEmail && <p className="text-gray-500 dark:text-[#9E9E9E] text-xs">{lead.account.altEmail}</p>}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "quote" && (
              <QuoteTab
                customerName={contactName}
                recordType="lead"
                recordId={lead.id}
                existingQuote={savedQuote}
                onQuoteSaved={(quote) => setSavedQuote(quote)}
              />
            )}

            {activeTab === "docs" && (
              <DocumentsTab accountId={lead.account.id} initialDocuments={initialDocuments} />
            )}
          </div>
        </div>

        {/* RIGHT — Tasks */}
        <div className="w-[240px] shrink-0 border-l border-gray-200 dark:border-white/[0.06] overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-900 dark:text-white text-sm font-semibold">Tasks</p>
            <button
              onClick={() => setShowNewTask(true)}
              className="text-[#2E7D32] hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showNewTask && (
            <div className="mb-3">
              <NewTaskForm
                defaultRelated={{ type: "lead", id: lead.id, label: `Lead: ${contactName}` }}
                onCreated={(task) => {
                  setTasks((prev) => [...prev, { id: task.id || String(Date.now()), title: task.title, status: "OPEN", priority: task.priority || "MEDIUM", dueAt: task.dueAt || null, completedAt: null, assignee: null }]);
                  setShowNewTask(false);
                }}
                onCancel={() => setShowNewTask(false)}
              />
            </div>
          )}

          <div className="space-y-2">
            {tasks.length === 0 ? (
              <p className="text-xs text-[#616161] text-center py-4">No tasks yet</p>
            ) : (
              tasks.map((task) => {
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
                      className="shrink-0 mt-0.5"
                      title={task.status === "OPEN" ? "Mark in progress" : task.status === "IN_PROGRESS" ? "Mark done" : ""}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                      ) : isInProgress ? (
                        <Clock className="w-4 h-4 text-[#E8A020] hover:text-[#2E7D32] transition-colors cursor-pointer" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-500 dark:text-[#424242] hover:text-[#2E7D32] transition-colors cursor-pointer" />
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
              })
            )}
          </div>

          {/* Estimated Value */}
          {lead.estimatedValue && (
            <div className="mt-6 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-4">
              <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold mb-3">Estimated Value</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-[#9E9E9E] text-xs">Deal value</span>
                  <span className="font-mono text-sm text-[#2E7D32] font-bold">${lead.estimatedValue.toLocaleString()}</span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("quote")}
                className="mt-3 flex items-center gap-1.5 text-[#2E7D32] text-xs hover:underline"
              >
                Edit in Quote Builder <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {showCloseModal && (
        <CloseModal
          type="lead"
          account={lead.account}
          onClose={() => setShowCloseModal(false)}
          onSubmit={async (outcome: CloseOutcome, lostReason?: LostReason, notes?: string) => {
            setShowCloseModal(false);
            if (outcome === "won") {
              const result = await closeLeadWon(lead.id);
              router.push(`/crm/pipeline/${result.opportunityId}`);
            } else {
              await closeLeadLost(lead.id, lostReason || "OTHER", notes);
              router.push("/crm/leads");
            }
          }}
        />
      )}
    </div>
  );
}
