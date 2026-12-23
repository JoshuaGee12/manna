const express = require("express");
const {
  login,
  logout,
  getCurrentUser,
  changePassword,
} = require("../controllers/authController");
const {
  getLoginOptions,
  startGoogleLogin,
  finishGoogleLogin,
} = require("../controllers/googleController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.post("/login", login);
router.post("/logout", logout);
router.get("/options", getLoginOptions);
router.get("/google", startGoogleLogin);
router.get("/google/callback", finishGoogleLogin);
router.get("/me", requireAuth, getCurrentUser);
router.post("/password", requireAuth, changePassword);

module.exports = router;
