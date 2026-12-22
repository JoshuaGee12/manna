const ACCESS_COOKIE = "manna_access";
const REFRESH_COOKIE = "manna_refresh";
const VERIFIER_COOKIE = "manna_google";
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const VERIFIER_MAX_AGE = 10 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/api",
});

const readCookie = (req, name) => {
  const pair = (req.headers.cookie || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  try {
    return pair ? decodeURIComponent(pair.slice(name.length + 1)) : null;
  } catch {
    return null;
  }
};

const readSession = (req) => ({
  accessToken: readCookie(req, ACCESS_COOKIE),
  refreshToken: readCookie(req, REFRESH_COOKIE),
});

const setSession = (res, session) => {
  res.cookie(ACCESS_COOKIE, session.access_token, {
    ...cookieOptions(),
    maxAge: session.expires_in * 1000,
  });
  res.cookie(REFRESH_COOKIE, session.refresh_token, {
    ...cookieOptions(),
    maxAge: REFRESH_MAX_AGE,
  });
};

const clearSession = (res) => {
  res.clearCookie(ACCESS_COOKIE, cookieOptions());
  res.clearCookie(REFRESH_COOKIE, cookieOptions());
};

const readVerifier = (req) => readCookie(req, VERIFIER_COOKIE);

const setVerifier = (res, verifier) =>
  res.cookie(VERIFIER_COOKIE, verifier, {
    ...cookieOptions(),
    maxAge: VERIFIER_MAX_AGE,
  });

const clearVerifier = (res) => res.clearCookie(VERIFIER_COOKIE, cookieOptions());

// Anyone can sign up to a Supabase project by default, so a valid account is not
// enough. Only the server can set app_metadata; see scripts/create-user.js.
const hasAccess = (user) => user?.app_metadata?.manna_access === true;

module.exports = {
  readSession,
  setSession,
  clearSession,
  readVerifier,
  setVerifier,
  clearVerifier,
  hasAccess,
};
