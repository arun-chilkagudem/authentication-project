const express = require("express");
const request = require("supertest");

describe("Rate limiting", () => {
    let app;

    beforeAll(() => {
        jest.resetModules();

        process.env.NODE_ENV = "development";

        const {
            loginLimiter,
            registrationLimiter,
            passwordResetLimiter,
            tokenLimiter
        } = require("../../src/middlewares/rateLimiters");

        app = express();
        app.use(express.json());

        app.post(
            "/login",
            loginLimiter,
            (req, res) => {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }
        );

        app.post(
            "/register",
            registrationLimiter,
            (req, res) => {
                return res.status(201).json({
                    success: true
                });
            }
        );

        app.post(
            "/forgot-password",
            passwordResetLimiter,
            (req, res) => {
                return res.status(200).json({
                    success: true
                });
            }
        );

        app.post(
            "/refresh",
            tokenLimiter,
            (req, res) => {
                return res.status(200).json({
                    success: true
                });
            }
        );
    });

    afterAll(() => {
        process.env.NODE_ENV = "test";
    });

    test("blocks the sixth failed login attempt", async () => {
        const payload = {
            email: "attacker@example.com",
            password: "wrongpassword"
        };

        for (let attempt = 1; attempt <= 5; attempt += 1) {
            await request(app)
                .post("/login")
                .send(payload)
                .expect(401);
        }

        const response = await request(app)
            .post("/login")
            .send(payload)
            .expect(429);

        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            "Too many failed login attempts. Please try again later."
        );
    });

    test("uses email as part of the login limit key", async () => {
        const firstEmail = {
            email: "first@example.com",
            password: "wrongpassword"
        };

        for (let attempt = 1; attempt <= 5; attempt += 1) {
            await request(app)
                .post("/login")
                .send(firstEmail)
                .expect(401);
        }

        await request(app)
            .post("/login")
            .send({
                email: "second@example.com",
                password: "wrongpassword"
            })
            .expect(401);
    });

    test("blocks the sixth registration attempt", async () => {
        for (let attempt = 1; attempt <= 5; attempt += 1) {
            await request(app)
                .post("/register")
                .send({
                    email: `user${attempt}@example.com`,
                    password: "password123"
                })
                .expect(201);
        }

        const response = await request(app)
            .post("/register")
            .send({
                email: "blocked@example.com",
                password: "password123"
            })
            .expect(429);

        expect(response.body.message).toBe(
            "Too many registration attempts. Please try again later."
        );
    });

    test("blocks the fourth password reset request", async () => {
        for (let attempt = 1; attempt <= 3; attempt += 1) {
            await request(app)
                .post("/forgot-password")
                .send({
                    email: `reset${attempt}@example.com`
                })
                .expect(200);
        }

        const response = await request(app)
            .post("/forgot-password")
            .send({
                email: "blocked@example.com"
            })
            .expect(429);

        expect(response.body.message).toBe(
            "Too many password reset requests. Please try again later."
        );
    });

    test("allows thirty token requests and blocks the thirty-first", async () => {
        for (let attempt = 1; attempt <= 30; attempt += 1) {
            await request(app)
                .post("/refresh")
                .send({
                    refreshToken: `token-${attempt}`
                })
                .expect(200);
        }

        const response = await request(app)
            .post("/refresh")
            .send({
                refreshToken: "token-31"
            })
            .expect(429);

        expect(response.body.message).toBe(
            "Too many token requests. Please try again later."
        );
    });
});
