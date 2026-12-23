const supabase = require("../config/supabase");
const createAuthClient = require("../config/supabaseAuth");
const {
  readSession,
  setSession,
  clearSession,
  hasAccess,
} = require("../utils/session");
const { getRole, getName } = require("../utils/roles");
const { MIN_PASSWORD } = require("../services/accounts");
const { logActivity } = require("../services/activity");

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

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const { id, email } = req.user;

  if (typeof currentPassword !== "string" || !currentPassword) {
    return res.status(400).json({ message: "Enter your current password." });
  }
  if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD) {
    return res
      .status(400)
      .json({ message: `The new password needs at least ${MIN_PASSWORD} characters.` });
  }

  const signIn = (password) =>
    createAuthClient().auth.signInWithPassword({ email, password });

  const check = await signIn(currentPassword);
  if (check.error?.status === 429) {
    return res
      .status(429)
      .json({ message: "Too many attempts. Please wait a few minutes." });
  }
  if (check.error && (!check.error.status || check.error.status >= 500)) {
    return res
      .status(503)
      .json({ message: "Could not change the password right now. Please try again." });
  }
  if (check.error) {
    return res.status(400).json({
      message:
        "Your current password is incorrect. If you only use Google, ask an admin to set a password for you.",
    });
  }

  const { error } = await supabase.auth.admin.updateUserById(id, {
    password: newPassword,
  });
  if (error) {
    const isWeak = error.code === "weak_password";
    if (!isWeak) console.error("Password change failed:", error.message);
    return res.status(isWeak ? 400 : 500).json({
      message: isWeak ? error.message : "The password was not changed. Please try again.",
    });
  }

  await logActivity(req.user, {
    action: "changed",
    itemType: "account",
    itemId: id,
    summary: email,
    details: { Password: "changed" },
  });

  // Supabase signs the account out everywhere, so start a new session here.
  const { data } = await signIn(newPassword);
  if (data.session) setSession(res, data.session);
  res.json({ message: "Password changed" });
};

module.exports = { login, logout, getCurrentUser, changePassword };
