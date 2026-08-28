const { z } = require("zod");

const passwordSchema = z
    .string({
        error: "Password is required"
    })
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password must contain at most 72 characters");

const requiredEmailSchema = z
    .string({
        error: "Email is required"
    })
    .trim()
    .email("A valid email address is required")
    .transform((value) => value.toLowerCase());

const requiredRefreshTokenSchema = z
    .string({
        error: "Refresh token is required"
    })
    .min(1, "Refresh token is required");

const requiredResetTokenSchema = z
    .string({
        error: "Reset token is required"
    })
    .min(1, "Reset token is required");

const registerSchema = z.object({
    body: z.object({
        email: requiredEmailSchema,
        password: passwordSchema
    })
});

const loginSchema = z.object({
    body: z.object({
        email: requiredEmailSchema,

        password: z
            .string({
                error: "Password is required"
            })
            .min(1, "Password is required")
    })
});

const refreshSchema = z.object({
    body: z.object({
        refreshToken: requiredRefreshTokenSchema
    })
});

const logoutSchema = z.object({
    body: z.object({
        refreshToken: requiredRefreshTokenSchema
    })
});

const forgotPasswordSchema = z.object({
    body: z.object({
        email: requiredEmailSchema
    })
});

const resetPasswordSchema = z.object({
    body: z.object({
        resetToken: requiredResetTokenSchema,
        newPassword: passwordSchema
    })
});

module.exports = {
    registerSchema,
    loginSchema,
    refreshSchema,
    logoutSchema,
    forgotPasswordSchema,
    resetPasswordSchema
};