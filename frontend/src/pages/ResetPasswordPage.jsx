import {
    useState
} from "react";

import {
    Link,
    useNavigate,
    useSearchParams
} from "react-router-dom";

import {
    resetPassword
} from "../services/authService";

const ResetPasswordPage = () => {
    const navigate =
        useNavigate();

    const [
        searchParams
    ] = useSearchParams();

    const initialToken =
        searchParams.get("token") || "";

    const [
        resetToken,
        setResetToken
    ] = useState(initialToken);

    const [
        newPassword,
        setNewPassword
    ] = useState("");

    const [
        confirmPassword,
        setConfirmPassword
    ] = useState("");

    const [
        submitting,
        setSubmitting
    ] = useState(false);

    const [
        error,
        setError
    ] = useState("");

    const [
        success,
        setSuccess
    ] = useState("");

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            newPassword !==
            confirmPassword
        ) {
            setError(
                "Passwords do not match"
            );

            return;
        }

        setSubmitting(true);

        try {
            await resetPassword(
                resetToken,
                newPassword
            );

            setSuccess(
                "Password reset successful. Redirecting to login..."
            );

            setTimeout(
                () => {
                    navigate(
                        "/login"
                    );
                },
                1200
            );
        } catch (requestError) {
            setError(
                requestError.message ||
                "Password reset failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-card">
            <div className="auth-header">
                <h1>
                    Reset Password
                </h1>

                <p>
                    Enter your reset token
                    and choose a new password.
                </p>
            </div>

            <form
                className="auth-form"
                onSubmit={
                    handleSubmit
                }
            >
                <label
                    htmlFor="reset-token"
                >
                    Reset Token
                </label>

                <input
                    id="reset-token"
                    type="text"
                    value={resetToken}
                    onChange={
                        (event) =>
                            setResetToken(
                                event
                                    .target
                                    .value
                            )
                    }
                    required
                />

                <label
                    htmlFor="new-password"
                >
                    New Password
                </label>

                <input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={
                        (event) =>
                            setNewPassword(
                                event
                                    .target
                                    .value
                            )
                    }
                    autoComplete=
                        "new-password"
                    minLength="8"
                    maxLength="72"
                    required
                />

                <label
                    htmlFor=
                        "confirm-password"
                >
                    Confirm New Password
                </label>

                <input
                    id=
                        "confirm-password"
                    type="password"
                    value={
                        confirmPassword
                    }
                    onChange={
                        (event) =>
                            setConfirmPassword(
                                event
                                    .target
                                    .value
                            )
                    }
                    autoComplete=
                        "new-password"
                    minLength="8"
                    maxLength="72"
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

                {success && (
                    <div
                        className=
                            "form-message success-message"
                    >
                        {success}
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
                            ? "Resetting..."
                            : "Reset Password"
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

export default ResetPasswordPage;