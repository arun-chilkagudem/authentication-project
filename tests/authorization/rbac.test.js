const request = require("supertest");
const bcrypt = require("bcrypt");

const app = require("../../src/app");
const pool = require("../../src/config/database");

describe("Role-Based Access Control", () => {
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

    const createUserAndLogin = async ({
        email,
        password,
        role
    }) => {
        const passwordHash = await bcrypt.hash(
            password,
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
                email,
                passwordHash,
                role
            ]
        );

        const loginResponse = await request(app)
            .post("/login")
            .send({
                email,
                password
            })
            .expect(200);

        return loginResponse.body.accessToken;
    };

    test("allows admin to access admin dashboard", async () => {
        const accessToken = await createUserAndLogin({
            email: "admin@example.com",
            password: "password123",
            role: "admin"
        });

        const response = await request(app)
            .get("/admin/dashboard")
            .set(
                "Authorization",
                `Bearer ${accessToken}`
            )
            .expect(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "Admin dashboard accessed successfully"
        );

        expect(response.body.user.role).toBe(
            "admin"
        );
    });

    test("blocks normal user from admin dashboard", async () => {
        const accessToken = await createUserAndLogin({
            email: "user@example.com",
            password: "password123",
            role: "user"
        });

        const response = await request(app)
            .get("/admin/dashboard")
            .set(
                "Authorization",
                `Bearer ${accessToken}`
            )
            .expect(403);

        expect(response.body).toEqual({
            success: false,
            message:
                "You do not have permission to access this resource"
        });
    });

    test("blocks unauthenticated request from admin dashboard", async () => {
        const response = await request(app)
            .get("/admin/dashboard")
            .expect(401);

        expect(response.body).toEqual({
            success: false,
            message: "Access token is required"
        });
    });

    test("allows normal user to access profile", async () => {
        const accessToken = await createUserAndLogin({
            email: "user@example.com",
            password: "password123",
            role: "user"
        });

        const response = await request(app)
            .get("/profile")
            .set(
                "Authorization",
                `Bearer ${accessToken}`
            )
            .expect(200);

        expect(response.body.success).toBe(true);

        expect(response.body.user).toEqual({
            id: "1",
            email: "user@example.com",
            role: "user"
        });
    });

    test("allows admin to access profile", async () => {
        const accessToken = await createUserAndLogin({
            email: "admin@example.com",
            password: "password123",
            role: "admin"
        });

        const response = await request(app)
            .get("/profile")
            .set(
                "Authorization",
                `Bearer ${accessToken}`
            )
            .expect(200);

        expect(response.body.user.role).toBe(
            "admin"
        );
    });
});