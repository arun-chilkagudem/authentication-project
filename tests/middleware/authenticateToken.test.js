const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("JWT Authentication Middleware", () => {
    let accessToken;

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
            VALUES ($1,$2,$3);
            `,
            [
                "arun@example.com",
                passwordHash,
                "admin"
            ]
        );

        const login = await request(app)
            .post("/login")
            .send({
                email: "arun@example.com",
                password: "password123"
            });

        accessToken = login.body.accessToken;
    });

    test("allows access with valid JWT", async () => {
        const response = await request(app)
            .get("/profile")
            .set(
                "Authorization",
                `Bearer ${accessToken}`
            )
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.user.email)
            .toBe("arun@example.com");
    });

    test("rejects missing Authorization header", async () => {
        const response = await request(app)
            .get("/profile")
            .expect(401);

        expect(response.body.message)
            .toBe("Access token is required");
    });

    test("rejects malformed Authorization header", async () => {
        const response = await request(app)
            .get("/profile")
            .set(
                "Authorization",
                accessToken
            )
            .expect(401);

        expect(response.body.message)
            .toBe("Invalid authorization header");
    });

    test("rejects invalid JWT", async () => {
        const response = await request(app)
            .get("/profile")
            .set(
                "Authorization",
                "Bearer invalid-token"
            )
            .expect(401);

        expect(response.body.message)
            .toBe("Invalid or expired access token");
    });

    test("rejects expired JWT", async () => {
        // We'll implement this after adding
        // controllable JWT expiration in tests.
    });
});