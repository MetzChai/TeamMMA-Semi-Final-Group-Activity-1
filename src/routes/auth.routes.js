const express = require("express");
const { signup, verifyEmail, login, refresh } = require("../controllers/auth.controller");
const { validate } = require("../middlewares/validate");
const { signupSchema, loginSchema, verifyEmailQuerySchema, refreshSchema } = require("../schemas/auth.schema");

const router = express.Router();

router.post("/signup", validate(signupSchema), signup);
router.get("/verify-email", validate(verifyEmailQuerySchema, "query"), verifyEmail);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", validate(refreshSchema), refresh);

module.exports = router;
