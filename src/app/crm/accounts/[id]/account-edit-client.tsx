"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateAccount } from "@/lib/crm-actions";
import {
  ArrowLeft,
  Save,
  User,
  MapPin,
  Phone,
  Mail,
  Building2,
  StickyNote,
  CheckCircle2,
} from "lucide-react";

interface AccountData {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  altContactName: string | null;
  altPhone: string | null;
  altEmail: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  source: string | null;
  notes: string | null;
  utilityProvider: string | null;
  utilityRate: number | null;
  owner: { firstName: string | null; lastName: string | null } | null;
  leads: { id: string; stage: string }[];
  opportunities: { id: string; stage: string }[];
  projects: { id: string; stage: string }[];
  createdAt: string;
  updatedAt: string;
}

interface Props {
  account: AccountData;
}

const inputClass =
  "w-full rounded-lg bg-white dark:bg-white/[0.04] border border-gray-300 dark:border-white/[0.12] text-gray-900 dark:text-white text-sm px-3 py-2 focus:outline-none focus:border-[#2E7D32]/50 transition-colors";

export default function AccountEditClient({ account }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    firstName: account.firstName,
    lastName: account.lastName,
    email: account.email || "",
    phone: account.phone || "",
    altContactName: account.altContactName || "",
    altPhone: account.altPhone || "",
    altEmail: account.altEmail || "",
    addressLine1: account.addressLine1 || "",
    addressLine2: account.addressLine2 || "",
    city: account.city || "",
    state: account.state || "",
    zip: account.zip || "",
    source: account.source || "",
    notes: account.notes || "",
    utilityProvider: account.utilityProvider || "",
    utilityRate: account.utilityRate,
  });

  function update(field: string, value: string | number | null) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const data: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(form)) {
        data[k] = v === "" ? null : v;
      }
      await updateAccount(account.id, data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim();
  const initials = `${form.firstName[0] || ""}${form.lastName[0] || ""}`.toUpperCase();

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Bar */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-white/[0.06] shrink-0 bg-white dark:bg-[#0D1117] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="text-gray-400 dark:text-[#616161] hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-1.5 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <span className="text-gray-300 dark:text-[#2A2A2A]">/</span>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2E7D32] to-[#1B5E20] flex items-center justify-center text-white font-bold text-xs">
              {initials}
            </div>
            <span className="text-gray-900 dark:text-white text-sm font-semibold">{fullName || "New Account"}</span>
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2E7D32] text-white text-sm font-bold hover:bg-[#1B5E20] disabled:opacity-50 transition-colors"
        >
          {saved ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Saved
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Changes"}
            </>
          )}
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">

          {/* Primary Contact */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-5 space-y-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
              <User className="w-3.5 h-3.5" /> Primary Contact
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">First Name</label>
                <input value={form.firstName} onChange={(e) => update("firstName", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Last Name</label>
                <input value={form.lastName} onChange={(e) => update("lastName", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Phone</label>
                <input value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} placeholder="(555) 123-4567" />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Email</label>
                <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputClass} placeholder="email@example.com" />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Source</label>
                <input value={form.source} onChange={(e) => update("source", e.target.value)} className={inputClass} placeholder="Referral, Google, etc." />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-5 space-y-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" /> Address
            </p>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Address Line 1</label>
                <input value={form.addressLine1} onChange={(e) => update("addressLine1", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Address Line 2</label>
                <input value={form.addressLine2} onChange={(e) => update("addressLine2", e.target.value)} className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">City</label>
                <input value={form.city} onChange={(e) => update("city", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">State</label>
                <input value={form.state} onChange={(e) => update("state", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">ZIP</label>
                <input value={form.zip} onChange={(e) => update("zip", e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Alternate Contact */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-5 space-y-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
              <Phone className="w-3.5 h-3.5" /> Alternate Contact
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Name</label>
                <input value={form.altContactName} onChange={(e) => update("altContactName", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Phone</label>
                <input value={form.altPhone} onChange={(e) => update("altPhone", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Email</label>
                <input type="email" value={form.altEmail} onChange={(e) => update("altEmail", e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Utility */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-5 space-y-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" /> Utility
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Utility Provider</label>
                <input value={form.utilityProvider} onChange={(e) => update("utilityProvider", e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-[#616161] uppercase tracking-wide font-semibold block mb-1">Utility Rate ($/kWh)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.utilityRate ?? ""}
                  onChange={(e) => update("utilityRate", e.target.value ? Number(e.target.value) : null)}
                  className={inputClass}
                  placeholder="0.15"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-5 space-y-4">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold flex items-center gap-2">
              <StickyNote className="w-3.5 h-3.5" /> Notes
            </p>
            <textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              className={`${inputClass} resize-none h-32`}
              placeholder="Account notes…"
            />
          </div>

          {/* Related Records */}
          <div className="rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200 dark:border-white/[0.06] p-5 space-y-3">
            <p className="text-gray-400 dark:text-[#616161] text-[11px] uppercase tracking-wide font-semibold">Related Records</p>
            <div className="flex flex-wrap gap-2">
              {account.leads.map((l) => (
                <Link key={l.id} href={`/crm/leads/${l.id}`} className="px-3 py-1.5 rounded-lg bg-[#2E7D32]/10 text-[#2E7D32] text-xs font-semibold hover:bg-[#2E7D32]/20 transition-colors">
                  Lead · {l.stage.replace(/_/g, " ")}
                </Link>
              ))}
              {account.opportunities.map((o) => (
                <Link key={o.id} href={`/crm/pipeline/${o.id}`} className="px-3 py-1.5 rounded-lg bg-[#E8A020]/10 text-[#E8A020] text-xs font-semibold hover:bg-[#E8A020]/20 transition-colors">
                  Opp · {o.stage.replace(/_/g, " ")}
                </Link>
              ))}
              {account.projects.map((p) => (
                <Link key={p.id} href={`/crm/projects/${p.id}`} className="px-3 py-1.5 rounded-lg bg-blue-400/10 text-blue-400 text-xs font-semibold hover:bg-blue-400/20 transition-colors">
                  Project · {p.stage.replace(/_/g, " ")}
                </Link>
              ))}
              {account.leads.length === 0 && account.opportunities.length === 0 && account.projects.length === 0 && (
                <p className="text-xs text-gray-500 dark:text-[#424242]">No related records</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
