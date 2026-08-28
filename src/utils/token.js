const crypto = require("crypto");

const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

const getTokenExpirationDate = (token) => {
    const payload = JSON.parse(
        Buffer.from(
            token.split(".")[1],
            "base64url"
        ).toString("utf8")
    );

    return new Date(payload.exp * 1000);
};

module.exports = {
    hashToken,
    getTokenExpirationDate
};