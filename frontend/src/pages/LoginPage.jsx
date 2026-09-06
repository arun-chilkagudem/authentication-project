import {
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

const LoginPage = () => {
    const navigate =
        useNavigate();

    const {
        login
    } = useAuth();

    const [email, setEmail] =
        useState("");

    const [
        password,
        setPassword
    ] = useState("");

    const [
        submitting,
        setSubmitting
    ] = useState(false);

    const [
        error,
        setError
    ] = useState("");

    const handleSubmit = async (
        event
    ) => {
        event.preventDefault();

        setError("");
        setSubmitting(true);

        try {
            await login(
                email,
                password
            );

            navigate(
                "/profile",
                {
                    replace: true
                }
            );
        } catch (requestError) {
            setError(
                requestError.message ||
                "Login failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="auth-card">
            <div className="auth-header">
                <h1>
                    Login
                </h1>

                <p>
                    Sign in to your account.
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
                        "current-password"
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

                <button
                    type="submit"
                    disabled={
                        submitting
                    }
                >
                    {
                        submitting
                            ? "Signing in..."
                            : "Login"
                    }
                </button>
            </form>

            <div className="auth-links">
                <Link
                    to="/forgot-password"
                >
                    Forgot password?
                </Link>

                <p>
                    Don't have an
                    account?{" "}
                    <Link
                        to="/register"
                    >
                        Register
                    </Link>
                </p>
            </div>
        </section>
    );
};

export default LoginPage;
