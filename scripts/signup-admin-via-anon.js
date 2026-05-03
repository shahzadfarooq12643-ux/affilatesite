/**
 * Try creating an Auth user using only the anon/publishable key (signUp).
 * Works if Dashboard → Authentication → Providers → Email → "Enable signup" is on
 * and email confirmation is off (or you confirm the email).
 *
 * Usage:
 *   node scripts/signup-admin-via-anon.js "email@example.com" "password"
 */

const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

function parseEnvLocal() {
  const envPath = path.resolve(__dirname, "..", ".env.local");
  const env = {};
  if (!fs.existsSync(envPath)) return env;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const s = line.trim();
    if (!s || s.startsWith("#")) continue;
    const i = s.indexOf("=");
    if (i === -1) continue;
    let val = s.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    env[s.slice(0, i).trim()] = val;
  }
  return env;
}

async function main() {
  const env = parseEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  const email = process.argv[2]?.trim();
  const password = process.argv[3];

  if (!url || !key) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or publishable/anon key in .env.local");
    process.exit(1);
  }
  if (!email || !password) {
    console.error('Usage: node scripts/signup-admin-via-anon.js "email@example.com" "password"');
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: undefined },
  });

  if (error) {
    console.error("signUp error:", error.message);
    if (
      error.message.toLowerCase().includes("already registered") ||
      error.message.toLowerCase().includes("user already")
    ) {
      console.error(
        "\nUser may already exist — open Supabase → Authentication → Users, reset password, or fix password mismatch.",
      );
    }
    process.exit(1);
  }

  console.log("signUp response:", data.user?.email ?? "(no user)", data.session ? "session OK" : "no session (check email confirm settings)");

  if (!data.session && data.user) {
    console.log(
      "\nAccount created but no session — likely 'Confirm email' is enabled. In Supabase: Authentication → Providers → Email → disable confirm for testing, or confirm the inbox.",
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
