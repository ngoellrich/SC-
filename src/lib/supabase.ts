import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-side Supabase client with service role key for file operations
// This bypasses RLS — all authorization is handled at the application layer
let _serverClient: SupabaseClient | undefined;

export function getSupabaseServer(): SupabaseClient {
  if (!_serverClient) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key || url.includes("REPLACE_ME")) {
      throw new Error(
        "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
      );
    }

    _serverClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return _serverClient;
}

// Storage bucket name for CRM documents
export const DOCUMENTS_BUCKET = "documents";

// Build the storage path: companyId/accountId/filename
export function buildStoragePath(
  companyId: string,
  accountId: string,
  filename: string
): string {
  // Sanitize filename but keep extension
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const timestamp = Date.now();
  return `${companyId}/${accountId}/${timestamp}_${safe}`;
}

// Get a signed URL for downloading/viewing a file (1 hour expiry)
export async function getSignedUrl(path: string): Promise<string | null> {
  const supabase = getSupabaseServer();
  const { data, error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
