const pool = require("../config/database");

const findUserByEmail = async (email) => {
    const result = await pool.query(
        `
        SELECT
            id,
            email,
            password_hash,
            role,
            phone,
            created_at,
            updated_at,
            last_login
        FROM users
        WHERE email = $1
        `,
        [email]
    );

    return result.rows[0];
};

const createUser = async (email, passwordHash) => {
    const result = await pool.query(
        `
        INSERT INTO users (
            email,
            password_hash
        )
        VALUES ($1, $2)
        RETURNING
            id,
            email,
            role,
            phone,
            created_at,
            updated_at,
            last_login;
        `,
        [email, passwordHash]
    );

    return result.rows[0];
};

const updateLastLogin = async (userId) => {
    const result = await pool.query(
        `
        UPDATE users
        SET
            last_login = NOW(),
            updated_at = NOW()
        WHERE id = $1
        RETURNING last_login;
        `,
        [userId]
    );

    return result.rows[0];
};


const findUserById = async (userId) => {
    const result = await pool.query(
        `
        SELECT
            id,
            email,
            role,
            phone,
            created_at,
            updated_at,
            last_login
        FROM users
        WHERE id = $1;
        `,
        [userId]
    );

    return result.rows[0];
};

const updateUserPassword = async (
    userId,
    passwordHash
) => {
    const result = await pool.query(
        `
        UPDATE users
        SET
            password_hash = $2,
            updated_at = NOW()
        WHERE id = $1
        RETURNING
            id,
            email,
            updated_at;
        `,
        [userId, passwordHash]
    );

    return result.rows[0];
};

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    updateLastLogin,
    updateUserPassword
};