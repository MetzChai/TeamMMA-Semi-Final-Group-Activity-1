const crypto = require("crypto");
const { prisma } = require("../lib/prisma");
const { hashPassword, verifyPassword } = require("../utils/hash");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../lib/jwt");
const { sendVerificationEmail } = require("../lib/mailer");
const { ENV } = require("../config/env");

async function signup(req, res) {
  const { name, email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ code: 409, status: "error", message: "Email already registered" });
  }

  const passwordHash = hashPassword(password);
  const verifyToken = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  await prisma.token.create({
    data: {
      userId: user.id,
      token: verifyToken,
      type: "EMAIL_VERIFY",
      expiresAt,
    },
  });

  const verifyUrl = `${ENV.BACKEND_URL}/api/auth/verify-email?token=${encodeURIComponent(verifyToken)}`;
  await sendVerificationEmail({ to: email, verifyUrl, name });

  return res.status(201).json({
    code: 201,
    status: "success",
    message: "Signup successful. Please verify your email.",
    data: {
      user,
      verifyUrlHint: ENV.NODE_ENV === "development" ? verifyUrl : undefined,
    },
  });
}

async function verifyEmail(req, res) {
  const { token } = req.query;
  const tokenRecord = await prisma.token.findFirst({
    where: {
      token,
      type: "EMAIL_VERIFY",
      consumedAt: null,
      revokedAt: null,
    },
    select: { id: true, userId: true, expiresAt: true },
  });

  if (!tokenRecord) {
    return res.status(404).json({ code: 404, status: "error", message: "Verification token not found" });
  }

  if (tokenRecord.expiresAt.getTime() < Date.now()) {
    await prisma.token.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() },
    });
    return res.status(410).json({ code: 410, status: "error", message: "Verification token expired" });
  }

  await prisma.user.update({
    where: { id: tokenRecord.userId },
    data: { emailVerifiedAt: new Date() },
  });
  await prisma.token.update({
    where: { id: tokenRecord.id },
    data: { consumedAt: new Date() },
  });

  return res.status(200).json({ code: 200, status: "success", message: "Email verified successfully" });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ code: 401, status: "error", message: "Invalid email or password" });
  }

  if (!user.emailVerifiedAt) {
    return res.status(403).json({ code: 403, status: "error", message: "Please verify your email first" });
  }

  const accessToken = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  await prisma.token.create({
    data: {
      userId: user.id,
      token: refreshToken,
      type: "REFRESH",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return res.status(200).json({
    code: 200,
    status: "success",
    message: "Login successful",
    data: {
      user: { id: user.id, name: user.name, email: user.email },
      tokens: { accessToken, refreshToken },
    },
  });
}

async function refresh(req, res) {
  const { refreshToken } = req.body;
  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    return res.status(401).json({ code: 401, status: "error", message: "Invalid refresh token" });
  }

  const tokenRecord = await prisma.token.findFirst({
    where: {
      token: refreshToken,
      type: "REFRESH",
      consumedAt: null,
      revokedAt: null,
    },
    select: { id: true, expiresAt: true },
  });
  if (!tokenRecord || tokenRecord.expiresAt.getTime() < Date.now()) {
    return res.status(401).json({ code: 401, status: "error", message: "Refresh token expired or revoked" });
  }

  const newAccessToken = signAccessToken(payload.sub);
  return res.status(200).json({
    code: 200,
    status: "success",
    message: "Token refreshed",
    data: { accessToken: newAccessToken },
  });
}

module.exports = { signup, verifyEmail, login, refresh };
