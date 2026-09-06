import { Navigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

const AdminRoute = ({ children }) => {
    const {
        user,
        loading
    } = useAuth();

    if (loading) {
        return (
            <p>
                Loading session...
            </p>
        );
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (user.role !== "admin") {
        return (
            <Navigate
                to="/profile"
                replace
            />
        );
    }

    return children;
};

export default AdminRoute;