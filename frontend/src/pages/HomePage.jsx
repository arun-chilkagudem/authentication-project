import {
    Link
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

const HomePage = () => {
    const {
        user
    } = useAuth();

    return (
        <section className="page-card">
            <h1>
                Full-Stack Authentication Application
            </h1>

            <p>
                This React frontend is connected
                to the Node.js, Express, and
                PostgreSQL authentication backend.
            </p>

            {!user && (
                <div className="home-actions">
                    <Link
                        className="button-link"
                        to="/register"
                    >
                        Create Account
                    </Link>

                    <Link
                        className="button-link secondary"
                        to="/login"
                    >
                        Login
                    </Link>
                </div>
            )}

            {user && (
                <div className="welcome-box">
                    <p>
                        You are signed in as:
                    </p>

                    <strong>
                        {user.email}
                    </strong>

                    <p>
                        Role: {user.role}
                    </p>

                    <Link
                        className="button-link"
                        to="/profile"
                    >
                        View Profile
                    </Link>
                </div>
            )}
        </section>
    );
};

export default HomePage;