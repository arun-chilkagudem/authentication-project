const logger = require("../config/logger");

const errorHandler = (err, req, res, next) => {
    // Express error-handling middleware requires four parameters.
    // This handler sends the response itself, so next is intentionally unused.
    void next;

    const requestLogger = req.log || logger;

    const statusCode =
        Number.isInteger(err.statusCode)
            ? err.statusCode
            : 500;

    requestLogger.error(
        {
            err,
            requestId: req.id,
            method: req.method,
            path: req.originalUrl,
            statusCode
        },
        "Request error"
    );

    const message =
        statusCode >= 500
            ? "Internal Server Error"
            : err.message;

    return res.status(statusCode).json({
        success: false,
        message,
        requestId: req.id
    });
};

module.exports = errorHandler;