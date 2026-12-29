const { SignJWT, jwtVerify } = require("jose");
const { jwtConfig } = require("../config");
const { User } = require("../db/models");

const { expiresIn } = jwtConfig;
// jose signs with a byte key rather than a plain string
const secret = new TextEncoder().encode(jwtConfig.secret);

// Sends a JWT Cookie
const setTokenCookie = async (res, user) => {
  // Create the token. 604,800 seconds = 1 week
  const token = await new SignJWT({ data: user.toSafeObject() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${parseInt(expiresIn)}s`)
    .sign(secret);

  const isProduction = process.env.NODE_ENV === "production";

  // Set the token cookie
  res.cookie("token", token, {
    maxAge: expiresIn * 1000, // maxAge in milliseconds
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction && "Lax",
  });

  return token;
};

const restoreUser = async (req, res, next) => {
  // token parsed from cookies
  const { token } = req.cookies;

  let jwtPayload;
  try {
    if (!token) throw new Error("No token");
    ({ payload: jwtPayload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    }));
  } catch (err) {
    err.message = "Authentication required";
    err.status = 401;
    return next(err);
  }

  try {
    const { id } = jwtPayload.data;
    req.user = await User.findByPk(id);
  } catch (e) {
    res.clearCookie("token");
    return next(e);
  }

  if (!req.user) res.clearCookie("token");

  return next();
};

// If there is no current user, return an error
const requireAuth = [
  restoreUser,
  function (req, res, next) {
    if (req.user) return next();

    const err = new Error("Authentication required");
    err.title = "Unauthorized";
    err.errors = ["Authentication required"];
    err.status = 401;
    return next(err);
  },
];

module.exports = { setTokenCookie, restoreUser, requireAuth };
