require("dotenv").config();

const nodeEnv =
    process.env.NODE_ENV || "development";

const requiredVariables = [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "JWT_SECRET",
    "JWT_REFRESH_SECRET"
];

if (nodeEnv === "test") {
    requiredVariables.push(
        "DB_TEST_NAME"
    );
}

const missingVariables =
    requiredVariables.filter(
        (name) =>
            !process.env[name]
    );

if (
    missingVariables.length > 0
) {
    throw new Error(
        `Missing required environment variables: ${missingVariables.join(", ")}`
    );
}

const port =
    Number(
        process.env.PORT ||
        3000
    );

const databasePort =
    Number(
        process.env.DB_PORT
    );

if (
    !Number.isInteger(port) ||
    port <= 0
) {
    throw new Error(
        "PORT must be a valid positive integer"
    );
}

if (
    !Number.isInteger(
        databasePort
    ) ||
    databasePort <= 0
) {
    throw new Error(
        "DB_PORT must be a valid positive integer"
    );
}

const env = {
    nodeEnv,

    isProduction:
        nodeEnv === "production",

    isDevelopment:
        nodeEnv === "development",

    isTest:
        nodeEnv === "test",

    port,

    clientOrigin:
        process.env.CLIENT_ORIGIN ||
        "http://localhost:5173",

    frontendUrl:
        process.env.FRONTEND_URL ||
        "http://localhost:5173",

    database: {
        host:
            process.env.DB_HOST,

        port:
            databasePort,

        user:
            process.env.DB_USER,

        password:
            process.env.DB_PASSWORD,

        name:
            nodeEnv === "test"
                ? process.env
                    .DB_TEST_NAME
                : process.env
                    .DB_NAME
    },

    jwt: {
        accessSecret:
            process.env.JWT_SECRET,

        refreshSecret:
            process.env
                .JWT_REFRESH_SECRET,

        accessExpiresIn:
            process.env
                .JWT_ACCESS_EXPIRES_IN ||
            "15m",

        refreshExpiresIn:
            process.env
                .JWT_REFRESH_EXPIRES_IN ||
            "7d"
    },

    email: {
        resendApiKey:
            process.env
                .RESEND_API_KEY ||
            "",

        from:
            process.env
                .EMAIL_FROM ||
            "Authentication Project <onboarding@resend.dev>",

        testRecipient:
            process.env
                .EMAIL_TEST_RECIPIENT ||
            ""
    }
};

module.exports = env;