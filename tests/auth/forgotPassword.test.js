const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("POST /forgot-password", () => {
    beforeEach(async () => {
        await pool.query(`
            TRUNCATE TABLE
                password_reset_tokens,
                refresh_tokens,
                users
            RESTART IDENTITY
            CASCADE;
        `);

        const hash = await bcrypt.hash(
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
            VALUES ($1,$2,$3);
            `,
            [
                "arun@example.com",
                hash,
                "admin"
            ]
        );
    });

    test("creates password reset token", async () => {
        const response = await request(app)
            .post("/forgot-password")
            .send({
                email: "arun@example.com"
            })
            .expect(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "If that email exists, a password reset link has been generated"
        );

        expect(response.body.resetToken)
            .toEqual(expect.any(String));

        const result = await pool.query(`
            SELECT *
            FROM password_reset_tokens;
        `);

        expect(result.rows).toHaveLength(1);

        expect(result.rows[0].used_at)
            .toBeNull();
    });

    test("does not expose reset token in production", async () => {
        const originalNodeEnv =
            process.env.NODE_ENV;

        process.env.NODE_ENV =
            "production";

        try {
            const response =
                await request(app)
                    .post(
                        "/forgot-password"
                    )
                    .send({
                        email:
                            "arun@example.com"
                    })
                    .expect(200);

            expect(
                response.body.success
            ).toBe(true);

            expect(
                response.body.message
            ).toBe(
                "If that email exists, a password reset link has been generated"
            );

            expect(
                response.body
            ).not.toHaveProperty(
                "resetToken"
            );

            const result =
                await pool.query(`
                    SELECT *
                    FROM password_reset_tokens;
                `);

            expect(
                result.rows
            ).toHaveLength(1);

            expect(
                result.rows[0].used_at
            ).toBeNull();
        } finally {
            process.env.NODE_ENV =
                originalNodeEnv;
        }
    });

    test("returns same response for unknown email", async () => {
        const response = await request(app)
            .post("/forgot-password")
            .send({
                email: "unknown@example.com"
            })
            .expect(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "If that email exists, a password reset link has been generated"
        );

        const result = await pool.query(`
            SELECT COUNT(*)::integer AS count
            FROM password_reset_tokens;
        `);

        expect(result.rows[0].count).toBe(0);
    });

    test("rejects invalid email", async () => {
        const response = await request(app)
            .post("/forgot-password")
            .send({
                email: "not-email"
            })
            .expect(400);

        expect(response.body.success)
            .toBe(false);
    });
});