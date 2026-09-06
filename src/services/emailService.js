const {
    Resend
} = require("resend");

const env =
    require("../config/env");

const resend =
    new Resend(
        env.email.resendApiKey
    );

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
        const resetUrl =
            new URL(
                "/reset-password",
                env.frontendUrl
            );

        resetUrl.searchParams.set(
            "token",
            resetToken
        );

        const recipient =
            env.email.testRecipient ||
            recipientEmail;

        const safeResetUrl =
            escapeHtml(
                resetUrl.toString()
            );

        const {
            data,
            error
        } = await resend.emails.send({
            from:
                env.email.from,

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
                <h1>Reset your password</h1>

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