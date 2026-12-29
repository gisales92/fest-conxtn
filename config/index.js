// Load variables from .env during local development. In production the host
// sets real environment variables and dotenv isn't installed, so a missing
// module is expected there.
try {
  require("dotenv").config({ quiet: true });
} catch (_err) {
  // dotenv is a devDependency; nothing to load in production
}

module.exports = {
  environment: process.env.NODE_ENV || "development",
  port: process.env.PORT || 5000,
  db: {
    // a full connection string, like the one Neon or Render gives you
    url: process.env.DATABASE_URL,
    // or the individual pieces, for the local Postgres in docker-compose.yml
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    // hosted Postgres expects TLS; set DB_SSL=false to turn it off
    ssl: process.env.DB_SSL !== "false",
  },
  jwtConfig: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  },
};
