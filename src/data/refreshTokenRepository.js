const pool = require("../config/database");

const createRefreshToken = async (
    userId,
    tokenHash,
    expiresAt
) => {
    const result = await pool.query(
        `
        INSERT INTO refresh_tokens (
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

const findRefreshTokenByHash = async (tokenHash) => {
    const result = await pool.query(
        `
        SELECT
            id,
            user_id,
            token_hash,
            expires_at,
            revoked_at,
            created_at
        FROM refresh_tokens
        WHERE token_hash = $1;
        `,
        [tokenHash]
    );

    return result.rows[0];
};

const revokeRefreshToken = async (tokenHash) => {
    const result = await pool.query(
        `
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE token_hash = $1
          AND revoked_at IS NULL
        RETURNING id, revoked_at;
        `,
        [tokenHash]
    );

    return result.rows[0];
};

module.exports = {
    createRefreshToken,
    findRefreshTokenByHash,
    revokeRefreshToken
};