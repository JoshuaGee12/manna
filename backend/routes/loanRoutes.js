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

// Everyone can look, editors can add loans and payments, and only admins can delete.
router.get("/", getLoans);
router.post("/", createLoan);
router.delete("/:id", requireAdmin, deleteLoan);
router.post("/:id/payments", addPayment);
router.delete("/:id/payments/:paymentId", requireAdmin, deletePayment);

module.exports = router;
