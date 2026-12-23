const express = require("express");
const { requireAdmin } = require("../middleware/requireRole");
const {
  getLoans,
  createLoan,
  deleteLoan,
  addPayment,
  deletePayment,
} = require("../controllers/loanController");

const router = express.Router();

// Everyone can look, editors can record payments, and admins can do the rest.
router.get("/", getLoans);
router.post("/", requireAdmin, createLoan);
router.delete("/:id", requireAdmin, deleteLoan);
router.post("/:id/payments", addPayment);
router.delete("/:id/payments/:paymentId", requireAdmin, deletePayment);

module.exports = router;
