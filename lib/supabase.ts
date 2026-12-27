import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Server-side database client, or null when the database isn't configured.
 * It uses the service role key, so it must never be imported by a client component
 * ("server-only" makes the build fail if it is).
 */
export function getDb() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}
