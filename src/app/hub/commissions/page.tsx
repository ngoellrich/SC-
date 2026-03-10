"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  Search,
  ChevronLeft,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { SEED_COMMISSIONS } from "@/lib/hub/mock-data";
import { fmt$ } from "@/lib/hub/format";
import type { Commission } from "@/lib/hub/types";

const STATUS_OPTIONS = ["all", "pending", "approved", "paid", "cancelled"] as const;

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <Clock className="w-3.5 h-3.5" />,
  approved: <ArrowUpRight className="w-3.5 h-3.5" />,
  paid: <CheckCircle2 className="w-3.5 h-3.5" />,
  cancelled: <XCircle className="w-3.5 h-3.5" />,
};

export default function CommissionsPage() {
  const [commissions] = useState<Commission[]>(SEED_COMMISSIONS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [detail, setDetail] = useState<Commission | null>(null);

  const filtered = commissions.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        c.customer_name.toLowerCase().includes(q) ||
        c.display_id.toLowerCase().includes(q) ||
        c.installer.toLowerCase().includes(q) ||
        c.reps.some((r) => r.rep_name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const totalPaid = commissions.filter((c) => c.status === "paid").reduce((s, c) => s + c.total_commission, 0);
  const totalPending = commissions.filter((c) => c.status === "pending").reduce((s, c) => s + c.total_commission, 0);
  const totalApproved = commissions.filter((c) => c.status === "approved").reduce((s, c) => s + c.total_commission, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/hub"
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-400" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white font-[family-name:var(--font-heading)]">
              Commissions
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Track your commission earnings and project payouts.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <KPICard label="Total Paid" value={fmt$(totalPaid)} icon={<CheckCircle2 className="w-5 h-5" />} color="text-emerald-600" bg="bg-emerald-50 dark:bg-emerald-900/20" />
        <KPICard label="Pending" value={fmt$(totalPending)} icon={<Clock className="w-5 h-5" />} color="text-yellow-600" bg="bg-yellow-50 dark:bg-yellow-900/20" />
        <KPICard label="Approved" value={fmt$(totalApproved)} icon={<ArrowUpRight className="w-5 h-5" />} color="text-blue-600" bg="bg-blue-50 dark:bg-blue-900/20" />
        <KPICard label="Total Projects" value={String(commissions.length)} icon={<DollarSign className="w-5 h-5" />} color="text-[#FFB300]" bg="bg-[#FFB300]/10" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, ID, installer, or rep..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
          />
        </div>
        <div className="flex gap-1">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-colors ${
                statusFilter === s
                  ? "bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C]"
                  : "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-[#30363D]">
              <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">ID</th>
              <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Customer</th>
              <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Installer</th>
              <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Primary Rep</th>
              <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Size (kW)</th>
              <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Commission</th>
              <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Status</th>
              <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-semibold text-xs">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const primary = c.reps.find((r) => r.is_primary);
              return (
                <tr
                  key={c.id}
                  onClick={() => setDetail(c)}
                  className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02] cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{c.display_id}</td>
                  <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{c.customer_name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{c.installer}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{primary?.rep_name ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-700 dark:text-gray-300">{c.system_size_kw}</td>
                  <td className="px-4 py-3 text-right font-mono text-[#2E7D32] font-semibold">{fmt$(c.total_commission)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_COLORS[c.status] || ""}`}>
                      {STATUS_ICONS[c.status]}
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.created_at}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-gray-400 text-sm">
                  No commissions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {detail && <CommissionDetailModal commission={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

function KPICard({ label, value, icon, color, bg }: { label: string; value: string; icon: React.ReactNode; color: string; bg: string }) {
  return (
    <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold">{label}</span>
        <div className={`w-8 h-8 rounded-xl ${bg} flex items-center justify-center ${color}`}>{icon}</div>
      </div>
      <p className={`font-mono text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function CommissionDetailModal({ commission: c, onClose }: { commission: Commission; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-2xl w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">{c.customer_name}</h2>
            <p className="text-xs text-gray-500 font-mono">{c.display_id}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <DetailField label="Installer" value={c.installer} />
          <DetailField label="System Size" value={`${c.system_size_kw} kW`} />
          <DetailField label="Total Price" value={fmt$(c.total_price)} />
          <DetailField label="PPW" value={`$${c.ppw.toFixed(2)}/W`} />
          <DetailField label="Status">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_COLORS[c.status] || ""}`}>
              {STATUS_ICONS[c.status]}
              {c.status}
            </span>
          </DetailField>
          <DetailField label="Date" value={c.created_at} />
        </div>

        {/* Commission Split */}
        <div className="border-t border-gray-200 dark:border-[#30363D] pt-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Commission Split</h3>
          <div className="space-y-2">
            {c.reps.map((r) => (
              <div key={r.rep_id} className="flex items-center justify-between bg-gray-50 dark:bg-white/5 rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{r.rep_name}</p>
                  <p className="text-xs text-gray-500">{r.is_primary ? "Primary Rep" : "Secondary Rep"}</p>
                </div>
                <p className="font-mono text-[#2E7D32] font-semibold">{fmt$(r.commission_amount)}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-[#30363D]">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">Total Commission</span>
            <span className="font-mono text-lg font-bold text-[#2E7D32]">{fmt$(c.total_commission)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailField({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">{label}</p>
      {children || <p className="text-sm font-medium text-gray-900 dark:text-white">{value}</p>}
    </div>
  );
}
