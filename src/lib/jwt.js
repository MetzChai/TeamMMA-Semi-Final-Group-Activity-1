const jwt = require("jsonwebtoken");
const { ENV } = require("../config/env");

function signAccessToken(userId) {
  return jwt.sign({ sub: userId, type: "access" }, ENV.JWT_SECRET, {
    expiresIn: ENV.ACCESS_TOKEN_EXPIRES,
  });
}

function signRefreshToken(userId) {
  return jwt.sign({ sub: userId, type: "refresh" }, ENV.JWT_SECRET, {
    expiresIn: ENV.REFRESH_TOKEN_EXPIRES,
  });
}

function verifyAccessToken(token) {
  try {
    const payload = jwt.verify(token, ENV.JWT_SECRET);
    if (payload.type !== "access") return null;
    return payload;
  } catch {
    return null;
  }
}

function verifyRefreshToken(token) {
  try {
    const payload = jwt.verify(token, ENV.JWT_SECRET);
    if (payload.type !== "refresh") return null;
    return payload;
  } catch {
    return null;
  }
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
