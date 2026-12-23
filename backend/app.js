const express = require("express");
const cors = require("cors");
require("dotenv").config();
const categoryRoutes = require("./routes/categoryRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const reportRoutes = require("./routes/reportRoutes");
const supabase = require("./config/supabase");
const inchargeRoutes = require("./routes/inchargeRoutes");
const loanRoutes = require("./routes/loanRoutes");
const authRoutes = require("./routes/authRoutes");
const accountRoutes = require("./routes/accountRoutes");
const { getActivity } = require("./controllers/activityController");
const { getTrash, restoreTransaction } = require("./controllers/trashController");
const { getBudgets, saveBudget } = require("./controllers/budgetController");
const requireAuth = require("./middleware/requireAuth");
const { requireAdmin, blockViewerChanges } = require("./middleware/requireRole");
const { frontendUrls } = require("./config/urls");

const app = express();

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "same-origin",
  });
  next();
});

// Only the Manna frontend may call this API from a browser with a login.
app.use(cors({ origin: frontendUrls, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Manna API is running...");
});

app.use("/api/auth", authRoutes);

// Everything below needs a login.
app.use("/api", requireAuth);
app.use("/api", blockViewerChanges);

app.use("/api/accounts", requireAdmin, accountRoutes);
app.get("/api/activity", requireAdmin, getActivity);
app.get("/api/trash", requireAdmin, getTrash);
app.post("/api/trash/:id/restore", requireAdmin, restoreTransaction);

app.get("/api/budgets", getBudgets);
app.put("/api/budgets/:categoryId", saveBudget);

app.get("/api/test-supabase", async (req, res) => {
  const { data, error } = await supabase.from("transactions").select("*").limit(1);

  if (error) {
    return res.status(500).json({
      message: "Supabase connection failed",
      error: error.message,
    });
  }

  res.json({
    message: "Supabase connected successfully",
    data,
  });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/incharges", inchargeRoutes);
app.use("/api/loans", loanRoutes);

module.exports = app;
