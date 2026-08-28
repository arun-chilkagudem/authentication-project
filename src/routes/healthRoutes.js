const express = require("express");

const {
    getHealth
} = require("../controllers/healthController");

const router = express.Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check application and database health
 *     responses:
 *       200:
 *         description: Application and database are healthy
 *       503:
 *         description: A required dependency is unavailable
 */
router.get("/health", getHealth);

module.exports = router;