const express = require("express");

const {
    register,
    login,
    refresh,
    logout,
    forgotPassword,
    resetUserPassword
} = require("../controllers/authController");

const validateRequest =
    require("../middlewares/validateRequest");

const {
    loginLimiter,
    passwordResetLimiter,
    registrationLimiter,
    tokenLimiter
} = require("../middlewares/rateLimiters");

const {
    registerSchema,
    loginSchema,
    refreshSchema,
    logoutSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} = require("../validators/authSchemas");

const router = express.Router();

/**
 * @openapi
 * /register:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Register a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       409:
 *         description: Email already registered
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
    "/register",
    registrationLimiter,
    validateRequest(registerSchema),
    register
);

/**
 * @openapi
 * /login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Authenticate a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Invalid email or password
 *       429:
 *         description: Too many failed login attempts
 */
router.post(
    "/login",
    loginLimiter,
    validateRequest(loginSchema),
    login
);

/**
 * @openapi
 * /refresh:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Rotate a refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TokenPair'
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Invalid, expired or revoked refresh token
 */
router.post(
    "/refresh",
    tokenLimiter,
    validateRequest(refreshSchema),
    refresh
);

/**
 * @openapi
 * /logout:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Revoke a refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: Logout successful
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Refresh token not recognized or already revoked
 */
router.post(
    "/logout",
    tokenLimiter,
    validateRequest(logoutSchema),
    logout
);

/**
 * @openapi
 * /forgot-password:
 *   post:
 *     tags:
 *       - Password Recovery
 *     summary: Request a password reset
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordRequest'
 *     responses:
 *       200:
 *         description: Generic password-reset response
 *       400:
 *         description: Validation failed
 *       429:
 *         description: Too many password-reset requests
 */
router.post(
    "/forgot-password",
    passwordResetLimiter,
    validateRequest(forgotPasswordSchema),
    forgotPassword
);

/**
 * @openapi
 * /reset-password:
 *   post:
 *     tags:
 *       - Password Recovery
 *     summary: Reset a password using a reset token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid, expired or used reset token
 *       429:
 *         description: Too many password-reset requests
 */
router.post(
    "/reset-password",
    passwordResetLimiter,
    validateRequest(resetPasswordSchema),
    resetUserPassword
);

module.exports = router;