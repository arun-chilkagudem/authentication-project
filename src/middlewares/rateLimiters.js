const {
    rateLimit,
    ipKeyGenerator
} = require("express-rate-limit");

const bypassLimiter = (req, res, next) => {
    next();
};

if (process.env.NODE_ENV === "test") {
    module.exports = {
        loginLimiter: bypassLimiter,
        passwordResetLimiter: bypassLimiter,
        registrationLimiter: bypassLimiter,
        tokenLimiter: bypassLimiter
    };
} else {
    const createLimiter = ({
        windowMs,
        limit,
        message,
        skipSuccessfulRequests = false,
        keyGenerator
    }) => {
        return rateLimit({
            windowMs,
            limit,
            standardHeaders: "draft-8",
            legacyHeaders: false,
            skipSuccessfulRequests,
            keyGenerator,

            handler: (req, res) => {
                if (req.log) {
                    req.log.warn(
                        {
                            requestId: req.id,
                            path: req.originalUrl,
                            method: req.method,
                            ip: req.ip
                        },
                        "Rate limit exceeded"
                    );
                }

                return res.status(429).json({
                    success: false,
                    message,
                    requestId: req.id
                });
            }
        });
    };

    const loginLimiter = createLimiter({
        windowMs: 15 * 60 * 1000,
        limit: 5,
        skipSuccessfulRequests: true,
        message:
            "Too many failed login attempts. Please try again later.",

        keyGenerator: (req) => {
            const email =
                typeof req.body?.email === "string"
                    ? req.body.email.trim().toLowerCase()
                    : "unknown";

            return `${ipKeyGenerator(req.ip)}:${email}`;
        }
    });

    const passwordResetLimiter = createLimiter({
        windowMs: 60 * 60 * 1000,
        limit: 3,
        message:
            "Too many password reset requests. Please try again later."
    });

    const registrationLimiter = createLimiter({
        windowMs: 60 * 60 * 1000,
        limit: 5,
        message:
            "Too many registration attempts. Please try again later."
    });

    const tokenLimiter = createLimiter({
        windowMs: 15 * 60 * 1000,
        limit: 30,
        message:
            "Too many token requests. Please try again later."
    });

    module.exports = {
        loginLimiter,
        passwordResetLimiter,
        registrationLimiter,
        tokenLimiter
    };
}