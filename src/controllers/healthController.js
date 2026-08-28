const pool = require("../config/database");
const env = require("../config/env");

const getHealth = async (req, res, next) => {
    try {
        const databaseResult = await pool.query(
            "SELECT NOW() AS database_time"
        );

        return res.status(200).json({
            status: "UP",
            application: "authentication_project",
            environment: env.nodeEnv,
            uptimeSeconds: Math.floor(process.uptime()),
            database: {
                status: "UP",
                time: databaseResult.rows[0].database_time
            },
            requestId: req.id
        });
    } catch (error) {
        error.statusCode = 503;
        next(error);
    }
};

module.exports = {
    getHealth
};