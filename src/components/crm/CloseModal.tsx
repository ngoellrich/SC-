"use client";

import { useState } from "react";
import { X, Trophy, XCircle, ChevronDown, AlertCircle } from "lucide-react";
import type { SerializedAccount, CloseOutcome, LostReason } from "@/lib/crm-data";
import { LOST_REASONS, accountFullName, accountAddress } from "@/lib/crm-data";

interface CloseModalProps {
  type: "lead" | "opportunity";
  account: SerializedAccount;
  onClose: () => void;
  onSubmit: (outcome: CloseOutcome, lostReason?: LostReason, notes?: string) => void;
}

const REQUIRED_FIELDS: { key: keyof SerializedAccount; label: string }[] = [
  { key: "firstName", label: "First Name" },
  { key: "lastName", label: "Last Name" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "addressLine1", label: "Address" },
];

export default function CloseModal({ type, account, onClose, onSubmit }: CloseModalProps) {
  const [step, setStep] = useState<"choose" | "won" | "lost">("choose");
  const [lostReason, setLostReason] = useState<LostReason | "">("");
  const [notes, setNotes] = useState("");

  const missingFields = REQUIRED_FIELDS.filter(
    (f) => !account[f.key] || String(account[f.key]).trim() === ""
  );

  const entityLabel = type === "lead" ? "Lead" : "Opportunity";
  const convertsTo = type === "lead" ? "an Opportunity" : "a Project";

  const handleWonSubmit = () => {
    if (missingFields.length > 0) return;
    onSubmit("won");
  };

  const handleLostSubmit = () => {
    if (!lostReason) return;
    onSubmit("lost", lostReason as LostReason, notes);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#161B22] rounded-3xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white font-[family-name:var(--font-heading)]">
            Close {entityLabel}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="px-6 text-sm text-gray-500 mb-4">
          {accountFullName(account)} &middot; {accountAddress(account)}
        </p>

        {/* Choose outcome */}
        {step === "choose" && (
          <div className="px-6 pb-6 space-y-3">
            <button
              onClick={() => setStep("won")}
              className="w-full flex items-center gap-3 p-4 rounded-2xl border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 hover:border-green-400 dark:hover:border-green-600 transition-colors text-left"
            >
              <Trophy className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-700 dark:text-green-400">Closed Won</p>
                <p className="text-xs text-green-600/70 dark:text-green-500/70 mt-0.5">
                  Convert this {entityLabel.toLowerCase()} to {convertsTo}
                </p>
              </div>
            </button>

            <button
              onClick={() => setStep("lost")}
              className="w-full flex items-center gap-3 p-4 rounded-2xl border-2 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 hover:border-red-400 dark:hover:border-red-600 transition-colors text-left"
            >
              <XCircle className="w-6 h-6 text-red-500" />
              <div>
                <p className="font-semibold text-red-600 dark:text-red-400">Closed Lost</p>
                <p className="text-xs text-red-500/70 dark:text-red-400/70 mt-0.5">
                  Mark as lost and record the reason
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Won — check required fields */}
        {step === "won" && (
          <div className="px-6 pb-6">
            {missingFields.length > 0 ? (
              <>
                <div className="flex items-center gap-2 mb-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    The following required fields must be filled before closing as won:
                  </p>
                </div>
                <div className="space-y-2 mb-4">
                  {REQUIRED_FIELDS.map((f) => {
                    const val = account[f.key] as string | null;
                    const missing = !val || val.trim() === "";
                    return (
                      <div
                        key={f.key}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm ${
                          missing
                            ? "bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700"
                            : "bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-[#30363D]"
                        }`}
                      >
                        <span className={missing ? "text-red-600 dark:text-red-400 font-medium" : "text-gray-600 dark:text-gray-400"}>
                          {f.label}
                        </span>
                        <span className={missing ? "text-red-400 text-xs italic" : "text-gray-700 dark:text-gray-300 text-xs"}>
                          {missing ? "Required" : val}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={() => setStep("choose")}
                  className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  Go Back
                </button>
              </>
            ) : (
              <>
                <div className="p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-green-600" />
                    <p className="font-semibold text-green-700 dark:text-green-400">Ready to convert</p>
                  </div>
                  <p className="text-sm text-green-600/80 dark:text-green-500/70">
                    This {entityLabel.toLowerCase()} will be converted to {convertsTo}. All account data, files, and outreach history will be preserved.
                  </p>
                </div>

                <div className="space-y-2 mb-4">
                  {REQUIRED_FIELDS.map((f) => (
                    <div
                      key={f.key}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-[#30363D] text-sm"
                    >
                      <span className="text-gray-500">{f.label}</span>
                      <span className="text-gray-700 dark:text-gray-300 text-xs">{account[f.key] as string}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep("choose")}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleWonSubmit}
                    className="flex-1 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors"
                  >
                    Confirm & Convert
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Lost — reason + notes */}
        {step === "lost" && (
          <div className="px-6 pb-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
                Reason for Loss <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value as LostReason)}
                  className={`w-full appearance-none border rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-red-400/40 focus:border-red-400 ${
                    lostReason === ""
                      ? "border-red-300 dark:border-red-700"
                      : "border-gray-200 dark:border-[#30363D]"
                  }`}
                >
                  <option value="">Select a reason...</option>
                  {LOST_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1.5">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional context..."
                rows={3}
                className="w-full border border-gray-200 dark:border-[#30363D] rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-400/40 focus:border-red-400 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("choose")}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-[#30363D] text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5"
              >
                Back
              </button>
              <button
                onClick={handleLostSubmit}
                disabled={!lostReason}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Mark as Lost
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
