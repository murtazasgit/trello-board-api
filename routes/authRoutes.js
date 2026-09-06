const express = require("express");
const { signup, login, getMe } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/signup", asyncHandler(signup));
router.post("/login", asyncHandler(login));
router.get("/me", asyncHandler(requireAuth), asyncHandler(getMe));

module.exports = router;
