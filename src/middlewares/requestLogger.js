const crypto = require("crypto");
const pinoHttp = require("pino-http");

const logger = require("../config/logger");

const requestLogger = pinoHttp({
    logger,

    genReqId: (req, res) => {
        const incomingRequestId =
            req.headers["x-request-id"];

        const requestId =
            incomingRequestId || crypto.randomUUID();

        res.setHeader("X-Request-ID", requestId);

        return requestId;
    },

    customLogLevel: (req, res, error) => {
        if (error || res.statusCode >= 500) {
            return "error";
        }

        if (res.statusCode >= 400) {
            return "warn";
        }

        return "info";
    },

    customSuccessMessage: (req, res) => {
        return `${req.method} ${req.url} completed`;
    },

    customErrorMessage: (req) => {
        return `${req.method} ${req.url} failed`;
    }
});

module.exports = requestLogger;