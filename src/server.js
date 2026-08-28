const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");
const pool = require("./config/database");

let server;

const startServer = async () => {
    try {
        await pool.query("SELECT 1");

        logger.info(
            "PostgreSQL connection verified"
        );

        server = app.listen(env.port, () => {
            logger.info(
                {
                    port: env.port,
                    environment: env.nodeEnv
                },
                "Authentication server started"
            );
        });
    } catch (error) {
        logger.fatal(
            {
                err: error
            },
            "Server startup failed"
        );

        await pool.end();

        process.exit(1);
    }
};

const shutdown = (signal) => {
    logger.info(
        {
            signal
        },
        "Shutdown signal received"
    );

    if (!server) {
        pool.end()
            .then(() => {
                process.exit(0);
            })
            .catch((error) => {
                logger.error(
                    {
                        err: error
                    },
                    "Error closing PostgreSQL pool"
                );

                process.exit(1);
            });

        return;
    }

    server.close(async (serverError) => {
        if (serverError) {
            logger.error(
                {
                    err: serverError
                },
                "Error closing HTTP server"
            );
        }

        try {
            await pool.end();

            logger.info(
                "PostgreSQL connection pool closed"
            );
        } catch (databaseError) {
            logger.error(
                {
                    err: databaseError
                },
                "Error closing PostgreSQL pool"
            );

            process.exit(1);
        }

        logger.info(
            "Server shutdown complete"
        );

        process.exit(
            serverError ? 1 : 0
        );
    });

    setTimeout(() => {
        logger.error(
            "Graceful shutdown timed out"
        );

        process.exit(1);
    }, 10000).unref();
};

process.on("SIGTERM", () => {
    shutdown("SIGTERM");
});

process.on("SIGINT", () => {
    shutdown("SIGINT");
});

startServer();