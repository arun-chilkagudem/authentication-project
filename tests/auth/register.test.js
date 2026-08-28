const request = require("supertest");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("POST /register", () => {
    beforeEach(async () => {
        await pool.query(
            `
            TRUNCATE TABLE
                password_reset_tokens,
                refresh_tokens,
                users
            RESTART IDENTITY
            CASCADE;
            `
        );
    });

    test("registers a valid user", async () => {
        const response = await request(app)
            .post("/register")
            .send({
                email: "arun.test@example.com",
                password: "password123"
            })
            .expect("Content-Type", /json/)
            .expect(201);

        expect(response.body).toEqual({
            success: true,
            message: "User registered successfully"
        });

        const databaseResult = await pool.query(
            `
            SELECT
                id,
                email,
                password_hash,
                role
            FROM users
            WHERE email = $1;
            `,
            ["arun.test@example.com"]
        );

        expect(databaseResult.rows).toHaveLength(1);

        const user = databaseResult.rows[0];

        expect(user.id).toBe("1");
        expect(user.email).toBe(
            "arun.test@example.com"
        );
        expect(user.role).toBe("user");

        expect(user.password_hash).not.toBe(
            "password123"
        );

        expect(user.password_hash).toMatch(
            /^\$2[aby]\$\d{2}\$/
        );
    });

    test("rejects a duplicate email", async () => {
        const payload = {
            email: "duplicate@example.com",
            password: "password123"
        };

        await request(app)
            .post("/register")
            .send(payload)
            .expect(201);

        const response = await request(app)
            .post("/register")
            .send(payload)
            .expect("Content-Type", /json/)
            .expect(409);

        expect(response.body).toEqual({
            success: false,
            message: "Email already registered"
        });

        const databaseResult = await pool.query(
            `
            SELECT COUNT(*)::integer AS count
            FROM users
            WHERE email = $1;
            `,
            [payload.email]
        );

        expect(databaseResult.rows[0].count).toBe(1);
    });

    test("rejects an invalid email", async () => {
        const response = await request(app)
            .post("/register")
            .send({
                email: "not-an-email",
                password: "password123"
            })
            .expect("Content-Type", /json/)
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Validation failed"
        );

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.email",
                    message:
                        "A valid email address is required"
                })
            ])
        );
    });

    test("rejects a short password", async () => {
        const response = await request(app)
            .post("/register")
            .send({
                email: "short@example.com",
                password: "123"
            })
            .expect("Content-Type", /json/)
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(
            "Validation failed"
        );

        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    field: "body.password",
                    message:
                        "Password must contain at least 8 characters"
                })
            ])
        );
    });
});