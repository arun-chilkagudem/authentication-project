const pool = require("../config/database");

const createPasswordResetToken = async (
    userId,
    tokenHash,
    expiresAt
) => {
    const result = await pool.query(
        `
        INSERT INTO password_reset_tokens (
            user_id,
            token_hash,
            expires_at
        )
        VALUES ($1, $2, $3)
        RETURNING
            id,
            user_id,
            expires_at,
            created_at;
        `,
        [userId, tokenHash, expiresAt]
    );

    return result.rows[0];
};

const findPasswordResetTokenByHash = async (tokenHash) => {
    const result = await pool.query(
        `
        SELECT
            id,
            user_id,
            token_hash,
            expires_at,
            used_at,
            created_at
        FROM password_reset_tokens
        WHERE token_hash = $1;
        `,
        [tokenHash]
    );

    return result.rows[0];
};

const markPasswordResetTokenUsed = async (tokenHash) => {
    const result = await pool.query(
        `
        UPDATE password_reset_tokens
        SET used_at = NOW()
        WHERE token_hash = $1
          AND used_at IS NULL
        RETURNING
            id,
            used_at;
        `,
        [tokenHash]
    );

    return result.rows[0];
};

module.exports = {
    createPasswordResetToken,
    findPasswordResetTokenByHash,
    markPasswordResetTokenUsed
};