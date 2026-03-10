"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { getSupabaseServer, DOCUMENTS_BUCKET, buildStoragePath } from "@/lib/supabase";

// For now, use the seed company. Replace with auth-based company lookup.
const SEED_COMPANY_SLUG = "solarconnect-demo";

async function getCompanyId(): Promise<string> {
  const company = await db.company.findFirst({
    where: { slug: SEED_COMPANY_SLUG },
    select: { id: true },
  });
  if (!company) throw new Error("No company found. Run the seed script.");
  return company.id;
}

// ── Upload Document ──────────────────────

const uploadSchema = z.object({
  accountId: z.string().min(1),
  projectId: z.string().optional(),
  name: z.string().min(1),
  type: z.enum([
    "AHJ_PERMIT",
    "INTERCONNECTION_APP",
    "NET_METERING_APP",
    "UTILITY_APPROVAL",
    "INSPECTION_CERT",
    "PTO_LETTER",
    "CONTRACT",
    "PROPOSAL_PDF",
    "SITE_PHOTO",
    "OTHER",
  ]),
  notes: z.string().optional(),
});

export async function uploadDocument(formData: FormData) {
  const file = formData.get("file") as File | null;
  if (!file) return { error: "No file provided" };

  const parsed = uploadSchema.safeParse({
    accountId: formData.get("accountId"),
    projectId: formData.get("projectId") || undefined,
    name: formData.get("name") || file.name,
    type: formData.get("type") || "OTHER",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  }

  const companyId = await getCompanyId();
  const { accountId, projectId, name, type, notes } = parsed.data;

  // Verify the account exists and belongs to this company
  const account = await db.account.findFirst({
    where: { id: accountId, companyId },
    select: { id: true },
  });
  if (!account) {
    return { error: "Account not found or does not belong to this company" };
  }

  // Upload to Supabase Storage
  const supabase = getSupabaseServer();
  const storagePath = buildStoragePath(companyId, accountId, file.name);
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: `Upload failed: ${uploadError.message}` };
  }

  // Create DB record
  const document = await db.document.create({
    data: {
      companyId,
      accountId,
      projectId: projectId || null,
      type: type as any,
      status: "NOT_STARTED",
      name,
      fileUrl: storagePath,
      fileSize: file.size,
      mimeType: file.type,
      notes: notes || null,
    },
  });

  return { data: { id: document.id, name: document.name } };
}

// ── Delete Document ──────────────────────

export async function deleteDocument(documentId: string) {
  const companyId = await getCompanyId();

  const doc = await db.document.findFirst({
    where: { id: documentId, companyId },
  });

  if (!doc) return { error: "Document not found" };

  // Delete from Supabase Storage
  if (doc.fileUrl) {
    const supabase = getSupabaseServer();
    await supabase.storage.from(DOCUMENTS_BUCKET).remove([doc.fileUrl]);
  }

  // Delete DB record
  await db.document.delete({ where: { id: documentId } });

  return { data: { id: documentId } };
}

// ── Update Document Status ──────────────

const updateStatusSchema = z.object({
  documentId: z.string().min(1),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "SUBMITTED", "APPROVED", "REJECTED"]),
});

export async function updateDocumentStatus(
  documentId: string,
  status: z.infer<typeof updateStatusSchema>["status"]
) {
  const companyId = await getCompanyId();

  const doc = await db.document.findFirst({
    where: { id: documentId, companyId },
  });

  if (!doc) return { error: "Document not found" };

  const updateData: Record<string, any> = { status };
  if (status === "SUBMITTED") updateData.submittedAt = new Date();
  if (status === "APPROVED") updateData.approvedAt = new Date();

  await db.document.update({
    where: { id: documentId },
    data: updateData,
  });

  return { data: { id: documentId, status } };
}

// ── Get Download URL ──────────────────────

export async function getDocumentDownloadUrl(documentId: string) {
  const companyId = await getCompanyId();

  const doc = await db.document.findFirst({
    where: { id: documentId, companyId },
    select: { fileUrl: true },
  });

  if (!doc) return { error: "Document not found" };
  if (!doc.fileUrl) return { error: "No file attached to this document" };

  const supabase = getSupabaseServer();
  const { data, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(doc.fileUrl, 3600);

  if (error || !data?.signedUrl) {
    return { error: "Failed to generate download link" };
  }

  return { data: { url: data.signedUrl } };
}
