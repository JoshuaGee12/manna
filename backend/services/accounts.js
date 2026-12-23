const supabase = require("../config/supabase");
const { hasAccess } = require("../utils/session");
const { ROLES, getRole, getName } = require("../utils/roles");

const MIN_PASSWORD = 10;

// Problems the person can fix. Their messages are safe to show.
class AccountError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const listUsers = async () => {
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 200) return users;
  }
};

const findByEmail = async (email) =>
  (await listUsers()).find((user) => user.email === email);

const toAccount = (user) => ({
  id: user.id,
  email: user.email,
  name: user.app_metadata?.manna_name || "",
  role: getRole(user),
  last_sign_in_at: user.last_sign_in_at || null,
});

const listAccounts = async () =>
  (await listUsers())
    .filter(hasAccess)
    .map(toAccount)
    .sort((a, b) => a.email.localeCompare(b.email));

const getAccount = async (id) => {
  const { data, error } = await supabase.auth.admin.getUserById(id);
  if (error && error.status !== 404) throw error;
  if (error || !hasAccess(data.user)) throw new AccountError("Account not found.", 404);
  return data.user;
};

// Transactions point to a profile to show who recorded them. Returns whether it
// worked, so a problem here never blocks the real work. The role is not copied:
// app_metadata is the only place that decides it.
const saveProfile = async (user) => {
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, full_name: getName(user) });
  if (error) console.error("Could not save the profile:", error.message);
  return !error;
};

const checkEmail = (value) => {
  const email = String(value || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AccountError("Enter a valid email.");
  return email;
};

const checkRole = (role) => {
  if (!ROLES.includes(role)) throw new AccountError("Choose a role.");
  return role;
};

const checkPassword = (password) => {
  if (password && (typeof password !== "string" || password.length < MIN_PASSWORD)) {
    throw new AccountError(`The password needs at least ${MIN_PASSWORD} characters.`);
  }
  return password || undefined;
};

const checkName = (name) => String(name || "").trim().slice(0, 80);

// Gives an email access to Manna, creating its account if needed. Without a
// password the person can only use Google.
const grantAccess = async ({ email, name, role, password }, existing) => {
  const details = {
    ...(checkPassword(password) && { password }),
    email_confirm: true,
    app_metadata: {
      manna_access: true,
      manna_role: checkRole(role),
      manna_name: checkName(name) || null,
    },
  };

  if (existing && !existing.email_confirmed_at && !password) {
    // A stranger may have signed up with this email and chosen its password.
    throw new AccountError("This email was never confirmed, so set a password for it.");
  }

  const { data, error } = existing
    ? await supabase.auth.admin.updateUserById(existing.id, details)
    : await supabase.auth.admin.createUser({ email: checkEmail(email), ...details });
  if (error) {
    if (error.code === "weak_password") throw new AccountError(error.message);
    throw error;
  }

  await saveProfile(data.user);
  return data.user;
};

const updateAccount = async (user, { name, role, password }) => {
  const { data, error } = await supabase.auth.admin.updateUserById(user.id, {
    ...(checkPassword(password) && { password }),
    app_metadata: { manna_role: checkRole(role), manna_name: checkName(name) || null },
  });
  if (error) {
    if (error.code === "weak_password") throw new AccountError(error.message);
    throw error;
  }

  await saveProfile(data.user);
  return data.user;
};

// Keeps the account so old records still show who made them. Every request
// checks access again, so this also ends open sessions.
const removeAccess = async (user) => {
  const { error } = await supabase.auth.admin.updateUserById(user.id, {
    app_metadata: { manna_access: false },
  });
  if (error) throw error;
};

module.exports = {
  MIN_PASSWORD,
  AccountError,
  checkEmail,
  findByEmail,
  getAccount,
  grantAccess,
  listAccounts,
  removeAccess,
  saveProfile,
  toAccount,
  updateAccount,
};
