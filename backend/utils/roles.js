// Roles live in app_metadata, which only the server can change.
const ROLES = ["admin", "editor", "viewer"];

// Accounts made before roles existed could edit records, so they stay editors.
const getRole = (user) => {
  const role = user.app_metadata?.manna_role;
  if (role === undefined || role === null) return "editor";
  return ROLES.includes(role) ? role : "viewer";
};

const getName = (user) => user.app_metadata?.manna_name || user.email;

module.exports = { ROLES, getRole, getName };
