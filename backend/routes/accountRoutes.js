const express = require("express");
const {
  getAccounts,
  addAccount,
  changeAccount,
  removeAccount,
} = require("../controllers/accountController");

const router = express.Router();

router.get("/", getAccounts);
router.post("/", addAccount);
router.put("/:id", changeAccount);
router.delete("/:id", removeAccount);

module.exports = router;
