import { NextRequest, NextResponse } from "next/server";
import { getDocumentsByAccount, getDocumentsByProject } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get("accountId");
  const projectId = searchParams.get("projectId");

  if (!accountId && !projectId) {
    return NextResponse.json(
      { error: "accountId or projectId is required" },
      { status: 400 }
    );
  }

  try {
    const docs = accountId
      ? await getDocumentsByAccount(accountId)
      : await getDocumentsByProject(projectId!);

    const serialized = docs.map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
      status: d.status,
      fileUrl: d.fileUrl,
      fileSize: d.fileSize,
      mimeType: d.mimeType,
      notes: d.notes,
      createdAt: d.createdAt.toISOString(),
      submittedAt: d.submittedAt?.toISOString() ?? null,
      approvedAt: d.approvedAt?.toISOString() ?? null,
    }));

    return NextResponse.json(serialized);
  } catch (err) {
    console.error("Failed to fetch documents:", err);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}
