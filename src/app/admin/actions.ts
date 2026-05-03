"use server";

import { requireAdminSupabase } from "@/lib/admin/supabase-session";
import { getProductImagesBucket } from "@/lib/storage/product-images";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type AdminActionState = { error?: string } | null;

export async function adminLoginAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!email || !password) {
    return { error: "Enter email and password." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    let hint = error.message;
    if (
      error.message.toLowerCase().includes("email not confirmed") ||
      (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "email_not_confirmed")
    ) {
      hint = `${error.message} — In Supabase: Authentication → Users → open this user → Confirm email, OR Authentication → Providers → Email → turn off “Confirm email” for testing.`;
    } else if (error.message === "Invalid login credentials") {
      hint = `${error.message}. Create this user in Supabase → Authentication → Users (Add user), or reset the password there. Passwords are never read from .env.`;
    }
    return { error: hint };
  }

  const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (allowed && user?.email?.trim().toLowerCase() !== allowed) {
    await supabase.auth.signOut();
    return {
      error: "This account is not permitted to access admin.",
    };
  }

  redirect("/admin/products");
}

export async function adminLogoutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

function assertHttpUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Affiliate link must be a valid URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Affiliate link must start with http or https.");
  }
}

function safeStorageFileName(name: string) {
  const base = name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 120);
  return base || "image";
}

async function uploadProductImage(
  supabase: Awaited<ReturnType<typeof requireAdminSupabase>>,
  productId: string,
  file: File,
) {
  if (!file || file.size === 0) return null;
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5MB or smaller.");
  }

  const bucket = getProductImagesBucket();
  const path = `${productId}/${Date.now()}-${safeStorageFileName(file.name)}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: file.type || undefined,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  return path;
}

async function removeProductImageIfAny(
  supabase: Awaited<ReturnType<typeof requireAdminSupabase>>,
  imagePath: string | null,
) {
  if (!imagePath) return;
  await supabase.storage.from(getProductImagesBucket()).remove([imagePath]);
}

export async function createProductAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const supabase = await requireAdminSupabase();

  const title = formData.get("title")?.toString().trim();
  const description = formData.get("description")?.toString().trim() || null;
  const affiliate_link = formData.get("affiliate_link")?.toString().trim();
  const price_label = formData.get("price_label")?.toString().trim() || null;
  const image = formData.get("image");

  if (!title || !affiliate_link) {
    return { error: "Title and affiliate link are required." };
  }

  try {
    assertHttpUrl(affiliate_link);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Invalid URL." };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("products")
    .insert({
      title,
      description,
      affiliate_link,
      price_label,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return { error: insertError?.message ?? "Could not create product." };
  }

  const productId = inserted.id as string;

  try {
    if (image instanceof File && image.size > 0) {
      const imagePath = await uploadProductImage(supabase, productId, image);
      if (imagePath) {
        const { error: updateError } = await supabase
          .from("products")
          .update({ image_path: imagePath })
          .eq("id", productId);
        if (updateError) {
          await removeProductImageIfAny(supabase, imagePath);
          await supabase.from("products").delete().eq("id", productId);
          return { error: updateError.message };
        }
      }
    }
  } catch (e) {
    await supabase.from("products").delete().eq("id", productId);
    return { error: e instanceof Error ? e.message : "Upload failed." };
  }

  revalidatePath("/");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProductAction(
  productId: string,
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const supabase = await requireAdminSupabase();

  const title = formData.get("title")?.toString().trim();
  const description = formData.get("description")?.toString().trim() || null;
  const affiliate_link = formData.get("affiliate_link")?.toString().trim();
  const price_label = formData.get("price_label")?.toString().trim() || null;
  const image = formData.get("image");
  const removeImage = formData.get("remove_image")?.toString() === "1";

  if (!title || !affiliate_link) {
    return { error: "Title and affiliate link are required." };
  }

  try {
    assertHttpUrl(affiliate_link);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Invalid URL." };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("products")
    .select("id, image_path")
    .eq("id", productId)
    .single();

  if (fetchError || !existing) {
    return { error: "Product not found." };
  }

  const originalPath = existing.image_path as string | null;
  let nextImagePath: string | null = originalPath;

  try {
    if (removeImage && originalPath) {
      await removeProductImageIfAny(supabase, originalPath);
      nextImagePath = null;
    }

    if (image instanceof File && image.size > 0) {
      const pathToReplace = removeImage ? null : originalPath;
      if (pathToReplace) {
        await removeProductImageIfAny(supabase, pathToReplace);
      }
      nextImagePath = await uploadProductImage(supabase, productId, image);
    }

    const { error: updateError } = await supabase
      .from("products")
      .update({
        title,
        description,
        affiliate_link,
        price_label,
        image_path: nextImagePath,
      })
      .eq("id", productId);

    if (updateError) {
      return { error: updateError.message };
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Update failed." };
  }

  revalidatePath("/");
  revalidatePath(`/products/${productId}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductFormAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const supabase = await requireAdminSupabase();

  const productId = formData.get("product_id")?.toString();
  if (!productId) {
    return { error: "Missing product." };
  }

  const { data: existing } = await supabase
    .from("products")
    .select("image_path")
    .eq("id", productId)
    .single();

  if (existing?.image_path) {
    await removeProductImageIfAny(supabase, existing.image_path as string);
  }

  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}
