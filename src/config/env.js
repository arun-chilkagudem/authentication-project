require("dotenv").config();

const requiredVariables = [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "DB_TEST_NAME",
    "JWT_SECRET",
    "JWT_REFRESH_SECRET"
];

const missingVariables = requiredVariables.filter(
    (name) => !process.env[name]
);

if (missingVariables.length > 0) {
    throw new Error(
        `Missing required environment variables: ${missingVariables.join(", ")}`
    );
}

const env = {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT || 3000),

    clientOrigin:
        process.env.CLIENT_ORIGIN ||
        "http://localhost:5173",

    database: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    name:
        process.env.NODE_ENV === "test"
            ? process.env.DB_TEST_NAME
            : process.env.DB_NAME
},

    jwt: {
        accessSecret: process.env.JWT_SECRET,
        refreshSecret: process.env.JWT_REFRESH_SECRET,
        accessExpiresIn:
            process.env.JWT_ACCESS_EXPIRES_IN || "15m",
        refreshExpiresIn:
            process.env.JWT_REFRESH_EXPIRES_IN || "7d"
    }
};

module.exports = env;