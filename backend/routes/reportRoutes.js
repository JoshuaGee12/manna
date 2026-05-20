const express = require("express");
const {
  getDashboardSummary,
  getMonthlyReport,
  getYearlyReport,
  getDashboardChart,
  getDetailedInchargeReport,
} = require("../controllers/reportController");


const router = express.Router();

router.get("/dashboard", getDashboardSummary);
router.get("/monthly", getMonthlyReport);
router.get("/yearly", getYearlyReport);
router.get("/dashboard-chart", getDashboardChart);
router.get("/incharge-detailed", getDetailedInchargeReport);
module.exports = router;