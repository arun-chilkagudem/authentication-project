const {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    requestPasswordReset,
    resetPassword
} = require("../services/authService");

const register = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const result = await registerUser(
            email,
            password
        );

        return res.status(result.statusCode).json({
            success: result.success,
            message: result.message
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const result = await loginUser(
            email,
            password
        );

        return res.status(result.statusCode).json({
            success: result.success,
            message: result.message,
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
            lastLogin: result.lastLogin
        });
    } catch (error) {
        next(error);
    }
};

const refresh = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        const result = await refreshAccessToken(
            refreshToken
        );

        return res.status(result.statusCode).json({
            success: result.success,
            message: result.message,
            accessToken: result.accessToken,
            refreshToken: result.refreshToken
        });
    } catch (error) {
        next(error);
    }
};

const logout = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        const result = await logoutUser(
            refreshToken
        );

        return res.status(result.statusCode).json({
            success: result.success,
            message: result.message
        });
    } catch (error) {
        next(error);
    }
};

const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const result = await requestPasswordReset(
            email
        );

        return res.status(result.statusCode).json({
            success: result.success,
            message: result.message,

            // Temporary for local development only.
            resetToken: result.resetToken
        });
    } catch (error) {
        next(error);
    }
};

const resetUserPassword = async (
    req,
    res,
    next
) => {
    try {
        const {
            resetToken,
            newPassword
        } = req.body;

        const result = await resetPassword(
            resetToken,
            newPassword
        );

        return res.status(result.statusCode).json({
            success: result.success,
            message: result.message
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    refresh,
    logout,
    forgotPassword,
    resetUserPassword
};