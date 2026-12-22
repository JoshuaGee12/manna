const { createClient } = require("@supabase/supabase-js");

// Signing in changes which user a client acts as. Always use a fresh client for
// it, so the shared one in supabase.js keeps its service role access.
const createAuthClient = (authOptions) =>
  createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false, ...authOptions } },
  );

module.exports = createAuthClient;
