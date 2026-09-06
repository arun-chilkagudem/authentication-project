import {
    Link
} from "react-router-dom";

const NotFoundPage = () => {
    return (
        <section className="page-card">
            <h1>
                404
            </h1>

            <p>
                The page you requested
                does not exist.
            </p>

            <Link
                className="button-link"
                to="/"
            >
                Return Home
            </Link>
        </section>
    );
};

export default NotFoundPage;