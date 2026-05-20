const express = require("express");
const { getDashboardSummary } = require("../controllers/reportController");
const { getMonthlyReport } = require("../controllers/reportController");
const { getYearlyReport } = require("../controllers/reportController");
const { getDashboardChart } = require("../controllers/reportController");

const router = express.Router();

router.get("/dashboard", getDashboardSummary);
router.get("/monthly", getMonthlyReport);
router.get("/yearly", getYearlyReport);
router.get("/dashboard-chart", getDashboardChart);

module.exports = router;