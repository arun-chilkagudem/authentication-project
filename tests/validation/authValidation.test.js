const request = require("supertest");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("Authentication request validation", () => {
    beforeEach(async () => {
        await pool.query(`
            TRUNCATE TABLE
                password_reset_tokens,
                refresh_tokens,
                users
            RESTART IDENTITY
            CASCADE;
        `);
    });

    test("register rejects missing email", async () => {
        const response = await request(app)
            .post("/register")
            .send({
                password: "password123"
            })
            .expect(400);

        expect(response.body).toEqual(
            expect.objectContaining({
                success: false,
                message: "Validation failed"
            })
        );

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.email",
                    message: "Email is required"
                })
            ])
        );
    });

    test("register rejects missing password", async () => {
        const response = await request(app)
            .post("/register")
            .send({
                email: "user@example.com"
            })
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.password",
                    message: "Password is required"
                })
            ])
        );
    });

    test("register rejects password longer than 72 characters", async () => {
        const response = await request(app)
            .post("/register")
            .send({
                email: "user@example.com",
                password: "a".repeat(73)
            })
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.password",
                    message:
                        "Password must contain at most 72 characters"
                })
            ])
        );
    });

    test("login normalizes email casing and spaces", async () => {
        const registerResponse = await request(app)
            .post("/register")
            .send({
                email: "normalized@example.com",
                password: "password123"
            });

        expect(registerResponse.status).toBe(201);

        const response = await request(app)
            .post("/login")
            .send({
                email: "  NORMALIZED@EXAMPLE.COM  ",
                password: "password123"
            })
            .expect(200);

        expect(response.body.success).toBe(true);
    });

    test("login rejects missing password", async () => {
        const response = await request(app)
            .post("/login")
            .send({
                email: "user@example.com"
            })
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.password",
                    message: "Password is required"
                })
            ])
        );
    });

    test("forgot-password rejects missing email", async () => {
        const response = await request(app)
            .post("/forgot-password")
            .send({})
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.email",
                    message: "Email is required"
                })
            ])
        );
    });

    test("reset-password rejects missing reset token", async () => {
        const response = await request(app)
            .post("/reset-password")
            .send({
                newPassword: "password123"
            })
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.resetToken",
                    message: "Reset token is required"
                })
            ])
        );
    });

    test("reset-password rejects short new password", async () => {
        const response = await request(app)
            .post("/reset-password")
            .send({
                resetToken: "test-token",
                newPassword: "123"
            })
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.newPassword",
                    message:
                        "Password must contain at least 8 characters"
                })
            ])
        );
    });

    test("refresh rejects empty refresh token", async () => {
        const response = await request(app)
            .post("/refresh")
            .send({
                refreshToken: ""
            })
            .expect(400);

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.refreshToken",
                    message: "Refresh token is required"
                })
            ])
        );
    });

    test("logout rejects empty refresh token", async () => {
        const response = await request(app)
            .post("/logout")
            .send({
                refreshToken: ""
            })
            .expect(400);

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