const express = require("express");

const {
  getIncharges,
  createIncharge,
  deleteIncharge,
} = require("../controllers/inchargeController");

const router = express.Router();

router.get("/", getIncharges);
router.post("/", createIncharge);
router.delete("/:id", deleteIncharge);

module.exports = router;