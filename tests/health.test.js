const request = require("supertest");

const app = require("../src/app");

describe("GET /health", () => {
    test("returns application and database health", async () => {
        const response = await request(app)
            .get("/health")
            .expect("Content-Type", /json/)
            .expect(200);

        expect(response.body.status).toBe("UP");

        expect(response.body.application).toBe(
            "authentication_project"
        );

        expect(response.body.environment).toBe(
            "test"
        );

        expect(response.body.database).toEqual(
            expect.objectContaining({
                status: "UP",
                time: expect.any(String)
            })
        );

        expect(response.body.uptimeSeconds).toEqual(
            expect.any(Number)
        );

        expect(response.body.requestId).toEqual(
            expect.any(String)
        );

        expect(
            response.headers["x-request-id"]
        ).toBe(response.body.requestId);
    });
});