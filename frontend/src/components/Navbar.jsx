import {
    Link,
    NavLink
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

const Navbar = () => {
    const {
        user,
        loading,
        logout
    } = useAuth();

    const handleLogout = async () => {
        await logout();
    };

    const getNavClassName = ({
        isActive
    }) => {
        return isActive
            ? "nav-link active"
            : "nav-link";
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link
                    className="navbar-brand"
                    to="/"
                >
                    Authentication App
                </Link>

                <div className="navbar-links">
                    <NavLink
                        className={
                            getNavClassName
                        }
                        to="/"
                    >
                        Home
                    </NavLink>

                    {!loading && !user && (
                        <>
                            <NavLink
                                className={
                                    getNavClassName
                                }
                                to="/login"
                            >
                                Login
                            </NavLink>

                            <NavLink
                                className={
                                    getNavClassName
                                }
                                to="/register"
                            >
                                Register
                            </NavLink>
                        </>
                    )}

                    {!loading && user && (
                        <>
                            <NavLink
                                className={
                                    getNavClassName
                                }
                                to="/profile"
                            >
                                Profile
                            </NavLink>

                            {
                                user.role ===
                                    "admin" && (
                                    <NavLink
                                        className={
                                            getNavClassName
                                        }
                                        to="/admin"
                                    >
                                        Admin
                                    </NavLink>
                                )
                            }

                            <button
                                className=
                                    "nav-logout-button"
                                type="button"
                                onClick={
                                    handleLogout
                                }
                            >
                                Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;