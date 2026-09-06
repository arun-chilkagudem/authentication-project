import {
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    register
} from "../services/authService";

const RegisterPage = () => {
    const navigate =
        useNavigate();

    const [email, setEmail] =
        useState("");

    const [
        password,
        setPassword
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
            password !==
            confirmPassword
        ) {
            setError(
                "Passwords do not match"
            );

            return;
        }

        setSubmitting(true);

        try {
            await register(
                email,
                password
            );

            setSuccess(
                "Registration successful. Redirecting to login..."
            );

            setTimeout(
                () => {
                    navigate(
                        "/login"
                    );
                },
                1000
            );
        } catch (requestError) {
            setError(
                requestError.message ||
                "Registration failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-card">
            <div className="auth-header">
                <h1>
                    Register
                </h1>

                <p>
                    Create a new account.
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

                <label
                    htmlFor="password"
                >
                    Password
                </label>

                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={
                        (event) =>
                            setPassword(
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
                    Confirm Password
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
                            ? "Creating account..."
                            : "Register"
                    }
                </button>
            </form>

            <div className="auth-links">
                <p>
                    Already have an
                    account?{" "}
                    <Link
                        to="/login"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </section>
    );
};

export default RegisterPage;