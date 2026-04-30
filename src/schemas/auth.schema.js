const { z } = require("zod");

const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().trim().toLowerCase(),
  password: z
    .string()
    .min(8)
    .max(64)
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1),
});

const verifyEmailQuerySchema = z.object({
  token: z.string().min(10),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

module.exports = { signupSchema, loginSchema, verifyEmailQuerySchema, refreshSchema };
