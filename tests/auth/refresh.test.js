const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("POST /refresh", () => {
    beforeEach(async () => {
        await pool.query(`
            TRUNCATE TABLE
                password_reset_tokens,
                refresh_tokens,
                users
            RESTART IDENTITY
            CASCADE;
        `);

        const passwordHash = await bcrypt.hash(
            "password123",
            10
        );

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

    test("rotates a valid refresh token", async () => {
        const loginResponse = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            })
            .expect(200);

        const oldRefreshToken =
            loginResponse.body.refreshToken;

        const refreshResponse = await request(app)
            .post("/refresh")
            .send({
                refreshToken: oldRefreshToken
            })
            .expect(200);

        expect(refreshResponse.body.success).toBe(true);
        expect(refreshResponse.body.message).toBe(
            "Token refreshed successfully"
        );

        expect(
            refreshResponse.body.accessToken
        ).toEqual(expect.any(String));

        expect(
            refreshResponse.body.refreshToken
        ).toEqual(expect.any(String));

        expect(
            refreshResponse.body.refreshToken
        ).not.toBe(oldRefreshToken);

        const result = await pool.query(`
            SELECT
                id,
                revoked_at
            FROM refresh_tokens
            ORDER BY id;
        `);

        expect(result.rows).toHaveLength(2);
        expect(result.rows[0].revoked_at).not.toBeNull();
        expect(result.rows[1].revoked_at).toBeNull();
    });

    test("rejects reuse of a rotated refresh token", async () => {
        const loginResponse = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            })
            .expect(200);

        const oldRefreshToken =
            loginResponse.body.refreshToken;

        await request(app)
            .post("/refresh")
            .send({
                refreshToken: oldRefreshToken
            })
            .expect(200);

        const response = await request(app)
            .post("/refresh")
            .send({
                refreshToken: oldRefreshToken
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Refresh token has been revoked"
        });
    });

    test("rejects an invalid refresh token", async () => {
        const response = await request(app)
            .post("/refresh")
            .send({
                refreshToken: "invalid-token"
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid or expired refresh token"
        });
    });

    test("rejects a missing refresh token", async () => {
        const response = await request(app)
            .post("/refresh")
            .send({})
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Validation failed"
        );

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.refreshToken",
                    message:
                        "Refresh token is required"
                })
            ])
        );
    });
});