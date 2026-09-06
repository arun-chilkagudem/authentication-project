const {
    Resend
} = require("resend");

const env =
    require("../config/env");

const escapeHtml = (value) => {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
};

const sendPasswordResetEmail =
    async (
        recipientEmail,
        resetToken
    ) => {
        /*
         * Password reset email delivery
         * is intentionally development-only
         * for now.
         *
         * Production email delivery will be
         * enabled later after a dedicated
         * project domain is configured.
         */
        if (!env.isDevelopment) {
            throw new Error(
                "Password reset email delivery is enabled only in development"
            );
        }

        if (
            !env.email
                .resendApiKey
        ) {
            throw new Error(
                "RESEND_API_KEY is required for email delivery"
            );
        }

        if (
            !env.email
                .testRecipient
        ) {
            throw new Error(
                "EMAIL_TEST_RECIPIENT is required for development email delivery"
            );
        }

        /*
         * Construct the Resend client only
         * when an email is actually being sent.
         *
         * This is important because CI/test
         * environments intentionally do not
         * have a Resend API key.
         */
        const resend =
            new Resend(
                env.email
                    .resendApiKey
            );

        const resetUrl =
            new URL(
                "/reset-password",
                env.frontendUrl
            );

        resetUrl.searchParams.set(
            "token",
            resetToken
        );

        /*
         * During development, all messages
         * are redirected to Resend's safe
         * test recipient.
         *
         * recipientEmail is retained here
         * because it will be used when real
         * production delivery is enabled later.
         */
        const recipient =
            env.email
                .testRecipient ||
            recipientEmail;

        const safeResetUrl =
            escapeHtml(
                resetUrl.toString()
            );

        const {
            data,
            error
        } =
            await resend
                .emails
                .send({
                    from:
                        env.email
                            .from,

                    to: [
                        recipient
                    ],

                    subject:
                        "Reset your password",

                    text: [
                        "A password reset was requested for your account.",
                        "",
                        "Use this link to reset your password:",
                        resetUrl.toString(),
                        "",
                        "If you did not request this reset, you can ignore this email."
                    ].join("\n"),

                    html: `
                        <h1>
                            Reset your password
                        </h1>

                        <p>
                            A password reset was requested
                            for your account.
                        </p>

                        <p>
                            <a href="${safeResetUrl}">
                                Reset Password
                            </a>
                        </p>

                        <p>
                            If you did not request this reset,
                            you can ignore this email.
                        </p>
                    `
                });

        if (error) {
            throw new Error(
                `Password reset email failed: ${
                    error.message ||
                    "Unknown email provider error"
                }`
            );
        }

        return data;
    };

module.exports = {
    sendPasswordResetEmail
};