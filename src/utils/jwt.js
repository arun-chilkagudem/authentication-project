const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const env = require("../config/env");

const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        env.jwt.accessSecret,
        {
            expiresIn: env.jwt.accessExpiresIn
        }
    );
};

const generateRefreshToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            type: "refresh",
            jti: crypto.randomUUID()
        },
        env.jwt.refreshSecret,
        {
            expiresIn: env.jwt.refreshExpiresIn
        }
    );
};

module.exports = {
    generateAccessToken,
    generateRefreshToken
};