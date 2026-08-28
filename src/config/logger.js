const pino = require("pino");

const env = require("./env");

const logger = pino({
    level: env.nodeEnv === "production" ? "info" : "debug",

    redact: {
        paths: [
            "password",
            "password_hash",
            "refreshToken",
            "resetToken",
            "req.headers.authorization"
        ],
        censor: "[REDACTED]"
    }
});

module.exports = logger;