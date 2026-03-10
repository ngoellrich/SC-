"use client";

import { useState, useRef } from "react";
import { Upload, X, FileText, Loader2, ChevronDown } from "lucide-react";
import { uploadDocument } from "@/lib/document-actions";

const DOC_TYPES = [
  { value: "PROPOSAL_PDF", label: "Proposal" },
  { value: "CONTRACT", label: "Contract" },
  { value: "SITE_PHOTO", label: "Site Photo" },
  { value: "AHJ_PERMIT", label: "AHJ Permit" },
  { value: "INTERCONNECTION_APP", label: "Interconnection App" },
  { value: "NET_METERING_APP", label: "Net Metering App" },
  { value: "UTILITY_APPROVAL", label: "Utility Approval" },
  { value: "INSPECTION_CERT", label: "Inspection Certificate" },
  { value: "PTO_LETTER", label: "PTO Letter" },
  { value: "OTHER", label: "Other" },
];

interface DocumentUploaderProps {
  accountId: string;
  projectId?: string;
  onUploaded: () => void;
}

export default function DocumentUploader({ accountId, projectId, onUploaded }: DocumentUploaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState("OTHER");
  const [docName, setDocName] = useState("");
  const [notes, setNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    if (!docName) setDocName(f.name.replace(/\.[^.]+$/, ""));
    setError(null);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    setFile(f);
    if (!docName) setDocName(f.name.replace(/\.[^.]+$/, ""));
    setError(null);
  }

  async function handleSubmit() {
    if (!file) { setError("Please select a file"); return; }
    if (!docName.trim()) { setError("Please enter a document name"); return; }

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("accountId", accountId);
    if (projectId) formData.append("projectId", projectId);
    formData.append("name", docName.trim());
    formData.append("type", docType);
    if (notes.trim()) formData.append("notes", notes.trim());

    const result = await uploadDocument(formData);
    setUploading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setFile(null);
      setDocName("");
      setNotes("");
      setDocType("OTHER");
      setIsOpen(false);
      onUploaded();
    }
  }

  function reset() {
    setFile(null);
    setDocName("");
    setNotes("");
    setDocType("OTHER");
    setError(null);
    setIsOpen(false);
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-white/[0.12] text-[#616161] hover:text-white hover:border-white/20 text-xs transition-colors w-full justify-center"
      >
        <Upload className="w-3.5 h-3.5" />
        Upload document
      </button>
    );
  }

  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-[#E0E0E0] flex items-center gap-2">
          <Upload className="w-4 h-4 text-[#2E7D32]" />
          Upload Document
        </p>
        <button onClick={reset} className="text-[#616161] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
          file
            ? "border-[#2E7D32]/40 bg-[#2E7D32]/5"
            : "border-white/[0.08] hover:border-white/20"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.heic,.csv,.xlsx"
        />
        {file ? (
          <div className="flex items-center gap-2 justify-center">
            <FileText className="w-4 h-4 text-[#2E7D32]" />
            <span className="text-xs text-[#E0E0E0]">{file.name}</span>
            <span className="text-[10px] text-[#616161]">
              ({(file.size / 1024).toFixed(0)} KB)
            </span>
          </div>
        ) : (
          <div>
            <Upload className="w-5 h-5 text-[#424242] mx-auto mb-1" />
            <p className="text-xs text-[#616161]">Drop a file here or click to browse</p>
            <p className="text-[10px] text-[#424242] mt-0.5">PDF, images, docs up to 50MB</p>
          </div>
        )}
      </div>

      {/* Document name */}
      <input
        value={docName}
        onChange={(e) => setDocName(e.target.value)}
        placeholder="Document name"
        className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-[#424242] px-3 py-2 focus:outline-none focus:border-[#2E7D32]/40"
      />

      {/* Type selector */}
      <div className="relative">
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          className="w-full appearance-none rounded-lg bg-white/[0.04] border border-white/[0.08] text-[#E0E0E0] text-sm px-3 py-2 pr-8 focus:outline-none focus:border-[#2E7D32]/40"
        >
          {DOC_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#616161] pointer-events-none" />
      </div>

      {/* Notes */}
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes (optional)"
        rows={2}
        className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-[#424242] p-3 focus:outline-none focus:border-[#2E7D32]/40 resize-none"
      />

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 bg-red-400/10 rounded-lg px-3 py-2">{error}</p>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={uploading || !file}
        className="w-full flex items-center gap-2 justify-center px-4 py-2.5 rounded-lg bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#1B5E20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {uploading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="w-3.5 h-3.5" />
            Upload
          </>
        )}
      </button>
    </div>
  );
}
