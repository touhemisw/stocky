
const jwt = require("jsonwebtoken");

function cookieOptions() {
  const production = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

function requireAuth(req, res, next) {
  const token = req.cookies?.stocky_token;

  if (!token) {
    return res.status(401).json({
      message: "Please sign in to continue.",
      code: "NO_TOKEN"
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: Number(payload.sub),
      name: payload.name,
      email: payload.email
    };

    if (!Number.isSafeInteger(req.user.id) || req.user.id <= 0) {
      return res.status(401).json({
        message: "Invalid session.",
        code: "INVALID_SESSION"
      });
    }

    return next();

  } catch (error) {
    console.error("JWT ERROR:", error.name, error.message);

    res.clearCookie("stocky_token", {
      ...cookieOptions(),
      maxAge: undefined
    });

    return res.status(401).json({
      message: "Authentication failed.",
      code: error.name
    });
  }
}

module.exports = { requireAuth, cookieOptions };
