const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

const getAccessToken = () => {
    return localStorage.getItem(
        ACCESS_TOKEN_KEY
    );
};

const getRefreshToken = () => {
    return localStorage.getItem(
        REFRESH_TOKEN_KEY
    );
};

const setTokens = (
    accessToken,
    refreshToken
) => {
    localStorage.setItem(
        ACCESS_TOKEN_KEY,
        accessToken
    );

    localStorage.setItem(
        REFRESH_TOKEN_KEY,
        refreshToken
    );
};

const setAccessToken = (
    accessToken
) => {
    localStorage.setItem(
        ACCESS_TOKEN_KEY,
        accessToken
    );
};

const clearTokens = () => {
    localStorage.removeItem(
        ACCESS_TOKEN_KEY
    );

    localStorage.removeItem(
        REFRESH_TOKEN_KEY
    );
};

export {
    getAccessToken,
    getRefreshToken,
    setTokens,
    setAccessToken,
    clearTokens
};