const config = require("./");
const db = config.db;

const shared = {
  dialect: "postgres",
  seederStorage: "sequelize",
};

// Local development: the DB_* variables from .env (see .env.example).
// If DATABASE_URL is set instead, it wins.
const development = db.url
  ? { ...shared, use_env_variable: "DATABASE_URL" }
  : {
      ...shared,
      username: db.username,
      password: db.password,
      database: db.database,
      host: db.host,
      port: db.port,
    };

// Production: one DATABASE_URL connection string, over TLS unless DB_SSL=false.
const production = {
  ...shared,
  use_env_variable: "DATABASE_URL",
  dialectOptions: db.ssl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {},
};

module.exports = {
  development,
  // the Playwright suite runs against the development setup
  test: development,
  production,
};
