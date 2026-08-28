const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("POST /logout", () => {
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

    test("revokes a valid refresh token", async () => {
        const loginResponse = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            })
            .expect(200);

        const refreshToken =
            loginResponse.body.refreshToken;

        const logoutResponse = await request(app)
            .post("/logout")
            .send({
                refreshToken
            })
            .expect(200);

        expect(logoutResponse.body).toEqual({
            success: true,
            message: "Logout successful"
        });

        const result = await pool.query(`
            SELECT revoked_at
            FROM refresh_tokens;
        `);

        expect(result.rows).toHaveLength(1);
        expect(result.rows[0].revoked_at).not.toBeNull();
    });

    test("rejects reuse of a logged-out token", async () => {
        const loginResponse = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            })
            .expect(200);

        const refreshToken =
            loginResponse.body.refreshToken;

        await request(app)
            .post("/logout")
            .send({
                refreshToken
            })
            .expect(200);

        const response = await request(app)
            .post("/refresh")
            .send({
                refreshToken
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Refresh token has been revoked"
        });
    });

    test("rejects an unknown refresh token", async () => {
        const response = await request(app)
            .post("/logout")
            .send({
                refreshToken: "unknown-token"
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Refresh token not recognized"
        });
    });

    test("rejects a missing refresh token", async () => {
        const response = await request(app)
            .post("/logout")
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
                    message: "Refresh token is required"
                })
            ])
        );
    });
});