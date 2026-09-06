import { apiRequest } from "./api";

const register = async (
    email,
    password
) => {
    return apiRequest(
        "/register",
        {
            method: "POST",

            body: JSON.stringify({
                email,
                password
            })
        },
        false
    );
};

const login = async (
    email,
    password
) => {
    return apiRequest(
        "/login",
        {
            method: "POST",

            body: JSON.stringify({
                email,
                password
            })
        },
        false
    );
};

const logout = async (
    refreshToken
) => {
    return apiRequest(
        "/logout",
        {
            method: "POST",

            body: JSON.stringify({
                refreshToken
            })
        },
        false
    );
};

const getProfile = async () => {
    return apiRequest(
        "/profile"
    );
};

const getAdminDashboard = async () => {
    return apiRequest(
        "/admin/dashboard"
    );
};

const forgotPassword = async (
    email
) => {
    return apiRequest(
        "/forgot-password",
        {
            method: "POST",

            body: JSON.stringify({
                email
            })
        },
        false
    );
};

const resetPassword = async (
    resetToken,
    newPassword
) => {
    return apiRequest(
        "/reset-password",
        {
            method: "POST",

            body: JSON.stringify({
                resetToken,
                newPassword
            })
        },
        false
    );
};

export {
    register,
    login,
    logout,
    getProfile,
    getAdminDashboard,
    forgotPassword,
    resetPassword
};