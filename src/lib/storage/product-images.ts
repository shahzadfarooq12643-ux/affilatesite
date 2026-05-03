/**
 * Supabase Storage — public product images.
 *
 * Configure either:
 * - NEXT_PUBLIC_BUCKET_URL, BUCKET_URL, or Bucket_URL (full base; trailing slash OK), e.g.
 *   https://YOUR_REF.supabase.co/storage/v1/object/public/MYBUCKET
 * - Or NEXT_PUBLIC_SUPABASE_URL + bucket name via NEXT_PUBLIC_STORAGE_BUCKET / SUPABASE_STORAGE_BUCKET
 */

function trimTrailingSlash(url: string) {
  return url.replace(/\/+$/, "");
}

function explicitBucketBaseFromEnv(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_BUCKET_URL?.trim() ||
    process.env.BUCKET_URL?.trim() ||
    process.env.Bucket_URL?.trim()
  );
}

/** Parses bucket id from .../object/public/BUCKET_NAME */
function bucketFromPublicObjectUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    const parts = u.pathname.split("/").filter(Boolean);
    const publicIdx = parts.lastIndexOf("public");
    if (publicIdx >= 0 && parts[publicIdx + 1]) {
      return parts[publicIdx + 1];
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Bucket id used with supabase.storage.from(...) for uploads/removals. */
export function getProductImagesBucket(): string {
  const named =
    process.env.NEXT_PUBLIC_STORAGE_BUCKET?.trim() ||
    process.env.SUPABASE_STORAGE_BUCKET?.trim();
  if (named) return named;

  const baseUrl = explicitBucketBaseFromEnv();
  if (baseUrl) {
    const parsed = bucketFromPublicObjectUrl(baseUrl);
    if (parsed) return parsed;
  }

  return "MYBUCKET";
}

/** Public URL prefix for objects (no trailing slash). */
export function getStoragePublicBaseUrl(): string | null {
  const explicit = explicitBucketBaseFromEnv();
  if (explicit) {
    return trimTrailingSlash(explicit);
  }

  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabase) return null;

  const bucket = getProductImagesBucket();
  return `${trimTrailingSlash(supabase)}/storage/v1/object/public/${bucket}`;
}

export function publicProductImageUrl(imagePath: string | null | undefined): string | null {
  if (!imagePath) return null;
  const base = getStoragePublicBaseUrl();
  if (!base) return null;
  const cleanPath = imagePath.replace(/^\/+/, "");
  return `${base}/${cleanPath}`;
}
