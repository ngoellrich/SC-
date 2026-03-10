"use client";

import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Clock,
  MapPin,
  User,
  Calendar,
  Zap,
  Wrench,
  ExternalLink,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type AppointmentType = "site_survey" | "installation";
type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled";

interface Appointment {
  id: string;
  type: AppointmentType;
  leadId: string;
  leadName: string;
  address: string;
  assignee: string;
  date: string; // YYYY-MM-DD
  startHour: number; // 0–23
  durationHours: number;
  status: AppointmentStatus;
  notes?: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const TODAY = new Date();
const Y = TODAY.getFullYear();
const M = TODAY.getMonth();

function d(day: number) {
  return `${Y}-${String(M + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

const MOCK_APPOINTMENTS: Appointment[] = [
  { id: "a1", type: "site_survey",   leadId: "opp-001", leadName: "Sarah & Mike Chen",   address: "4821 Sun Ridge Dr, San Jose, CA",     assignee: "Jake Dawson",   date: d(TODAY.getDate()),     startHour: 9,  durationHours: 1.5, status: "confirmed", notes: "Check south-facing roof, 200A panel" },
  { id: "a2", type: "installation",  leadId: "opp-006", leadName: "Williams Solar",       address: "5509 Rosedale Hwy, Bakersfield, CA",  assignee: "Maria Santos",  date: d(TODAY.getDate()),     startHour: 7,  durationHours: 8,   status: "scheduled" },
  { id: "a3", type: "site_survey",   leadId: "opp-003", leadName: "Patel Residence",      address: "902 Elmwood Ave, Sacramento, CA",     assignee: "Jake Dawson",   date: d(TODAY.getDate() + 1), startHour: 13, durationHours: 1,   status: "scheduled" },
  { id: "a4", type: "installation",  leadId: "opp-002", leadName: "Rodriguez Family",     address: "1130 Harvest Ln, Fresno, CA",         assignee: "Crew B",        date: d(TODAY.getDate() + 2), startHour: 7,  durationHours: 8,   status: "scheduled" },
  { id: "a5", type: "site_survey",   leadId: "opp-005", leadName: "Nguyen Residence",     address: "215 Oakdale Rd, Modesto, CA",         assignee: "Maria Santos",  date: d(TODAY.getDate() + 3), startHour: 10, durationHours: 1,   status: "confirmed" },
  { id: "a6", type: "site_survey",   leadId: "opp-004", leadName: "Thompson Commercial",  address: "300 Commerce Blvd, Stockton, CA",     assignee: "Jake Dawson",   date: d(TODAY.getDate() - 1), startHour: 14, durationHours: 2,   status: "completed" },
];

const ASSIGNEES = ["Jake Dawson", "Maria Santos", "Crew A", "Crew B", "Crew C"];
const LEADS = [
  { id: "opp-001", name: "Sarah & Mike Chen",   address: "4821 Sun Ridge Dr, San Jose, CA" },
  { id: "opp-002", name: "Rodriguez Family",    address: "1130 Harvest Ln, Fresno, CA" },
  { id: "opp-003", name: "Patel Residence",     address: "902 Elmwood Ave, Sacramento, CA" },
  { id: "opp-004", name: "Thompson Commercial", address: "300 Commerce Blvd, Stockton, CA" },
  { id: "opp-005", name: "Nguyen Residence",    address: "215 Oakdale Rd, Modesto, CA" },
  { id: "opp-006", name: "Williams Solar",      address: "5509 Rosedale Hwy, Bakersfield, CA" },
];

// ─── Constants ────────────────────────────────────────────────────────────────

const HOURS = Array.from({ length: 13 }, (_, i) => i + 6); // 6 AM – 6 PM
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const TYPE_STYLES: Record<AppointmentType, { bg: string; border: string; dot: string; label: string; icon: React.ElementType; chipBg: string; chipText: string }> = {
  site_survey:  { bg: "bg-[#FFB300]/10",   border: "border-[#FFB300]/30",  dot: "bg-[#FFB300]",  label: "Site Survey",   icon: Zap,    chipBg: "bg-[#FFB300]",   chipText: "text-white" },
  installation: { bg: "bg-[#2E7D32]/10",   border: "border-[#2E7D32]/30",  dot: "bg-[#2E7D32]",  label: "Installation",  icon: Wrench, chipBg: "bg-[#2E7D32]",   chipText: "text-white" },
};

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  scheduled:  "text-gray-400 bg-gray-50",
  confirmed:  "text-[#FFB300] bg-[#FFB300]/10",
  completed:  "text-[#388E3C] bg-[#388E3C]/10",
  cancelled:  "text-[#D32F2F] bg-[#D32F2F]/10",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getWeekDates(baseDate: Date) {
  const day = baseDate.getDay();
  const sunday = new Date(baseDate);
  sunday.setDate(baseDate.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d;
  });
}

function dateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmt12(hour: number) {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

function isToday(d: Date) {
  return dateStr(d) === dateStr(TODAY);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function AppointmentChip({ appt, onClick }: { appt: Appointment; onClick: (e?: React.MouseEvent) => void }) {
  const style = TYPE_STYLES[appt.type];
  const Icon = style.icon;
  const topPct = ((appt.startHour - 6) / 13) * 100;
  const heightPct = (appt.durationHours / 13) * 100;

  return (
    <button
      onClick={onClick}
      style={{ top: `${topPct}%`, height: `${Math.max(heightPct, 5)}%` }}
      className={`absolute left-0.5 right-0.5 rounded-lg px-1.5 py-1 text-left overflow-hidden cursor-pointer hover:brightness-110 transition-all z-10 ${style.chipBg}`}
    >
      <div className="flex items-center gap-1 mb-0.5">
        <Icon className="w-2.5 h-2.5 text-white/70 shrink-0" />
        <span className="text-white text-[10px] font-semibold truncate">{appt.leadName}</span>
      </div>
      {appt.durationHours >= 1.5 && (
        <p className="text-white/70 text-[9px] truncate">{appt.assignee}</p>
      )}
    </button>
  );
}

function DetailDrawer({ appt, onClose }: { appt: Appointment; onClose: () => void }) {
  const style = TYPE_STYLES[appt.type];
  const Icon = style.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`px-5 pt-5 pb-4 border-b border-gray-200 ${style.bg}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${style.bg} border ${style.border}`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-gray-900 font-semibold text-sm">{style.label}</p>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[appt.status]}`}>
                  {appt.status}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/[0.08] transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
          <h2 className="text-gray-900 dark:text-white font-bold text-base mt-3">{appt.leadName}</h2>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <Calendar className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-gray-900 dark:text-white text-sm">{new Date(appt.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
              <p className="text-gray-400 text-xs">{fmt12(appt.startHour)} → {fmt12(appt.startHour + appt.durationHours)} · {appt.durationHours}h</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
            <p className="text-gray-900 dark:text-white text-sm">{appt.address}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <User className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <p className="text-gray-900 dark:text-white text-sm">{appt.assignee}</p>
          </div>

          {appt.notes && (
            <div className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl">
              <p className="text-gray-400 text-xs">{appt.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 flex gap-2">
          <a
            href={`/crm/leads/${appt.leadId}`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-50 hover:bg-white/[0.10] text-gray-700 dark:text-white text-sm font-medium transition-all border border-gray-200"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Lead
          </a>
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-medium transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── New Appointment Modal ────────────────────────────────────────────────────

function NewAppointmentModal({
  prefillDate,
  prefillHour,
  onClose,
  onSave,
}: {
  prefillDate: string;
  prefillHour: number;
  onClose: () => void;
  onSave: (a: Appointment) => void;
}) {
  const [type, setType] = useState<AppointmentType>("site_survey");
  const [leadId, setLeadId] = useState(LEADS[0].id);
  const [assignee, setAssignee] = useState(ASSIGNEES[0]);
  const [date, setDate] = useState(prefillDate);
  const [startHour, setStartHour] = useState(prefillHour);
  const [durationHours, setDurationHours] = useState(type === "site_survey" ? 1.5 : 8);
  const [notes, setNotes] = useState("");

  const lead = LEADS.find((l) => l.id === leadId)!;

  function handleSave() {
    onSave({
      id: `a-${Date.now()}`,
      type,
      leadId,
      leadName: lead.name,
      address: lead.address,
      assignee,
      date,
      startHour,
      durationHours,
      status: "scheduled",
      notes: notes || undefined,
    });
    onClose();
  }

  const selectCls = "w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#2E7D32]/50 appearance-none cursor-pointer";
  const inputCls  = "w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#2E7D32]/50";
  const labelCls  = "text-gray-500 text-xs mb-1.5 block";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-5 pb-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-gray-900 font-semibold text-sm">New Appointment</h2>
            <p className="text-gray-500 text-xs mt-0.5">Schedule a site survey or installation</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/[0.08] transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3 max-h-[70vh] overflow-y-auto">
          {/* Type toggle */}
          <div>
            <label className={labelCls}>Type</label>
            <div className="grid grid-cols-2 gap-2">
              {(["site_survey", "installation"] as AppointmentType[]).map((t) => {
                const s = TYPE_STYLES[t];
                const Icon = s.icon;
                const active = type === t;
                return (
                  <button
                    key={t}
                    onClick={() => {
                      setType(t);
                      setDurationHours(t === "site_survey" ? 1.5 : 8);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      active ? `${s.bg} ${s.border} text-white` : "bg-white border-gray-200 text-gray-900 dark:text-white hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lead */}
          <div>
            <label className={labelCls}>Lead</label>
            <select value={leadId} onChange={(e) => setLeadId(e.target.value)} className={selectCls}>
              {LEADS.map((l) => (
                <option key={l.id} value={l.id} className="bg-[#1C2128]">{l.name}</option>
              ))}
            </select>
          </div>

          {/* Assignee */}
          <div>
            <label className={labelCls}>Assigned To</label>
            <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className={selectCls}>
              {ASSIGNEES.map((a) => (
                <option key={a} value={a} className="bg-[#1C2128]">{a}</option>
              ))}
            </select>
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Start Time</label>
              <select value={startHour} onChange={(e) => setStartHour(Number(e.target.value))} className={selectCls}>
                {HOURS.map((h) => (
                  <option key={h} value={h} className="bg-[#1C2128]">{fmt12(h)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className={labelCls}>Duration</label>
            <select value={durationHours} onChange={(e) => setDurationHours(Number(e.target.value))} className={selectCls}>
              {[0.5, 1, 1.5, 2, 3, 4, 6, 8].map((h) => (
                <option key={h} value={h} className="bg-[#1C2128]">{h}h</option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className={labelCls}>Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="e.g. Check south-facing roof, 200A panel"
              className={`${inputCls} resize-none`}
            />
          </div>
        </div>

        <div className="px-5 pb-5 flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-gray-50 hover:bg-white/[0.10] text-gray-500 hover:text-gray-900 dark:hover:text-white text-sm font-medium transition-all border border-gray-200">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-semibold transition-all">
            Schedule
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const [viewDate, setViewDate] = useState(new Date(TODAY));
  const [view, setView] = useState<"week" | "month">("week");
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [newModal, setNewModal] = useState<{ date: string; hour: number } | null>(null);

  const weekDates = useMemo(() => getWeekDates(viewDate), [viewDate]);

  function prevPeriod() {
    const d = new Date(viewDate);
    view === "week" ? d.setDate(d.getDate() - 7) : d.setMonth(d.getMonth() - 1);
    setViewDate(d);
  }
  function nextPeriod() {
    const d = new Date(viewDate);
    view === "week" ? d.setDate(d.getDate() + 7) : d.setMonth(d.getMonth() + 1);
    setViewDate(d);
  }
  function goToday() { setViewDate(new Date(TODAY)); }

  const headerLabel = view === "week"
    ? `${MONTH_NAMES[weekDates[0].getMonth()]} ${weekDates[0].getDate()} – ${weekDates[6].getDate()}, ${weekDates[6].getFullYear()}`
    : `${MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}`;

  const apptsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const a of appointments) {
      if (!map[a.date]) map[a.date] = [];
      map[a.date].push(a);
    }
    return map;
  }, [appointments]);

  // ── Week View ──────────────────────────────────────────────────────────────

  function WeekView() {
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Day header row */}
        <div className="flex border-b border-gray-200 shrink-0">
          <div className="w-14 shrink-0" />
          {weekDates.map((day) => {
            const today = isToday(day);
            return (
              <div key={dateStr(day)} className="flex-1 text-center py-2.5 border-l border-gray-100 dark:border-[#30363D]">
                <p className="text-gray-500 text-[10px] uppercase tracking-wider">{DAY_LABELS[day.getDay()]}</p>
                <div className={`w-7 h-7 rounded-full mx-auto mt-1 flex items-center justify-center ${today ? "bg-[#2E7D32]" : ""}`}>
                  <span className={`text-sm font-semibold ${today ? "text-white" : "text-gray-400"}`}>{day.getDate()}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="flex flex-1 overflow-y-auto">
          {/* Hour labels */}
          <div className="w-14 shrink-0 relative">
            {HOURS.map((h) => (
              <div key={h} style={{ height: `${100 / HOURS.length}%` }} className="relative border-b border-gray-100 dark:border-[#30363D]">
                <span className="absolute -top-2 right-2 text-gray-400 text-[10px] font-mono">{fmt12(h)}</span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDates.map((day) => {
            const ds = dateStr(day);
            const dayAppts = apptsByDate[ds] ?? [];
            const today = isToday(day);
            return (
              <div
                key={ds}
                className={`flex-1 border-l border-gray-100 dark:border-[#30363D] relative cursor-pointer ${today ? "bg-[#2E7D32]/[0.05]" : "bg-white dark:bg-[#0D1117]"}`}
                onClick={() => setNewModal({ date: ds, hour: 9 })}
              >
                {HOURS.map((h) => (
                  <div key={h} style={{ height: `${100 / HOURS.length}%` }} className="border-b border-gray-100 dark:border-[#30363D]" />
                ))}
                {dayAppts.map((appt) => (
                  <AppointmentChip
                    key={appt.id}
                    appt={appt}
                    onClick={(e) => { e?.stopPropagation(); setSelectedAppt(appt); }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Month View ─────────────────────────────────────────────────────────────

  function MonthView() {
    const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const lastDay = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
    const startOffset = firstDay.getDay();
    const totalCells = Math.ceil((startOffset + lastDay.getDate()) / 7) * 7;
    const cells: (Date | null)[] = Array.from({ length: totalCells }, (_, i) => {
      const dayNum = i - startOffset + 1;
      if (dayNum < 1 || dayNum > lastDay.getDate()) return null;
      return new Date(viewDate.getFullYear(), viewDate.getMonth(), dayNum);
    });

    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-200 shrink-0">
          {DAY_LABELS.map((d) => (
            <div key={d} className="text-center py-2 text-gray-400 text-xs uppercase tracking-wider">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 flex-1 overflow-y-auto">
          {cells.map((day, i) => {
            if (!day) return <div key={i} className="border-b border-r border-gray-100 dark:border-[#30363D] min-h-[80px] bg-gray-50 dark:bg-[#0D1117]/50" />;
            const ds = dateStr(day);
            const today = isToday(day);
            const dayAppts = apptsByDate[ds] ?? [];
            return (
              <div
                key={ds}
                onClick={() => setNewModal({ date: ds, hour: 9 })}
                className={`border-b border-r border-gray-100 dark:border-[#30363D] min-h-[80px] p-1.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors ${today ? "bg-[#2E7D32]/[0.05]" : "bg-white dark:bg-[#0D1117]"}`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 ${today ? "bg-[#2E7D32]" : ""}`}>
                  <span className={`text-xs font-semibold ${today ? "text-white" : "text-gray-400"}`}>{day.getDate()}</span>
                </div>
                <div className="space-y-0.5">
                  {dayAppts.slice(0, 3).map((appt) => {
                    const style = TYPE_STYLES[appt.type];
                    return (
                      <button
                        key={appt.id}
                        onClick={(e) => { e.stopPropagation(); setSelectedAppt(appt); }}
                        className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] font-semibold truncate ${style.chipBg} text-white hover:brightness-110 transition-all`}
                      >
                        {appt.leadName}
                      </button>
                    );
                  })}
                  {dayAppts.length > 3 && (
                    <p className="text-gray-500 text-[10px] pl-1">+{dayAppts.length - 3} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] overflow-hidden bg-[#F5F5F5] dark:bg-[#0D1117]">
      {/* Top bar */}
      <div className="px-6 py-3.5 border-b border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#161B22] shrink-0 flex items-center gap-4">
        {/* Nav */}
        <div className="flex items-center gap-1.5">
          <button onClick={prevPeriod} className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] flex items-center justify-center text-gray-600 dark:text-gray-400 transition-all">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button onClick={nextPeriod} className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] flex items-center justify-center text-gray-600 dark:text-gray-400 transition-all">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <h1 className="text-gray-900 dark:text-white font-heading font-semibold text-sm flex-1">{headerLabel}</h1>

        {/* Legend */}
        <div className="hidden md:flex items-center gap-3">
          {(["site_survey", "installation"] as AppointmentType[]).map((t) => {
            const s = TYPE_STYLES[t];
            return (
              <div key={t} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                <span className="text-gray-400 text-xs">{s.label}</span>
              </div>
            );
          })}
        </div>

        {/* View toggle */}
        <div className="flex items-center bg-gray-100 dark:bg-white/[0.06] rounded-lg p-0.5">
          {(["week", "month"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                view === v
                  ? "bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C] shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <button
          onClick={goToday}
          className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.10] text-gray-700 dark:text-gray-300 text-xs font-medium transition-all"
        >
          Today
        </button>

        <button
          onClick={() => setNewModal({ date: dateStr(TODAY), hour: 9 })}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1C1C] dark:bg-white hover:bg-black dark:hover:bg-gray-100 text-white dark:text-[#1C1C1C] text-xs font-semibold transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          New
        </button>
      </div>

      {/* Calendar body */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {view === "week" ? <WeekView /> : <MonthView />}
      </div>

      {/* Detail drawer */}
      {selectedAppt && (
        <DetailDrawer appt={selectedAppt} onClose={() => setSelectedAppt(null)} />
      )}

      {/* New appointment modal */}
      {newModal && (
        <NewAppointmentModal
          prefillDate={newModal.date}
          prefillHour={newModal.hour}
          onClose={() => setNewModal(null)}
          onSave={(appt) => setAppointments((prev) => [...prev, appt])}
        />
      )}
    </div>
  );
}
