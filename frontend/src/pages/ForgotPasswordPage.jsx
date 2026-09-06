import {
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import {
    forgotPassword
} from "../services/authService";

const ForgotPasswordPage = () => {
    const [email, setEmail] =
        useState("");

    const [
        submitting,
        setSubmitting
    ] = useState(false);

    const [
        message,
        setMessage
    ] = useState("");

    const [
        error,
        setError
    ] = useState("");

    const [
        resetToken,
        setResetToken
    ] = useState("");

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        setMessage("");
        setError("");
        setResetToken("");
        setSubmitting(true);

        try {
            const response =
                await forgotPassword(
                    email
                );

            setMessage(
                response.message ||
                "Password reset request submitted."
            );

            if (response.resetToken) {
                setResetToken(
                    response.resetToken
                );
            }
        } catch (requestError) {
            setError(
                requestError.message ||
                "Password reset request failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-card">
            <div className="auth-header">
                <h1>
                    Forgot Password
                </h1>

                <p>
                    Enter your email address
                    to request a password reset.
                </p>
            </div>

            <form
                className="auth-form"
                onSubmit={
                    handleSubmit
                }
            >
                <label
                    htmlFor="email"
                >
                    Email
                </label>

                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={
                        (event) =>
                            setEmail(
                                event
                                    .target
                                    .value
                            )
                    }
                    autoComplete="email"
                    required
                />

                {error && (
                    <div
                        className=
                            "form-message error-message"
                    >
                        {error}
                    </div>
                )}

                {message && (
                    <div
                        className=
                            "form-message success-message"
                    >
                        {message}
                    </div>
                )}

                {resetToken && (
                    <div className="reset-token-box">
                        <p>
                            Development reset token:
                        </p>

                        <code>
                            {resetToken}
                        </code>

                        <Link
                            className="button-link"
                            to={
                                `/reset-password?token=${encodeURIComponent(
                                    resetToken
                                )}`
                            }
                        >
                            Continue to Reset Password
                        </Link>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={
                        submitting
                    }
                >
                    {
                        submitting
                            ? "Submitting..."
                            : "Request Reset"
                    }
                </button>
            </form>

            <div className="auth-links">
                <Link to="/login">
                    Back to login
                </Link>
            </div>
        </section>
    );
};

export default ForgotPasswordPage;