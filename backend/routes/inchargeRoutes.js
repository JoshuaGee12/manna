const express = require("express");

const {
  getIncharges,
  getInchargeBalances,
  createIncharge,
  deleteIncharge,
} = require("../controllers/inchargeController");

const router = express.Router();

router.get("/", getIncharges);
router.get("/balances", getInchargeBalances);
router.post("/", createIncharge);
router.delete("/:id", deleteIncharge);

module.exports = router;