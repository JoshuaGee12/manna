const supabase = require("../config/supabase");
const createAuthClient = require("../config/supabaseAuth");
const {
  readSession,
  setSession,
  clearSession,
  hasAccess,
} = require("../utils/session");
const { getRole, getName } = require("../utils/roles");

const describeUser = (user) => ({
  email: user.email,
  name: getName(user),
  role: getRole(user),
});

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  const { data, error } = await createAuthClient().auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error?.status === 429) {
    return res
      .status(429)
      .json({ message: "Too many attempts. Please wait a few minutes." });
  }

  if (error && (!error.status || error.status >= 500)) {
    console.error("Login failed:", error.message);
    return res
      .status(503)
      .json({ message: "Could not sign in right now. Please try again." });
  }

  // Accounts without access get the same answer as a wrong password.
  if (error || !hasAccess(data.user)) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }

  setSession(res, data.session);
  res.json(describeUser(data.user));
};

const logout = async (req, res) => {
  const { accessToken } = readSession(req);

  if (accessToken) {
    const { error } = await supabase.auth.admin.signOut(accessToken, "local");
    if (error) console.error("Could not end the session:", error.message);
  }

  clearSession(res);
  res.json({ message: "Signed out" });
};

const getCurrentUser = (req, res) => {
  res.json(describeUser(req.user));
};

module.exports = { login, logout, getCurrentUser };
