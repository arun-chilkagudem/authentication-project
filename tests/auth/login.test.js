const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("POST /login", () => {
    beforeEach(async () => {
        await pool.query(`
            TRUNCATE TABLE
                password_reset_tokens,
                refresh_tokens,
                users
            RESTART IDENTITY
            CASCADE;
        `);

        const passwordHash =
            await bcrypt.hash("password123", 10);

        await pool.query(
            `
            INSERT INTO users (
                email,
                password_hash,
                role
            )
            VALUES ($1, $2, $3);
            `,
            [
                "arun@example.com",
                passwordHash,
                "admin"
            ]
        );
    });

    test("logs in successfully", async () => {
        const response = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            })
            .expect(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message)
            .toBe("Login successful");

        expect(response.body.accessToken)
            .toEqual(expect.any(String));

        expect(response.body.refreshToken)
            .toEqual(expect.any(String));

        expect(response.body.lastLogin)
            .toEqual(expect.any(String));

        const tokenCount =
            await pool.query(
                `
                SELECT COUNT(*)::integer AS count
                FROM refresh_tokens;
                `
            );

        expect(tokenCount.rows[0].count)
            .toBe(1);
    });

    test("rejects wrong password", async () => {
        const response = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "wrongpassword"
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid email or password"
        });
    });

    test("rejects unknown user", async () => {
        const response = await request(app)
            .post("/login")
            .send({
                email: "unknown@example.com",
                password: "password123"
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid email or password"
        });
    });

    test("creates exactly one refresh token", async () => {
        await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            });

        const result =
            await pool.query(`
                SELECT
                    id,
                    user_id,
                    token_hash,
                    revoked_at
                FROM refresh_tokens;
            `);

        expect(result.rows).toHaveLength(1);

        expect(result.rows[0].user_id)
            .toBe("1");

        expect(result.rows[0].token_hash.length)
            .toBeGreaterThan(40);

        expect(result.rows[0].revoked_at)
            .toBeNull();
    });
});