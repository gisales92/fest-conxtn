const cors = require("cors");
const createError = require("http-errors");
const cookieParser = require("cookie-parser");
const express = require("express");
const helmet = require("helmet");
const path = require("path");
const logger = require("morgan");
const csurf = require("csurf");
const routes = require("./routes");

const app = express();

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use(cookieParser());

const isProduction = process.env.NODE_ENV === "production";

// Security Middleware
// In production the API and the React build share one origin, so CORS stays off.
if (!isProduction) {
  app.use(cors());
}
app.use(helmet({ hsts: false }));
app.use(csurf({
  cookie: {
    secure: isProduction,
    sameSite: isProduction && "Lax",
    httpOnly: true
  }
}));

// API routes, plus the React build in production (see routes/index.js)
app.use(routes);

app.use(function (_req, _res, next) {
  next(createError(404));
});

app.use(function (err, _req, res, _next) {
  res.status(err.status || 500);
  if (err.status === 401) {
    res.set("WWW-Authenticate", "Bearer");
  }
  if (err.message === "Validation error") {
    return res.json({
      message: {...err.errors},
      statusCode: err.status,
    });
  }
  return res.json({
    message: err.message,
    statusCode: err.status,
  });
});

module.exports = app;
