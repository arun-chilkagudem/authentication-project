const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const env =
    require("../config/env");

const {
    findUserByEmail,
    findUserById,
    createUser,
    updateLastLogin,
    updateUserPassword
} = require("../data/userRepository");

const {
    createRefreshToken,
    findRefreshTokenByHash,
    revokeRefreshToken
} = require(
    "../data/refreshTokenRepository"
);

const {
    createPasswordResetToken,
    findPasswordResetTokenByHash,
    markPasswordResetTokenUsed
} = require(
    "../data/passwordResetRepository"
);

const {
    generateAccessToken,
    generateRefreshToken
} = require("../utils/jwt");

const {
    hashToken,
    getTokenExpirationDate
} = require("../utils/token");

const {
    generatePasswordResetToken,
    getPasswordResetExpiration
} = require(
    "../utils/passwordReset"
);

const {
    sendPasswordResetEmail
} = require("./emailService");

const registerUser = async (
    email,
    password
) => {
    const existingUser =
        await findUserByEmail(
            email
        );

    if (existingUser) {
        return {
            success: false,
            statusCode: 409,
            message:
                "Email already registered"
        };
    }

    const hashedPassword =
        await bcrypt.hash(
            password,
            10
        );

    const newUser =
        await createUser(
            email,
            hashedPassword
        );

    return {
        success: true,
        statusCode: 201,
        message:
            "User registered successfully",
        user: newUser
    };
};

const loginUser = async (
    email,
    password
) => {
    const user =
        await findUserByEmail(
            email
        );

    if (!user) {
        return {
            success: false,
            statusCode: 401,
            message:
                "Invalid email or password"
        };
    }

    const isMatch =
        await bcrypt.compare(
            password,
            user.password_hash
        );

    if (!isMatch) {
        return {
            success: false,
            statusCode: 401,
            message:
                "Invalid email or password"
        };
    }

    const loginRecord =
        await updateLastLogin(
            user.id
        );

    const accessToken =
        generateAccessToken(
            user
        );

    const refreshToken =
        generateRefreshToken(
            user
        );

    const refreshTokenHash =
        hashToken(
            refreshToken
        );

    const refreshTokenExpiresAt =
        getTokenExpirationDate(
            refreshToken
        );

    await createRefreshToken(
        user.id,
        refreshTokenHash,
        refreshTokenExpiresAt
    );

    return {
        success: true,
        statusCode: 200,
        message:
            "Login successful",
        accessToken,
        refreshToken,
        lastLogin:
            loginRecord.last_login
    };
};

const refreshAccessToken =
    async (
        refreshToken
    ) => {
        let decoded;

        try {
            decoded = jwt.verify(
                refreshToken,
                env.jwt
                    .refreshSecret
            );
        } catch {
            return {
                success: false,
                statusCode: 401,
                message:
                    "Invalid or expired refresh token"
            };
        }

        if (
            decoded.type !==
            "refresh"
        ) {
            return {
                success: false,
                statusCode: 401,
                message:
                    "Invalid refresh token"
            };
        }

        const tokenHash =
            hashToken(
                refreshToken
            );

        const storedToken =
            await findRefreshTokenByHash(
                tokenHash
            );

        if (!storedToken) {
            return {
                success: false,
                statusCode: 401,
                message:
                    "Refresh token not recognized"
            };
        }

        if (
            storedToken
                .revoked_at
        ) {
            return {
                success: false,
                statusCode: 401,
                message:
                    "Refresh token has been revoked"
            };
        }

        if (
            new Date(
                storedToken
                    .expires_at
            ) <= new Date()
        ) {
            return {
                success: false,
                statusCode: 401,
                message:
                    "Refresh token has expired"
            };
        }

        const user =
            await findUserById(
                storedToken
                    .user_id
            );

        if (!user) {
            return {
                success: false,
                statusCode: 401,
                message:
                    "User no longer exists"
            };
        }

        await revokeRefreshToken(
            tokenHash
        );

        const newAccessToken =
            generateAccessToken(
                user
            );

        const newRefreshToken =
            generateRefreshToken(
                user
            );

        const newRefreshTokenHash =
            hashToken(
                newRefreshToken
            );

        const newRefreshTokenExpiresAt =
            getTokenExpirationDate(
                newRefreshToken
            );

        await createRefreshToken(
            user.id,
            newRefreshTokenHash,
            newRefreshTokenExpiresAt
        );

        return {
            success: true,
            statusCode: 200,
            message:
                "Token refreshed successfully",
            accessToken:
                newAccessToken,
            refreshToken:
                newRefreshToken
        };
    };

const logoutUser = async (
    refreshToken
) => {
    const tokenHash =
        hashToken(
            refreshToken
        );

    const storedToken =
        await findRefreshTokenByHash(
            tokenHash
        );

    if (!storedToken) {
        return {
            success: false,
            statusCode: 401,
            message:
                "Refresh token not recognized"
        };
    }

    if (
        storedToken.revoked_at
    ) {
        return {
            success: false,
            statusCode: 401,
            message:
                "Refresh token has already been revoked"
        };
    }

    await revokeRefreshToken(
        tokenHash
    );

    return {
        success: true,
        statusCode: 200,
        message:
            "Logout successful"
    };
};

const requestPasswordReset =
    async (
        email
    ) => {
        const user =
            await findUserByEmail(
                email
            );

        if (!user) {
            return {
                success: true,
                statusCode: 200,
                message:
                    "If that email exists, a password reset link has been generated"
            };
        }

        const resetToken =
            generatePasswordResetToken();

        const resetTokenHash =
            hashToken(
                resetToken
            );

        const expiresAt =
            getPasswordResetExpiration();

        await createPasswordResetToken(
            user.id,
            resetTokenHash,
            expiresAt
        );

        const shouldSendEmail =
            !env.isTest &&
            Boolean(
                env.email
                    .resendApiKey
            );

        if (shouldSendEmail) {
            try {
                await sendPasswordResetEmail(
                    user.email,
                    resetToken
                );
            } catch {
                /*
                 * Preserve the same public
                 * response whether email
                 * delivery succeeds or fails.
                 *
                 * This avoids exposing whether
                 * an account exists.
                 */
            }
        }

        return {
            success: true,
            statusCode: 200,
            message:
                "If that email exists, a password reset link has been generated",

            // Available only outside
            // production responses.
            // The controller blocks this
            // in production.
            resetToken
        };
    };

const resetPassword = async (
    resetToken,
    newPassword
) => {
    const tokenHash =
        hashToken(
            resetToken
        );

    const storedToken =
        await findPasswordResetTokenByHash(
            tokenHash
        );

    if (!storedToken) {
        return {
            success: false,
            statusCode: 400,
            message:
                "Invalid password reset token"
        };
    }

    if (
        storedToken.used_at
    ) {
        return {
            success: false,
            statusCode: 400,
            message:
                "Password reset token has already been used"
        };
    }

    if (
        new Date(
            storedToken
                .expires_at
        ) <= new Date()
    ) {
        return {
            success: false,
            statusCode: 400,
            message:
                "Password reset token has expired"
        };
    }

    const passwordHash =
        await bcrypt.hash(
            newPassword,
            10
        );

    await updateUserPassword(
        storedToken.user_id,
        passwordHash
    );

    await markPasswordResetTokenUsed(
        tokenHash
    );

    return {
        success: true,
        statusCode: 200,
        message:
            "Password reset successfully"
    };
};

module.exports = {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    requestPasswordReset,
    resetPassword
};