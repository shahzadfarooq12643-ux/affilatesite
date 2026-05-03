/**
 * One-time: create or reset the Supabase Auth admin user (auth.users — not public tables).
 *
 * Prerequisite:
 *   1. Run supabase/schema.sql in the SQL Editor (products + storage policies).
 *   2. In Supabase Dashboard → Settings → API, copy the secret "service_role" key.
 *   3. Add to .env.local: SUPABASE_SERVICE_ROLE_KEY=...   (remove after seeding if you prefer)
 *
 * Usage (PowerShell — quotes matter):
 *   npm run seed:admin -- shahzadfarooq12643@gmail.com "YourPasswordHere"
 *
 * Or rely on ADMIN_EMAIL in .env.local and pass only password:
 *   npm run seed:admin -- --password "YourPasswordHere"
 */

const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

function parseEnvLocal() {
  const envPath = path.resolve(__dirname, "..", ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("Missing .env.local at project root.");
    process.exit(1);
  }
  const env = {};
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const s = line.trim();
    if (!s || s.startsWith("#")) continue;
    const i = s.indexOf("=");
    if (i === -1) continue;
    const key = s.slice(0, i).trim();
    let val = s.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

async function findUserByEmail(supabase, email) {
  const target = email.toLowerCase();
  let page = 1;
  const perPage = 200;

  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const u = data.users.find((x) => x.email?.toLowerCase() === target);
    if (u) return u;
    if (!data.users.length || data.users.length < perPage) return null;
    page += 1;
    if (page > 100) return null;
  }
}

async function main() {
  const env = parseEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY;

  const argv = process.argv.slice(2);
  let email;
  let password;

  if (argv[0] === "--password" && argv[1]) {
    email = env.ADMIN_EMAIL?.trim();
    password = argv[1];
  } else if (argv.length >= 2) {
    email = argv[0]?.trim();
    password = argv[1];
  }

  if (!url || !serviceRole || serviceRole.length < 10) {
    console.error(
      "\nMissing SUPABASE_SERVICE_ROLE_KEY in .env.local (Dashboard → Settings → API → service_role secret).\n" +
        "The publishable/anon key cannot create users. Paste service_role only for this script, then you can remove it.\n",
    );
    process.exit(1);
  }

  if (!email || !password) {
    console.error(
      "\nUsage:\n" +
        '  npm run seed:admin -- you@email.com "your-password"\n' +
        '  npm run seed:admin -- --password "your-password"   (uses ADMIN_EMAIL from .env.local)\n',
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: created, error: createErr } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (!createErr && created?.user) {
    console.log("Created Auth user:", created.user.email);
    return;
  }

  const msg = createErr?.message ?? "";
  const duplicate =
    msg.toLowerCase().includes("already") ||
    msg.toLowerCase().includes("registered") ||
    createErr?.status === 422;

  if (!duplicate) {
    console.error(createErr);
    process.exit(1);
  }

  const existing = await findUserByEmail(supabase, email);
  if (!existing) {
    console.error("Could not create user and could not find existing user:", createErr);
    process.exit(1);
  }

  const { error: updateErr } = await supabase.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true,
  });

  if (updateErr) {
    console.error(updateErr);
    process.exit(1);
  }

  console.log("Updated password and confirmed email for:", email);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
