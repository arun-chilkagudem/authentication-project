const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");

const server = app.listen(env.port, () => {
    logger.info(
        {
            port: env.port,
            environment: env.nodeEnv
        },
        "Authentication server started"
    );
});

module.exports = server;