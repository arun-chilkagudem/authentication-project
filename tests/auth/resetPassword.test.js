const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("POST /reset-password", () => {
    let resetToken;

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

        const forgot = await request(app)
            .post("/forgot-password")
            .send({
                email: "arun@example.com"
            });

        resetToken = forgot.body.resetToken;
    });

    test("resets password successfully", async () => {
        const response = await request(app)
            .post("/reset-password")
            .send({
                resetToken,
                newPassword: "newpassword123"
            })
            .expect(200);

        expect(response.body).toEqual({
            success: true,
            message: "Password reset successfully"
        });

        const login = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "newpassword123"
            })
            .expect(200);

        expect(login.body.success).toBe(true);
    });

    test("rejects reused reset token", async () => {
        await request(app)
            .post("/reset-password")
            .send({
                resetToken,
                newPassword: "newpassword123"
            });

        const response = await request(app)
            .post("/reset-password")
            .send({
                resetToken,
                newPassword: "anotherpassword123"
            })
            .expect(400);

        expect(response.body.message)
            .toBe(
                "Password reset token has already been used"
            );
    });

    test("rejects invalid reset token", async () => {
        const response = await request(app)
            .post("/reset-password")
            .send({
                resetToken: "invalid-token",
                newPassword: "password1234"
            })
            .expect(400);

        expect(response.body.message)
            .toBe(
                "Invalid password reset token"
            );
    });

    test("old password no longer works", async () => {
        await request(app)
            .post("/reset-password")
            .send({
                resetToken,
                newPassword: "newpassword123"
            });

        await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            })
            .expect(401);
    });
});