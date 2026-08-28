const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const env = require("./config/env");
const swaggerSpec = require("./config/swagger");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");

const requestLogger =
    require("./middlewares/requestLogger");

const authenticateToken =
    require("./middlewares/authMiddleware");

const authorizeRole =
    require("./middlewares/authorizeRole");

const errorHandler =
    require("./middlewares/errorHandler");

const app = express();

if (env.isProduction) {
    app.set("trust proxy", 1);
}

const configuredOrigins = env.clientOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const allowedOrigins = [
    ...new Set([
        ...configuredOrigins,
        ...(env.isProduction
            ? []
            : [`http://localhost:${env.port}`])
    ])
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error(
            "Origin is not permitted by CORS"
        );

        error.statusCode = 403;

        return callback(error);
    },

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Request-ID"
    ],

    exposedHeaders: [
        "X-Request-ID",
        "RateLimit",
        "RateLimit-Policy",
        "Retry-After"
    ],

    credentials: false,

    optionsSuccessStatus: 204
};

app.use(requestLogger);

app.use(
    helmet({
        crossOriginResourcePolicy: {
            policy: "same-site"
        },
        contentSecurityPolicy:
            env.isProduction
                ? undefined
                : false
    })
);

app.use(cors(corsOptions));

app.use(
    express.json({
        limit: "20kb"
    })
);

if (!env.isProduction) {
    app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerSpec, {
            explorer: true
        })
    );

    app.get("/api-docs.json", (req, res) => {
        return res
            .status(200)
            .json(swaggerSpec);
    });

    app.get("/", (req, res) => {
        return res.send(
            "Welcome to the home page"
        );
    });

    app.get("/about", (req, res) => {
        return res.send(
            "This is the about page"
        );
    });

    app.get("/contact", (req, res) => {
        return res.send(
            "This is the contact page"
        );
    });

    app.get("/users/:id", (req, res) => {
        return res.send(
            `User ID is ${req.params.id}`
        );
    });

    app.get(
        "/users/:userId/posts/:postId",
        (req, res) => {
            return res.send(
                `User ID: ${req.params.userId}, ` +
                `Post ID: ${req.params.postId}`
            );
        }
    );

    app.get("/search", (req, res) => {
        const name = req.query.name;

        if (!name) {
            return res
                .status(400)
                .send(
                    "Please provide a name to search"
                );
        }

        return res.send(
            `Search query: ${name}`
        );
    });
}

app.use(healthRoutes);
app.use(authRoutes);

app.get(
    "/profile",
    authenticateToken,
    (req, res) => {
        return res.status(200).json({
            success: true,
            message:
                "Protected profile accessed successfully",
            user: {
                id: req.user.id,
                email: req.user.email,
                role: req.user.role
            }
        });
    }
);

app.get(
    "/admin/dashboard",
    authenticateToken,
    authorizeRole("admin"),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message:
                "Admin dashboard accessed successfully",
            user: req.user
        });
    }
);

app.use(errorHandler);

module.exports = app;