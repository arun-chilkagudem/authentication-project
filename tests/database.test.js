const pool = require("../src/config/database");

describe("Test database configuration", () => {
    test("Jest connects to the test database", async () => {
        const result = await pool.query(
            "SELECT current_database() AS database_name"
        );

        expect(result.rows[0].database_name).toBe(
            "authentication_project_test"
        );
    });
});