// Vercel sets this to the public address of the app, without https://.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const publicUrl = productionHost && `https://${productionHost}`;

// Addresses the browser uses. The first frontend address is the main one.
const frontendUrls = (
  process.env.FRONTEND_URL || publicUrl || "http://localhost:5173"
)
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""));

const backendUrl = (
  process.env.BACKEND_URL ||
  publicUrl ||
  `http://localhost:${process.env.PORT || 5000}`
).replace(/\/$/, "");

module.exports = { frontendUrls, backendUrl };
