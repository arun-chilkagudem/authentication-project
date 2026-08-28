const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("Security behavior", () => {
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

    test("rejects SQL injection login attempt", async () => {
        const response = await request(app)
            .post("/login")
            .send({
                email: "' OR '1'='1",
                password: "anything"
            })
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Validation failed"
        );
    });

    test("does not authenticate unknown SQL-like input", async () => {
        const response = await request(app)
            .post("/login")
            .send({
                email: "attack@example.com",
                password: "' OR '1'='1"
            })
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Invalid email or password"
        });
    });

    test("allows configured CORS origin", async () => {
        const response = await request(app)
            .get("/")
            .set(
                "Origin",
                "http://localhost:5173"
            )
            .expect(200);

        expect(
            response.headers[
                "access-control-allow-origin"
            ]
        ).toBe("http://localhost:5173");
    });

    test("blocks untrusted CORS origin", async () => {
        const response = await request(app)
            .get("/")
            .set(
                "Origin",
                "https://untrusted.example"
            )
            .expect(403);

        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            "Origin is not permitted by CORS"
        );

        expect(response.body.requestId).toEqual(
            expect.any(String)
        );
    });

    test("sets Helmet security headers", async () => {
        const response = await request(app)
            .get("/")
            .expect(200);

        expect(
            response.headers[
                "x-content-type-options"
            ]
        ).toBe("nosniff");

        expect(
            response.headers["x-frame-options"]
        ).toBe("SAMEORIGIN");

        expect(
            response.headers[
                "content-security-policy"
            ]
        ).toEqual(expect.any(String));

        expect(
            response.headers[
                "strict-transport-security"
            ]
        ).toEqual(expect.any(String));
    });

    test("returns request ID header", async () => {
        const response = await request(app)
            .get("/")
            .expect(200);

        expect(
            response.headers["x-request-id"]
        ).toEqual(expect.any(String));
    });

    test("preserves incoming request ID", async () => {
        const requestId =
            "test-request-id-12345";

        const response = await request(app)
            .get("/")
            .set("X-Request-ID", requestId)
            .expect(200);

        expect(
            response.headers["x-request-id"]
        ).toBe(requestId);
    });
});