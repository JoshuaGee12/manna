const { getRole } = require("../utils/roles");

const requireAdmin = (req, res, next) => {
  if (getRole(req.user) === "admin") return next();
  res.status(403).json({ message: "Only an admin can do this." });
};

// Viewers may read everything here but change nothing.
const blockViewerChanges = (req, res, next) => {
  if (["GET", "HEAD"].includes(req.method)) return next();
  if (["admin", "editor"].includes(getRole(req.user))) return next();
  res.status(403).json({ message: "Your account can only view records." });
};

module.exports = { requireAdmin, blockViewerChanges };
