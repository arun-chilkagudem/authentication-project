const crypto = require("crypto");

const generatePasswordResetToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

const getPasswordResetExpiration = () => {
    const fifteenMinutes = 15 * 60 * 1000;

    return new Date(Date.now() + fifteenMinutes);
};

module.exports = {
    generatePasswordResetToken,
    getPasswordResetExpiration
};
    