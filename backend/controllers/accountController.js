const accounts = require("../services/accounts");
const { logActivity } = require("../services/activity");

// Shows problems the person can fix, and hides everything else.
const handle = (action) => async (req, res) => {
  try {
    await action(req, res);
  } catch (error) {
    if (error instanceof accounts.AccountError) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Account request failed:", error.message);
    res.status(500).json({ message: "Something went wrong. Please try again." });
  }
};

// Stops the last admin from locking everyone out by accident.
const findOtherAccount = (req) => {
  if (req.params.id === req.user.id) {
    throw new accounts.AccountError("Ask another admin to change your own account.");
  }
  return accounts.getAccount(req.params.id);
};

const getAccounts = handle(async (req, res) => {
  res.json(await accounts.listAccounts());
});

const addAccount = handle(async (req, res) => {
  const { name, role, password } = req.body || {};
  const email = accounts.checkEmail(req.body?.email);
  const existing = await accounts.findByEmail(email);
  if (existing?.app_metadata?.manna_access === true) {
    throw new accounts.AccountError("This email already has an account.", 409);
  }

  const user = await accounts.grantAccess({ email, name, role, password }, existing);
  await logActivity(req.user, {
    action: "added",
    itemType: "account",
    itemId: user.id,
    summary: user.email,
    details: { Role: role },
  });
  res.status(201).json(accounts.toAccount(user));
});

const changeAccount = handle(async (req, res) => {
  const before = accounts.toAccount(await findOtherAccount(req));
  const { name, role, password } = req.body || {};
  const user = await accounts.updateAccount({ id: before.id }, { name, role, password });
  const after = accounts.toAccount(user);

  const details = {
    ...(before.name !== after.name && {
      Name: { from: before.name || null, to: after.name || null },
    }),
    ...(before.role !== after.role && { Role: { from: before.role, to: after.role } }),
    ...(password && { Password: "changed" }),
  };
  if (Object.keys(details).length > 0) {
    await logActivity(req.user, {
      action: "changed",
      itemType: "account",
      itemId: user.id,
      summary: user.email,
      details,
    });
  }
  res.json(after);
});

const removeAccount = handle(async (req, res) => {
  const user = await findOtherAccount(req);
  await accounts.removeAccess(user);
  await logActivity(req.user, {
    action: "removed",
    itemType: "account",
    itemId: user.id,
    summary: user.email,
  });
  res.json({ message: "Account removed" });
});

module.exports = { getAccounts, addAccount, changeAccount, removeAccount };
