"use client";

import { useState, useMemo } from "react";
import {
  DollarSign,
  Clock,
  TrendingUp,
  Calendar,
  Search,
  ChevronDown,
  List,
  PlusCircle,
  X,
} from "lucide-react";
import { SEED_REFERRALS, REFERRAL_STATUSES } from "@/lib/hub/mock-data";
import { fmt$, genId } from "@/lib/hub/format";
import type { Referral } from "@/lib/hub/types";

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  Contacted: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  Qualified: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  Sold: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  Paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  Cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

export default function AffiliatesPage() {
  const [referrals, setReferrals] = useState<Referral[]>(SEED_REFERRALS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newRef, setNewRef] = useState({
    firstName: "",
    lastName: "",
    address: "",
    email: "",
    phone: "",
  });

  // Computed stats
  const paidThisYear = referrals
    .filter((r) => r.status === "Paid")
    .reduce((sum, r) => sum + r.payout_amount, 0);
  const pending = referrals
    .filter((r) => r.status !== "Paid" && r.status !== "Cancelled")
    .reduce((sum, r) => sum + r.payout_amount, 0);
  const allTime = referrals.reduce((sum, r) => sum + r.payout_amount, 0);

  const filtered = useMemo(() => {
    return referrals.filter((r) => {
      const matchSearch =
        !search ||
        `${r.customer_first_name} ${r.customer_last_name}`.toLowerCase().includes(search.toLowerCase()) ||
        r.customer_address.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [referrals, search, statusFilter]);

  function handleSubmitReferral() {
    if (!newRef.firstName || !newRef.address) return;
    const ref: Referral = {
      id: genId(),
      display_id: `SC-${String(referrals.length + 15).padStart(5, "0")}`,
      customer_first_name: newRef.firstName,
      customer_last_name: newRef.lastName,
      customer_address: newRef.address,
      customer_email: newRef.email,
      customer_phone: newRef.phone,
      affiliate_id: "current",
      affiliate_name: "You",
      linked_rep_ids: [],
      linked_rep_names: [],
      status: "Pending",
      payout_amount: 300,
      created_at: new Date().toISOString().split("T")[0],
    };
    setReferrals((prev) => [ref, ...prev]);
    setNewRef({ firstName: "", lastName: "", address: "", email: "", phone: "" });
    setShowModal(false);
  }

  const PAYMENT_CARDS = [
    { label: "Paid This Friday", value: fmt$(0), icon: Calendar, bgColor: "bg-green-50 dark:bg-green-900/20", valueColor: "text-green-600", iconColor: "text-green-500" },
    { label: "Pending", value: fmt$(pending), icon: Clock, bgColor: "bg-yellow-50 dark:bg-yellow-900/20", valueColor: "text-yellow-600", iconColor: "text-yellow-500" },
    { label: "Paid This Year", value: fmt$(paidThisYear), icon: TrendingUp, bgColor: "bg-purple-50 dark:bg-purple-900/20", valueColor: "text-purple-600", iconColor: "text-purple-500" },
    { label: "All Time", value: fmt$(allTime), icon: DollarSign, bgColor: "bg-blue-50 dark:bg-blue-900/20", valueColor: "text-blue-600", iconColor: "text-blue-500" },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 dark:text-white font-bold text-2xl font-[family-name:var(--font-heading)]">
            My Referrals
          </h1>
          <p className="text-gray-500 text-sm mt-1">Submit and track your customer referrals</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1C1C1C] dark:bg-white text-white dark:text-[#1C1C1C] text-sm font-semibold">
            <List className="w-4 h-4" />
            List View
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#1B5E20] transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            New Referral
          </button>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
        <div className="flex items-center gap-2 mb-5">
          <DollarSign className="w-4 h-4 text-[#FFB300]" />
          <h2 className="font-semibold text-gray-900 dark:text-white text-base">Payment Summary</h2>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {PAYMENT_CARDS.map((card) => (
            <div key={card.label} className={`${card.bgColor} rounded-2xl p-4`}>
              <div className="flex items-center gap-1.5 mb-2">
                <card.icon className={`w-3.5 h-3.5 ${card.iconColor}`} />
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{card.label}</span>
              </div>
              <p className={`font-mono text-2xl font-bold ${card.valueColor}`}>{card.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Referrals Table */}
      <div className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-gray-900 dark:text-white text-base">
            My Referrals ({filtered.length})
          </h2>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] text-sm text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40 w-48"
              />
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-gray-200 dark:border-[#30363D] bg-white dark:bg-[#0D1117] text-sm text-gray-600 dark:text-gray-400"
              >
                <option value="">All Statuses</option>
                {REFERRAL_STATUSES.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-base">No referrals found.</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Submit your first referral</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-[#30363D]">
                  <th className="text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">ID</th>
                  <th className="text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">Customer</th>
                  <th className="text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">Address</th>
                  <th className="text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">Affiliate</th>
                  <th className="text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">Status</th>
                  <th className="text-right px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">Payout</th>
                  <th className="text-left px-3 py-2.5 text-gray-500 dark:text-gray-400 font-semibold text-xs">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 dark:border-[#30363D]/30 hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5 text-gray-500 font-mono text-xs">{r.display_id}</td>
                    <td className="px-3 py-2.5 text-gray-900 dark:text-white font-medium">
                      {r.customer_first_name} {r.customer_last_name}
                    </td>
                    <td className="px-3 py-2.5 text-gray-500 dark:text-gray-400 text-xs max-w-[200px] truncate">{r.customer_address}</td>
                    <td className="px-3 py-2.5 text-gray-600 dark:text-gray-300">{r.affiliate_name}</td>
                    <td className="px-3 py-2.5">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_COLORS[r.status] || ""}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-gray-900 dark:text-white font-semibold">{fmt$(r.payout_amount)}</td>
                    <td className="px-3 py-2.5 text-gray-500 text-xs">{r.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Referral Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div
            className="bg-white dark:bg-[#161B22] rounded-3xl border border-gray-200 dark:border-[#30363D] shadow-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">New Referral</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={newRef.firstName}
                    onChange={(e) => setNewRef((p) => ({ ...p, firstName: e.target.value }))}
                    className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Last Name</label>
                  <input
                    value={newRef.lastName}
                    onChange={(e) => setNewRef((p) => ({ ...p, lastName: e.target.value }))}
                    className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <input
                  value={newRef.address}
                  onChange={(e) => setNewRef((p) => ({ ...p, address: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Email</label>
                <input
                  type="email"
                  value={newRef.email}
                  onChange={(e) => setNewRef((p) => ({ ...p, email: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Phone</label>
                <input
                  value={newRef.phone}
                  onChange={(e) => setNewRef((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#FFB300]/40"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReferral}
                disabled={!newRef.firstName || !newRef.address}
                className="flex-1 py-2.5 rounded-xl bg-[#2E7D32] text-white text-sm font-semibold hover:bg-[#1B5E20] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Submit Referral
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
