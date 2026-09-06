import {
    useEffect,
    useState
} from "react";

import {
    getAdminDashboard
} from "../services/authService";

const AdminPage = () => {
    const [
        message,
        setMessage
    ] = useState("");

    const [
        error,
        setError
    ] = useState("");

    const [
        loading,
        setLoading
    ] = useState(true);

    useEffect(() => {
        const loadAdminDashboard =
            async () => {
                try {
                    const response =
                        await getAdminDashboard();

                    setMessage(
                        response.message
                    );
                } catch (
                    requestError
                ) {
                    setError(
                        requestError.message ||
                        "Unable to load admin dashboard"
                    );
                } finally {
                    setLoading(false);
                }
            };

        loadAdminDashboard();
    }, []);

    return (
        <section className="page-card">
            <h1>
                Admin Dashboard
            </h1>

            {loading && (
                <p>
                    Loading admin data...
                </p>
            )}

            {error && (
                <div
                    className=
                        "form-message error-message"
                >
                    {error}
                </div>
            )}

            {message && (
                <div className="admin-panel">
                    <p>
                        {message}
                    </p>
                </div>
            )}
        </section>
    );
};

export default AdminPage;