const { verifyAccessToken } = require("../lib/jwt");

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return res.status(401).json({ code: 401, status: "error", message: "Unauthorized" });
  }

  const payload = verifyAccessToken(token);
  if (!payload) {
    return res.status(401).json({ code: 401, status: "error", message: "Invalid or expired access token" });
  }

  req.user = { id: payload.sub };
  next();
}

module.exports = { requireAuth };
