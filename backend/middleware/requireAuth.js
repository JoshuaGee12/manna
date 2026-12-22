const supabase = require("../config/supabase");
const createAuthClient = require("../config/supabaseAuth");
const {
  readSession,
  setSession,
  clearSession,
  hasAccess,
} = require("../utils/session");

// A page sends several requests at once, and some still carry the old cookie just
// after it was renewed. A refresh token works only once, so those requests share
// the same result for a short time.
const REUSE_MS = 10 * 1000;
const refreshes = new Map();

const refreshSession = (refreshToken) => {
  if (!refreshes.has(refreshToken)) {
    const forget = () => refreshes.delete(refreshToken);
    const refresh = createAuthClient()
      .auth.refreshSession({ refresh_token: refreshToken })
      .then((result) => {
        if (result.error) forget();
        else setTimeout(forget, REUSE_MS).unref();
        return result;
      })
      .catch((error) => {
        forget();
        throw error;
      });
    refreshes.set(refreshToken, refresh);
  }
  return refreshes.get(refreshToken);
};

// Supabase being unreachable must not look like a rejected login.
const isOutage = (error) =>
  Boolean(error) && (!error.status || error.status >= 500 || error.status === 429);

const requireAuth = async (req, res, next) => {
  const { accessToken, refreshToken } = readSession(req);
  let user = null;
  let error = null;

  if (accessToken) {
    const result = await supabase.auth.getUser(accessToken);
    user = result.data.user;
    error = result.error;
  }

  if (!user && !isOutage(error) && refreshToken) {
    const result = await refreshSession(refreshToken);
    user = result.data.user;
    error = result.error;
    if (user && hasAccess(user)) setSession(res, result.data.session);
  }

  if (user && hasAccess(user)) {
    req.user = user;
    return next();
  }

  if (!user && isOutage(error)) {
    return res
      .status(503)
      .json({ message: "Could not check your login. Please try again." });
  }

  clearSession(res);
  res.status(401).json({ message: "Please sign in." });
};

module.exports = requireAuth;
