"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  Calculator,
  Users as UsersIcon,
  BookOpen,
  Network,
  UserPlus,
  DollarSign,
  Megaphone,
  Users2,
  Sun,
  Battery,
  Wrench,
  MapPin,
  CreditCard,
  Building2,
  Layers,
  PlusCircle,
  Pencil,
  Trash2,
  X,
  ChevronDown,
} from "lucide-react";
import { fmt$ } from "@/lib/hub/format";
import {
  SEED_COMMISSIONS,
  SEED_REFERRALS,
  INIT_ANNOUNCEMENTS,
  USERS,
  ROLES,
  PANELS,
  INVERTERS,
  BATTERIES,
  MOUNTING_TYPES,
  BACKUP_TYPES,
  FINANCE_TYPES,
  ADDITIONAL_WORK,
  TERRITORIES,
  INSTALLERS,
  PROJECT_TYPES,
  REFERRAL_STATUSES,
  KB_CATEGORIES,
} from "@/lib/hub/mock-data";
import type { Commission, Referral, Announcement, KBCategory } from "@/lib/hub/types";

// ── Sidebar Navigation ──────────────────────────────────────────────────────

const NAV_SECTIONS = [
  {
    id: "hub",
    label: "Hub",
    icon: LayoutDashboard,
    tabs: [
      { id: "hub__commissions", label: "Commissions", icon: DollarSign },
      { id: "hub__referrals", label: "Referrals", icon: Users2 },
      { id: "hub__announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    id: "calculator",
    label: "Calculator",
    icon: Calculator,
    tabs: [
      { id: "calc__rep_ppw", label: "Rep PPW", icon: DollarSign },
      { id: "calc__panels", label: "Panels", icon: Sun },
      { id: "calc__inverters", label: "Inverters", icon: Sun },
      { id: "calc__batteries", label: "Batteries", icon: Battery },
      { id: "calc__mounting", label: "Mounting", icon: Layers },
      { id: "calc__backup", label: "Backup", icon: Battery },
      { id: "calc__addwork", label: "Additional Work", icon: Wrench },
      { id: "calc__finance", label: "Finance", icon: CreditCard },
      { id: "calc__territories", label: "Territories", icon: MapPin },
      { id: "calc__installers", label: "Installers", icon: Building2 },
      { id: "calc__projecttypes", label: "Project Types", icon: Layers },
    ],
  },
  {
    id: "users",
    label: "Users",
    icon: UsersIcon,
    tabs: [{ id: "users__list", label: "All Users", icon: UsersIcon }],
  },
  {
    id: "knowledge",
    label: "Knowledge Base",
    icon: BookOpen,
    tabs: [{ id: "kb__manage", label: "Manage Content", icon: BookOpen }],
  },
  {
    id: "orgchart",
    label: "Org Chart",
    icon: Network,
    tabs: [{ id: "org__manage", label: "Manage", icon: Network }],
  },
  {
    id: "affiliates",
    label: "Affiliates",
    icon: UserPlus,
    tabs: [{ id: "aff__manage", label: "Manage", icon: UserPlus }],
  },
];

// ── Shared Table Styles ──────────────────────────────────────────────────────

const thClass = "text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs";
const tdClass = "px-3 py-2.5 text-sm";
const inputClass =
  "w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40";

// ── Main Admin Page ──────────────────────────────────────────────────────────

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("hub__commissions");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    hub: true,
    calculator: false,
    users: false,
    knowledge: false,
    orgchart: false,
    affiliates: false,
  });

  const toggleSection = (id: string) =>
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <div className="w-[220px] shrink-0 border-r border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] overflow-y-auto">
        <div className="p-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Admin Panel</h2>
          {NAV_SECTIONS.map((section) => (
            <div key={section.id} className="mb-1">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <section.icon className="w-4 h-4 text-gray-400" />
                  {section.label}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                    expandedSections[section.id] ? "rotate-180" : ""
                  }`}
                />
              </button>
              {expandedSections[section.id] && (
                <div className="ml-6 mt-0.5 space-y-0.5">
                  {section.tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        activeTab === tab.id
                          ? "bg-[#FFB300]/10 text-[#FFB300]"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto">
          {activeTab === "hub__commissions" && <CommissionsTab />}
          {activeTab === "hub__referrals" && <ReferralsTab />}
          {activeTab === "hub__announcements" && <AnnouncementsTab />}
          {activeTab === "calc__rep_ppw" && <RepPPWTab />}
          {activeTab === "calc__panels" && <PanelsTab />}
          {activeTab === "calc__inverters" && <InvertersTab />}
          {activeTab === "calc__batteries" && <BatteriesTab />}
          {activeTab === "calc__mounting" && <MountingTab />}
          {activeTab === "calc__backup" && <BackupTab />}
          {activeTab === "calc__addwork" && <AddWorkTab />}
          {activeTab === "calc__finance" && <FinanceTab />}
          {activeTab === "calc__territories" && <TerritoriesTab />}
          {activeTab === "calc__installers" && <InstallersTab />}
          {activeTab === "calc__projecttypes" && <ProjectTypesTab />}
          {activeTab === "users__list" && <UsersTab />}
          {activeTab === "kb__manage" && <KBManageTab />}
          {activeTab === "org__manage" && <OrgManageTab />}
          {activeTab === "aff__manage" && <AffiliatesManageTab />}
        </div>
      </div>
    </div>
  );
}

// ── Tab Header ───────────────────────────────────────────────────────────────

function TabHeader({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white font-[family-name:var(--font-heading)]">{title}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{desc}</p>
      </div>
      {action}
    </div>
  );
}

// ── Placeholder Tab ──────────────────────────────────────────────────────────

function PlaceholderTab({ title, desc }: { title: string; desc: string }) {
  return (
    <div>
      <TabHeader title={title} desc={desc} />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-12 text-center">
        <p className="text-gray-400 text-sm">Admin management coming soon.</p>
      </div>
    </div>
  );
}

// ── Commissions Tab ──────────────────────────────────────────────────────────

function CommissionsTab() {
  const [commissions] = useState<Commission[]>(SEED_COMMISSIONS);
  return (
    <div>
      <TabHeader title="Commissions" desc="Manage commission records and rep payouts." />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              <th className={thClass}>ID</th>
              <th className={thClass}>Customer</th>
              <th className={thClass}>Installer</th>
              <th className={thClass}>Reps</th>
              <th className={`${thClass} text-right`}>Total</th>
              <th className={thClass}>Status</th>
              <th className={thClass}>Date</th>
            </tr>
          </thead>
          <tbody>
            {commissions.map((c) => (
              <tr key={c.id} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                <td className={`${tdClass} text-gray-500 font-mono text-xs`}>{c.display_id}</td>
                <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>{c.customer_name}</td>
                <td className={`${tdClass} text-gray-600 dark:text-gray-300`}>{c.installer}</td>
                <td className={tdClass}>
                  <div className="flex flex-col gap-0.5">
                    {c.reps.map((r) => (
                      <span key={r.rep_id} className="text-xs text-gray-500">
                        {r.rep_name} ({fmt$(r.commission_amount)}){r.is_primary ? " *" : ""}
                      </span>
                    ))}
                  </div>
                </td>
                <td className={`${tdClass} text-right font-mono text-[#2E7D32] font-semibold`}>{fmt$(c.total_commission)}</td>
                <td className={tdClass}>
                  <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                    c.status === "paid"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}>
                    {c.status}
                  </span>
                </td>
                <td className={`${tdClass} text-gray-500 text-xs`}>{c.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Referrals Tab ────────────────────────────────────────────────────────────

function ReferralsTab() {
  const [referrals] = useState<Referral[]>(SEED_REFERRALS);
  return (
    <div>
      <TabHeader title="Referrals" desc="Manage referral submissions and payouts." />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              <th className={thClass}>ID</th>
              <th className={thClass}>Customer</th>
              <th className={thClass}>Address</th>
              <th className={thClass}>Affiliate</th>
              <th className={thClass}>Status</th>
              <th className={`${thClass} text-right`}>Payout</th>
              <th className={thClass}>Date</th>
            </tr>
          </thead>
          <tbody>
            {referrals.map((r) => (
              <tr key={r.id} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                <td className={`${tdClass} text-gray-500 font-mono text-xs`}>{r.display_id}</td>
                <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>
                  {r.customer_first_name} {r.customer_last_name}
                </td>
                <td className={`${tdClass} text-gray-500 text-xs max-w-[180px] truncate`}>{r.customer_address}</td>
                <td className={`${tdClass} text-gray-600 dark:text-gray-300`}>{r.affiliate_name}</td>
                <td className={tdClass}>
                  <select
                    defaultValue={r.status}
                    className="text-xs px-2 py-1 rounded-lg border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300"
                  >
                    {REFERRAL_STATUSES.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </td>
                <td className={`${tdClass} text-right font-mono font-semibold`}>{fmt$(r.payout_amount)}</td>
                <td className={`${tdClass} text-gray-500 text-xs`}>{r.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Announcements Tab ────────────────────────────────────────────────────────

function AnnouncementsTab() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(INIT_ANNOUNCEMENTS);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  function addAnnouncement() {
    if (!newTitle) return;
    setAnnouncements((prev) => [
      {
        id: `a${prev.length + 1}`,
        title: newTitle,
        content: newContent,
        created_at: new Date().toISOString().split("T")[0],
        is_active: true,
      },
      ...prev,
    ]);
    setNewTitle("");
    setNewContent("");
  }

  return (
    <div>
      <TabHeader title="Announcements" desc="Create and manage hub announcements." />

      {/* Add form */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">New Announcement</h3>
        <div className="space-y-3">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Title"
            className={inputClass}
          />
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Content"
            rows={3}
            className={`${inputClass} resize-none`}
          />
          <button
            onClick={addAnnouncement}
            disabled={!newTitle}
            className="px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#1B5E20] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Publish
          </button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {announcements.map((a) => (
          <div
            key={a.id}
            className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] p-4 flex items-start justify-between"
          >
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{a.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{a.content}</p>
              <p className="text-xs text-gray-400 mt-2">{a.created_at}</p>
            </div>
            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
              a.is_active
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500"
            }`}>
              {a.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Rep PPW Tab ──────────────────────────────────────────────────────────────

function RepPPWTab() {
  const reps = USERS.filter((u) => u.min_ppw);
  const installerNames = Object.keys(INSTALLERS);

  return (
    <div>
      <TabHeader title="Rep PPW" desc="Per-rep, per-installer base price overrides." />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              <th className={thClass}>Rep</th>
              <th className={thClass}>ID</th>
              {installerNames.map((i) => (
                <th key={i} className={`${thClass} text-right`}>{i}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reps.map((u) => (
              <tr key={u.id} className="border-b border-gray-50 dark:border-[#30363D]/30">
                <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>{u.name}</td>
                <td className={`${tdClass} text-gray-500 font-mono text-xs`}>{u.display_id}</td>
                {installerNames.map((i) => (
                  <td key={i} className={`${tdClass} text-right font-mono`}>
                    ${u.min_ppw?.[i]?.toFixed(2) ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Generic Calculator Data Table ────────────────────────────────────────────

function CalcDataTable({
  title,
  desc,
  columns,
  rows,
}: {
  title: string;
  desc: string;
  columns: { key: string; label: string; align?: string }[];
  rows: Record<string, React.ReactNode>[];
}) {
  return (
    <div>
      <TabHeader title={title} desc={desc} />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              {columns.map((col) => (
                <th key={col.key} className={`${thClass} ${col.align === "right" ? "text-right" : ""}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                {columns.map((col) => (
                  <td key={col.key} className={`${tdClass} ${col.align === "right" ? "text-right font-mono" : ""}`}>
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Panels Tab ───────────────────────────────────────────────────────────────

function PanelsTab() {
  const installerNames = Object.keys(INSTALLERS);
  return (
    <CalcDataTable
      title="Panels"
      desc="Manage solar panel options and per-installer pricing."
      columns={[
        { key: "name", label: "Name" },
        { key: "wattage", label: "Wattage", align: "right" },
        ...installerNames.map((i) => ({ key: `price_${i}`, label: `${i} ($/W)`, align: "right" })),
        { key: "installers", label: "Installers" },
      ]}
      rows={PANELS.map((p) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{p.name}</span>,
        wattage: `${p.wattage}W`,
        ...Object.fromEntries(installerNames.map((i) => [`price_${i}`, p.prices[i] != null ? `$${p.prices[i].toFixed(2)}` : "—"])),
        installers: <span className="text-xs text-gray-500">{p.installers.join(", ")}</span>,
      }))}
    />
  );
}

// ── Inverters Tab ────────────────────────────────────────────────────────────

function InvertersTab() {
  const installerNames = Object.keys(INSTALLERS);
  return (
    <CalcDataTable
      title="Inverters"
      desc="Manage inverter models and pricing."
      columns={[
        { key: "name", label: "Name" },
        ...installerNames.map((i) => ({ key: `ppw_${i}`, label: `${i} ($/W)`, align: "right" })),
        { key: "batteries", label: "Compatible Batteries" },
      ]}
      rows={INVERTERS.map((inv) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{inv.name}</span>,
        ...Object.fromEntries(installerNames.map((i) => [`ppw_${i}`, inv.ppw[i] != null ? `$${inv.ppw[i].toFixed(2)}` : "—"])),
        batteries: <span className="text-xs text-gray-500">{inv.compatBatteries.join(", ")}</span>,
      }))}
    />
  );
}

// ── Batteries Tab ────────────────────────────────────────────────────────────

function BatteriesTab() {
  const batteryNames = Object.keys(BATTERIES);
  const installerNames = Object.keys(INSTALLERS);

  return (
    <div>
      <TabHeader title="Batteries" desc="Manage battery models and tiered pricing." />
      {batteryNames.map((bName) => (
        <div key={bName} className="mb-6">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">{bName}</h3>
          <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-[#30363D]">
                  <th className={thClass}>Installer</th>
                  {[1, 2, 3, 4, 5, 6].map((q) => (
                    <th key={q} className={`${thClass} text-right`}>{q} unit{q > 1 ? "s" : ""}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {installerNames.map((inst) => (
                  <tr key={inst} className="border-b border-gray-50 dark:border-[#30363D]/30">
                    <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>{inst}</td>
                    {[1, 2, 3, 4, 5, 6].map((q) => (
                      <td key={q} className={`${tdClass} text-right font-mono`}>
                        {BATTERIES[bName]?.[inst]?.[String(q)] != null
                          ? fmt$(BATTERIES[bName][inst][String(q)])
                          : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Mounting Tab ─────────────────────────────────────────────────────────────

function MountingTab() {
  const installerNames = Object.keys(INSTALLERS);
  return (
    <CalcDataTable
      title="Mounting Types"
      desc="Manage mounting type pricing per installer."
      columns={[
        { key: "name", label: "Name" },
        ...installerNames.map((i) => ({ key: `ppw_${i}`, label: `${i} ($/W)`, align: "right" })),
      ]}
      rows={MOUNTING_TYPES.map((m) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{m.name}</span>,
        ...Object.fromEntries(installerNames.map((i) => [`ppw_${i}`, `$${(m.ppw[i] ?? 0).toFixed(2)}`])),
      }))}
    />
  );
}

// ── Backup Tab ───────────────────────────────────────────────────────────────

function BackupTab() {
  const installerNames = Object.keys(INSTALLERS);
  return (
    <CalcDataTable
      title="Backup Types"
      desc="Manage backup options, pricing, and compatibility."
      columns={[
        { key: "name", label: "Name" },
        ...installerNames.map((i) => ({ key: `price_${i}`, label: `${i}`, align: "right" })),
        { key: "territories", label: "Territories" },
        { key: "batteries", label: "Batteries" },
      ]}
      rows={BACKUP_TYPES.map((b) => ({
        name: <span className="text-gray-900 dark:text-white font-medium text-xs">{b.name}</span>,
        ...Object.fromEntries(installerNames.map((i) => [`price_${i}`, fmt$(b.prices[i] ?? 0)])),
        territories: <span className="text-xs text-gray-500">{b.territories.join(", ")}</span>,
        batteries: <span className="text-xs text-gray-500">{b.batteries.join(", ")}</span>,
      }))}
    />
  );
}

// ── Additional Work Tab ──────────────────────────────────────────────────────

function AddWorkTab() {
  const installerNames = Object.keys(INSTALLERS);
  return (
    <CalcDataTable
      title="Additional Work"
      desc="Manage additional work items and pricing."
      columns={[
        { key: "name", label: "Name" },
        ...installerNames.map((i) => ({ key: `price_${i}`, label: i, align: "right" })),
        { key: "installers", label: "Installers" },
      ]}
      rows={ADDITIONAL_WORK.map((w) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{w.name}</span>,
        ...Object.fromEntries(installerNames.map((i) => [`price_${i}`, w.prices[i] != null ? fmt$(w.prices[i]) : "—"])),
        installers: <span className="text-xs text-gray-500">{w.installers.join(", ")}</span>,
      }))}
    />
  );
}

// ── Finance Tab ──────────────────────────────────────────────────────────────

function FinanceTab() {
  return (
    <CalcDataTable
      title="Finance Types"
      desc="Manage finance options, multipliers, and constraints."
      columns={[
        { key: "name", label: "Name" },
        { key: "multiplier", label: "Multiplier", align: "right" },
        { key: "installers", label: "Installers" },
        { key: "projectTypes", label: "Project Types" },
      ]}
      rows={FINANCE_TYPES.map((f) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{f.name}</span>,
        multiplier: `\u00d7${f.multiplier.toFixed(2)}`,
        installers: <span className="text-xs text-gray-500">{f.installers.join(", ")}</span>,
        projectTypes: <span className="text-xs text-gray-500">{f.projectTypes.join(", ")}</span>,
      }))}
    />
  );
}

// ── Territories Tab ──────────────────────────────────────────────────────────

function TerritoriesTab() {
  return (
    <CalcDataTable
      title="Territories"
      desc="Manage geographic territories and installer assignments."
      columns={[
        { key: "name", label: "Name" },
        { key: "installers", label: "Installers" },
      ]}
      rows={TERRITORIES.map((t) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{t.name}</span>,
        installers: <span className="text-gray-600 dark:text-gray-300">{t.installers.join(", ")}</span>,
      }))}
    />
  );
}

// ── Installers Tab ───────────────────────────────────────────────────────────

function InstallersTab() {
  const entries = Object.entries(INSTALLERS);
  return (
    <CalcDataTable
      title="Installers"
      desc="Manage installer base configurations."
      columns={[
        { key: "name", label: "Name" },
        { key: "base_ppw", label: "Base PPW", align: "right" },
        { key: "second_system", label: "2nd System", align: "right" },
        { key: "batt_adder", label: "Battery Only Adder", align: "right" },
      ]}
      rows={entries.map(([name, inst]) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{name}</span>,
        base_ppw: `$${inst.base_ppw.toFixed(2)}/W`,
        second_system: fmt$(inst.second_system_cost),
        batt_adder: fmt$(inst.base_price_per_watt),
      }))}
    />
  );
}

// ── Project Types Tab ────────────────────────────────────────────────────────

function ProjectTypesTab() {
  return (
    <CalcDataTable
      title="Project Types"
      desc="Manage available project types."
      columns={[{ key: "name", label: "Name" }]}
      rows={PROJECT_TYPES.map((t) => ({
        name: <span className="text-gray-900 dark:text-white font-medium">{t}</span>,
      }))}
    />
  );
}

// ── Users Tab ────────────────────────────────────────────────────────────────

function UsersTab() {
  return (
    <div>
      <TabHeader title="Users" desc="Manage user accounts and roles." />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              <th className={thClass}>Name</th>
              <th className={thClass}>Email</th>
              <th className={thClass}>Role</th>
              <th className={thClass}>Rep Code</th>
              <th className={thClass}>ID</th>
            </tr>
          </thead>
          <tbody>
            {USERS.map((u) => (
              <tr key={u.id} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>{u.name}</td>
                <td className={`${tdClass} text-gray-500`}>{u.email}</td>
                <td className={tdClass}>
                  <span
                    className="px-2 py-0.5 rounded-md text-xs font-semibold"
                    style={{ color: ROLES[u.role]?.color, backgroundColor: ROLES[u.role]?.color + "15" }}
                  >
                    {ROLES[u.role]?.label ?? u.role}
                  </span>
                </td>
                <td className={`${tdClass} text-gray-500 font-mono text-xs`}>{u.repCode}</td>
                <td className={`${tdClass} text-gray-500 font-mono text-xs`}>{u.display_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Knowledge Base Manage Tab ──────────────────────────────────────────────

function KBManageTab() {
  const [categories] = useState<KBCategory[]>(KB_CATEGORIES);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div>
      <TabHeader title="Knowledge Base" desc="Manage knowledge base articles and categories." />
      <div className="space-y-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}
              className="w-full flex items-center justify-between p-5 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: cat.color + "20" }}>
                  <span className="text-xs font-bold" style={{ color: cat.color }}>{cat.icon.toUpperCase()}</span>
                </div>
                <div className="text-left">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{cat.title}</h3>
                  <p className="text-xs text-gray-500">{cat.desc} — {cat.items.length} article{cat.items.length !== 1 ? "s" : ""}</p>
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${expanded === cat.id ? "rotate-180" : ""}`} />
            </button>
            {expanded === cat.id && (
              <div className="border-t border-gray-200 dark:border-[#30363D]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-[#30363D]">
                      <th className={thClass}>Article</th>
                      <th className={thClass}>Badge</th>
                      <th className={`${thClass} text-right`}>Sections</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cat.items.map((item, i) => (
                      <tr key={i} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                        <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>{item.name}</td>
                        <td className={tdClass}>
                          <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300">
                            {item.badge}
                          </span>
                        </td>
                        <td className={`${tdClass} text-right text-gray-500`}>{item.sections.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Org Chart Manage Tab ────────────────────────────────────────────────────

const ORG_TREE = [
  {
    name: "Pablo (CEO)", role: "Owner", children: [
      {
        name: "Noah Goellrich", role: "Sales Manager", children: [
          { name: "Jamie Chen", role: "Sales Rep", children: [] },
          { name: "Jordan Lee", role: "Customer Affiliate", children: [] },
        ],
      },
      {
        name: "Jon", role: "Operations Manager", children: [
          { name: "Casey Park", role: "Admin", children: [] },
          { name: "Alex Rivera", role: "Non-Customer Affiliate", children: [] },
        ],
      },
    ],
  },
];

interface OrgNode {
  name: string;
  role: string;
  children: OrgNode[];
}

function OrgManageTab() {
  return (
    <div>
      <TabHeader title="Org Chart" desc="Manage team structure and reporting hierarchy." />
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
        <div className="space-y-1">
          {ORG_TREE.map((node, i) => (
            <OrgNodeRow key={i} node={node} depth={0} />
          ))}
        </div>
      </div>
    </div>
  );
}

function OrgNodeRow({ node, depth }: { node: OrgNode; depth: number }) {
  return (
    <>
      <div
        className="flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        style={{ paddingLeft: `${depth * 24 + 12}px` }}
      >
        {depth > 0 && (
          <div className="w-4 border-l-2 border-b-2 border-gray-200 dark:border-[#30363D] h-4 rounded-bl-lg" />
        )}
        <div className="w-8 h-8 rounded-full bg-[#FFB300]/10 flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-[#FFB300]">
            {node.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
          </span>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-white">{node.name}</p>
          <p className="text-xs text-gray-500">{node.role}</p>
        </div>
      </div>
      {node.children.map((child, i) => (
        <OrgNodeRow key={i} node={child} depth={depth + 1} />
      ))}
    </>
  );
}

// ── Affiliates Manage Tab ───────────────────────────────────────────────────

function AffiliatesManageTab() {
  const affiliates = USERS.filter((u) => u.role === "customer_affiliate" || u.role === "non_customer_affiliate");
  const affiliateReferrals = SEED_REFERRALS;

  const totalPaid = affiliateReferrals.filter((r) => r.status === "Paid").reduce((s, r) => s + r.payout_amount, 0);
  const totalPending = affiliateReferrals.filter((r) => r.status !== "Paid" && r.status !== "Cancelled").reduce((s, r) => s + r.payout_amount, 0);

  return (
    <div>
      <TabHeader title="Affiliates" desc="Manage affiliate programs and payout rules." />

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] p-4 text-center">
          <p className="text-2xl font-bold font-mono text-[#FFB300]">{affiliates.length}</p>
          <p className="text-xs text-gray-500 mt-1">Active Affiliates</p>
        </div>
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] p-4 text-center">
          <p className="text-2xl font-bold font-mono text-emerald-600">{fmt$(totalPaid)}</p>
          <p className="text-xs text-gray-500 mt-1">Total Paid Out</p>
        </div>
        <div className="bg-white dark:bg-[#161B22] rounded-2xl border border-gray-200 dark:border-[#30363D] p-4 text-center">
          <p className="text-2xl font-bold font-mono text-yellow-600">{fmt$(totalPending)}</p>
          <p className="text-xs text-gray-500 mt-1">Pending Payouts</p>
        </div>
      </div>

      {/* Affiliates Table */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              <th className={thClass}>Name</th>
              <th className={thClass}>Email</th>
              <th className={thClass}>Type</th>
              <th className={thClass}>Code</th>
              <th className={thClass}>Linked Reps</th>
              <th className={`${thClass} text-right`}>Referrals</th>
            </tr>
          </thead>
          <tbody>
            {affiliates.map((a) => {
              const refCount = affiliateReferrals.filter((r) => r.affiliate_id === a.id).length;
              return (
                <tr key={a.id} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td className={`${tdClass} text-gray-900 dark:text-white font-medium`}>{a.name}</td>
                  <td className={`${tdClass} text-gray-500`}>{a.email}</td>
                  <td className={tdClass}>
                    <span
                      className="px-2 py-0.5 rounded-md text-xs font-semibold"
                      style={{ color: ROLES[a.role]?.color, backgroundColor: ROLES[a.role]?.color + "15" }}
                    >
                      {ROLES[a.role]?.label}
                    </span>
                  </td>
                  <td className={`${tdClass} text-gray-500 font-mono text-xs`}>{a.repCode}</td>
                  <td className={`${tdClass} text-gray-500 text-xs`}>
                    {a.linked_rep_ids?.map((id) => USERS.find((u) => u.id === id)?.name).filter(Boolean).join(", ") || "—"}
                  </td>
                  <td className={`${tdClass} text-right font-mono`}>{refCount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
