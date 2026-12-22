const createAuthClient = require("../config/supabaseAuth");
const { frontendUrls, backendUrl } = require("../config/urls");
const {
  setSession,
  hasAccess,
  readVerifier,
  setVerifier,
  clearVerifier,
} = require("../utils/session");

const STORAGE_KEY = "manna";
const VERIFIER_KEY = `${STORAGE_KEY}-code-verifier`;

// The library keeps a one-time secret between leaving for Google and coming
// back. Holding it in a cookie ties the login to the browser that started it.
const createGoogleClient = (store) =>
  createAuthClient({
    flowType: "pkce",
    detectSessionInUrl: false,
    persistSession: true,
    storageKey: STORAGE_KEY,
    storage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
      removeItem: (key) => void store.delete(key),
    },
  });

const failLogin = (res, reason) =>
  res.redirect(`${frontendUrls[0]}/?login_error=${reason}`);

const isGoogleEnabled = async () => {
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/settings`, {
    headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`);
  return (await response.json()).external?.google === true;
};

const getLoginOptions = async (req, res) => {
  try {
    res.json({ google: await isGoogleEnabled() });
  } catch (error) {
    console.error("Could not read login options:", error.message);
    res.json({ google: false });
  }
};

const startGoogleLogin = async (req, res) => {
  const store = new Map();
  const { data, error } = await createGoogleClient(store).auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${backendUrl}/api/auth/google/callback`,
      queryParams: { prompt: "select_account" },
      skipBrowserRedirect: true,
    },
  });

  if (error || !store.has(VERIFIER_KEY)) {
    console.error("Could not start Google login:", error?.message);
    return failLogin(res, "failed");
  }

  setVerifier(res, store.get(VERIFIER_KEY));
  res.redirect(data.url);
};

const finishGoogleLogin = async (req, res) => {
  const { code, error: oauthError, error_code: errorCode } = req.query;
  const verifier = readVerifier(req);
  clearVerifier(res);

  // Supabase refuses new people itself when sign-ups are turned off.
  if (errorCode === "signup_disabled") return failLogin(res, "not_approved");
  if (oauthError === "access_denied") return failLogin(res, "cancelled");
  if (typeof code !== "string" || !verifier) return failLogin(res, "failed");

  const store = new Map([[VERIFIER_KEY, verifier]]);
  const { data, error } =
    await createGoogleClient(store).auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Google login failed:", error.message);
    return failLogin(res, "failed");
  }
  if (!hasAccess(data.user)) return failLogin(res, "not_approved");

  setSession(res, data.session);
  res.redirect(`${frontendUrls[0]}/dashboard`);
};

module.exports = { getLoginOptions, startGoogleLogin, finishGoogleLogin };
