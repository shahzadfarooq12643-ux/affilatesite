import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Upload a file to a Storage bucket. Configure buckets and RLS policies in the Supabase dashboard.
 * @see https://supabase.com/docs/guides/storage
 */
export async function uploadToBucket(
  client: SupabaseClient,
  bucket: string,
  path: string,
  body: File | Blob | ArrayBuffer,
  options?: { upsert?: boolean; contentType?: string },
) {
  return client.storage.from(bucket).upload(path, body, {
    upsert: options?.upsert ?? false,
    contentType: options?.contentType,
  });
}

export function getPublicUrl(client: SupabaseClient, bucket: string, path: string) {
  return client.storage.from(bucket).getPublicUrl(path);
}
