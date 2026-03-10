"use client";

import { useState } from "react";
import {
  FileText,
  Download,
  Trash2,
  ChevronDown,
  Shield,
  FileCheck,
  FileImage,
  File,
  Loader2,
} from "lucide-react";
import { deleteDocument, updateDocumentStatus, getDocumentDownloadUrl } from "@/lib/document-actions";

export interface SerializedDocument {
  id: string;
  name: string;
  type: string;
  status: string;
  fileUrl: string | null;
  fileSize: number | null;
  mimeType: string | null;
  notes: string | null;
  createdAt: string;
  submittedAt: string | null;
  approvedAt: string | null;
}

const DOC_TYPE_LABELS: Record<string, string> = {
  AHJ_PERMIT: "AHJ Permit",
  INTERCONNECTION_APP: "Interconnection App",
  NET_METERING_APP: "Net Metering App",
  UTILITY_APPROVAL: "Utility Approval",
  INSPECTION_CERT: "Inspection Certificate",
  PTO_LETTER: "PTO Letter",
  CONTRACT: "Contract",
  PROPOSAL_PDF: "Proposal",
  SITE_PHOTO: "Site Photo",
  OTHER: "Other",
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  NOT_STARTED: { label: "Not Started", color: "#6B7280", bgColor: "#6B728015" },
  IN_PROGRESS: { label: "In Progress", color: "#E8A020", bgColor: "#E8A02015" },
  SUBMITTED: { label: "Submitted", color: "#3B82F6", bgColor: "#3B82F615" },
  APPROVED: { label: "Approved", color: "#16A34A", bgColor: "#16A34A15" },
  REJECTED: { label: "Rejected", color: "#DC2626", bgColor: "#DC262615" },
};

function docIcon(mimeType: string | null) {
  if (!mimeType) return FileText;
  if (mimeType.startsWith("image/")) return FileImage;
  if (mimeType.includes("pdf")) return FileCheck;
  return File;
}

function formatSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface DocumentListProps {
  documents: SerializedDocument[];
  onRefresh: () => void;
}

export default function DocumentList({ documents, onRefresh }: DocumentListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  async function handleDownload(docId: string) {
    setDownloadingId(docId);
    const result = await getDocumentDownloadUrl(docId);
    setDownloadingId(null);
    if (result.error) {
      alert(result.error);
    } else if (result.data) {
      window.open(result.data.url, "_blank");
    }
  }

  async function handleDelete(docId: string) {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    setDeletingId(docId);
    const result = await deleteDocument(docId);
    setDeletingId(null);
    if (result.error) {
      alert(result.error);
    } else {
      onRefresh();
    }
  }

  async function handleStatusChange(docId: string, newStatus: string) {
    setUpdatingId(docId);
    const result = await updateDocumentStatus(
      docId,
      newStatus as "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED" | "APPROVED" | "REJECTED"
    );
    setUpdatingId(null);
    if (result.error) {
      alert(result.error);
    } else {
      onRefresh();
    }
  }

  if (documents.length === 0) {
    return (
      <div className="p-6 text-center">
        <FileText className="w-8 h-8 text-[#424242] mx-auto mb-2" />
        <p className="text-[#616161] text-sm">No documents yet</p>
        <p className="text-[#424242] text-xs mt-1">Upload files using the form above</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => {
        const Icon = docIcon(doc.mimeType);
        const sc = STATUS_CONFIG[doc.status] || STATUS_CONFIG.NOT_STARTED;
        const isDeleting = deletingId === doc.id;
        const isUpdating = updatingId === doc.id;

        return (
          <div
            key={doc.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-[#616161]" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-[#E0E0E0] text-xs font-medium truncate">{doc.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[#616161] text-[11px]">
                  {DOC_TYPE_LABELS[doc.type] || doc.type}
                </span>
                {doc.fileSize && (
                  <span className="text-[#424242] text-[11px]">{formatSize(doc.fileSize)}</span>
                )}
                <span className="text-[#424242] text-[11px]">{formatDate(doc.createdAt)}</span>
              </div>
            </div>

            {/* Status selector */}
            <div className="relative">
              <select
                value={doc.status}
                onChange={(e) => handleStatusChange(doc.id, e.target.value)}
                disabled={isUpdating}
                className="appearance-none text-[10px] font-semibold px-2 py-1 rounded-md pr-5 cursor-pointer focus:outline-none border-0"
                style={{ backgroundColor: sc.bgColor, color: sc.color }}
              >
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                  <option key={key} value={key}>{cfg.label}</option>
                ))}
              </select>
              {isUpdating ? (
                <Loader2 className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 animate-spin" style={{ color: sc.color }} />
              ) : (
                <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" style={{ color: sc.color }} />
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {doc.fileUrl && (
                <button
                  onClick={() => handleDownload(doc.id)}
                  disabled={downloadingId === doc.id}
                  className="p-1.5 rounded-md hover:bg-white/[0.08] text-[#616161] hover:text-[#E0E0E0] transition-colors disabled:opacity-40"
                  title="Download"
                >
                  {downloadingId === doc.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
              <button
                onClick={() => handleDelete(doc.id)}
                disabled={isDeleting}
                className="p-1.5 rounded-md hover:bg-red-500/10 text-[#616161] hover:text-red-400 transition-colors disabled:opacity-40"
                title="Delete"
              >
                {isDeleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
