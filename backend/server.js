const express = require("express");
const cors = require("cors");
require("dotenv").config();
const categoryRoutes = require("./routes/categoryRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const reportRoutes = require("./routes/reportRoutes");
const supabase = require("./config/supabase");
const inchargeRoutes = require("./routes/inchargeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Manna API is running...");
});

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

const PORT = process.env.PORT || 5000;

app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/incharges", inchargeRoutes);

app.listen(PORT, () => {
  console.log(`Manna server running on port ${PORT}`);
});