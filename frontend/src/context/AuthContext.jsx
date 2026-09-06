import {
    useEffect,
    useState
} from "react";

import {
    getProfile,
    login as loginRequest,
    logout as logoutRequest
} from "../services/authService";

import {
    clearTokens,
    getRefreshToken,
    setTokens
} from "../utils/tokenStorage";

import AuthContext from "./AuthContextDefinition";

const AuthProvider = ({
    children
}) => {
    const [
        user,
        setUser
    ] = useState(null);

    const [
        loading,
        setLoading
    ] = useState(true);

    useEffect(() => {
        let cancelled = false;

        const initializeSession =
            async () => {
                try {
                    const response =
                        await getProfile();

                    if (!cancelled) {
                        setUser(
                            response.user
                        );
                    }
                } catch {
                    clearTokens();

                    if (!cancelled) {
                        setUser(null);
                    }
                } finally {
                    if (!cancelled) {
                        setLoading(false);
                    }
                }
            };

        initializeSession();

        return () => {
            cancelled = true;
        };
    }, []);

    const login = async (
        email,
        password
    ) => {
        const response =
            await loginRequest(
                email,
                password
            );

        setTokens(
            response.accessToken,
            response.refreshToken
        );

        try {
            const profileResponse =
                await getProfile();

            setUser(
                profileResponse.user
            );

            return response;
        } catch (error) {
            clearTokens();
            setUser(null);

            throw error;
        }
    };

    const logout = async () => {
        const refreshToken =
            getRefreshToken();

        try {
            if (refreshToken) {
                await logoutRequest(
                    refreshToken
                );
            }
        } finally {
            clearTokens();
            setUser(null);
        }
    };

    const refreshUser =
        async () => {
            const response =
                await getProfile();

            setUser(
                response.user
            );

            return response.user;
        };

    const value = {
        user,
        loading,
        login,
        logout,
        refreshUser
    };

    return (
        <AuthContext.Provider
            value={value}
        >
            {children}
        </AuthContext.Provider>
    );
};

export {
    AuthProvider
};