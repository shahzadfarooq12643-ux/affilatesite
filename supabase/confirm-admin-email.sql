-- Confirm admin login without opening mail or service_role on your PC.
-- Run once in Supabase → SQL Editor → Run.

UPDATE auth.users
SET
  email_confirmed_at = COALESCE(email_confirmed_at, timezone('utc'::text, now())),
  updated_at = timezone('utc'::text, now())
WHERE lower(email) = lower('shahzadfarooq12643@gmail.com');

-- Should show UPDATE 1. Then sign in at /admin/login.
