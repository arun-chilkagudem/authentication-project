import {
    clearTokens,
    getAccessToken,
    getRefreshToken,
    setTokens
} from "../utils/tokenStorage";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:3000";

let refreshPromise = null;

const parseResponse = async (response) => {
    const contentType =
        response.headers.get(
            "content-type"
        ) || "";

    if (
        contentType.includes(
            "application/json"
        )
    ) {
        return response.json();
    }

    return null;
};

const refreshTokens = async () => {
    const refreshToken =
        getRefreshToken();

    if (!refreshToken) {
        throw new Error(
            "No refresh token available"
        );
    }

    if (!refreshPromise) {
        refreshPromise = fetch(
            `${API_BASE_URL}/refresh`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    refreshToken
                })
            }
        )
            .then(async (response) => {
                const data =
                    await parseResponse(
                        response
                    );

                if (!response.ok) {
                    clearTokens();

                    throw new Error(
                        data?.message ||
                        "Session refresh failed"
                    );
                }

                setTokens(
                    data.accessToken,
                    data.refreshToken
                );

                return data.accessToken;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

const apiRequest = async (
    path,
    options = {},
    retryOnUnauthorized = true
) => {
    const accessToken =
        getAccessToken();

    const headers = {
        "Content-Type":
            "application/json",

        ...(options.headers || {})
    };

    if (accessToken) {
        headers.Authorization =
            `Bearer ${accessToken}`;
    }

    const response = await fetch(
        `${API_BASE_URL}${path}`,
        {
            ...options,
            headers
        }
    );

    if (
        response.status === 401 &&
        retryOnUnauthorized &&
        getRefreshToken()
    ) {
        await refreshTokens();

        return apiRequest(
            path,
            options,
            false
        );
    }

    const data =
        await parseResponse(
            response
        );

    if (!response.ok) {
        const error = new Error(
            data?.message ||
            "Request failed"
        );

        error.status =
            response.status;

        error.data = data;

        throw error;
    }

    return data;
};

export {
    API_BASE_URL,
    apiRequest
};
