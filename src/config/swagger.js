const swaggerJsdoc = require("swagger-jsdoc");

const env = require("./env");

const swaggerDefinition = {
    openapi: "3.0.3",

    info: {
        title: "Authentication Project API",
        version: "1.0.0",
        description:
            "Express and PostgreSQL authentication API with JWT, refresh-token rotation, RBAC, password reset, validation, rate limiting and health checks."
    },

    servers: [
        {
            url: `http://localhost:${env.port}`,
            description: "Local development server"
        }
    ],

    tags: [
        {
            name: "Authentication",
            description: "Registration, login and token operations"
        },
        {
            name: "Password Recovery",
            description: "Password-reset operations"
        },
        {
            name: "Protected",
            description: "Authenticated and role-protected endpoints"
        },
        {
            name: "Health",
            description: "Application health information"
        }
    ],

    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        },

        schemas: {
            ErrorResponse: {
                type: "object",
                required: [
                    "success",
                    "message"
                ],
                properties: {
                    success: {
                        type: "boolean",
                        example: false
                    },
                    message: {
                        type: "string",
                        example: "Invalid email or password"
                    },
                    requestId: {
                        type: "string",
                        format: "uuid"
                    }
                }
            },

            ValidationErrorResponse: {
                type: "object",
                required: [
                    "success",
                    "message",
                    "errors"
                ],
                properties: {
                    success: {
                        type: "boolean",
                        example: false
                    },
                    message: {
                        type: "string",
                        example: "Validation failed"
                    },
                    errors: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                field: {
                                    type: "string",
                                    example: "body.email"
                                },
                                message: {
                                    type: "string",
                                    example:
                                        "A valid email address is required"
                                }
                            }
                        }
                    }
                }
            },

            RegisterRequest: {
                type: "object",
                required: [
                    "email",
                    "password"
                ],
                properties: {
                    email: {
                        type: "string",
                        format: "email",
                        example: "user@example.com"
                    },
                    password: {
                        type: "string",
                        format: "password",
                        minLength: 8,
                        maxLength: 72,
                        example: "password123"
                    }
                }
            },

            LoginRequest: {
                type: "object",
                required: [
                    "email",
                    "password"
                ],
                properties: {
                    email: {
                        type: "string",
                        format: "email",
                        example: "arun@example.com"
                    },
                    password: {
                        type: "string",
                        format: "password",
                        example: "newpassword123"
                    }
                }
            },

            TokenPair: {
                type: "object",
                required: [
                    "accessToken",
                    "refreshToken"
                ],
                properties: {
                    accessToken: {
                        type: "string",
                        example: "eyJhbGciOiJIUzI1NiIs..."
                    },
                    refreshToken: {
                        type: "string",
                        example: "eyJhbGciOiJIUzI1NiIs..."
                    }
                }
            },

            LoginResponse: {
                allOf: [
                    {
                        $ref:
                            "#/components/schemas/TokenPair"
                    },
                    {
                        type: "object",
                        properties: {
                            success: {
                                type: "boolean",
                                example: true
                            },
                            message: {
                                type: "string",
                                example: "Login successful"
                            },
                            lastLogin: {
                                type: "string",
                                format: "date-time"
                            }
                        }
                    }
                ]
            },

            RefreshTokenRequest: {
                type: "object",
                required: [
                    "refreshToken"
                ],
                properties: {
                    refreshToken: {
                        type: "string",
                        example: "eyJhbGciOiJIUzI1NiIs..."
                    }
                }
            },

            ForgotPasswordRequest: {
                type: "object",
                required: [
                    "email"
                ],
                properties: {
                    email: {
                        type: "string",
                        format: "email",
                        example: "arun@example.com"
                    }
                }
            },

            ResetPasswordRequest: {
                type: "object",
                required: [
                    "resetToken",
                    "newPassword"
                ],
                properties: {
                    resetToken: {
                        type: "string",
                        example: "a1b2c3d4..."
                    },
                    newPassword: {
                        type: "string",
                        format: "password",
                        minLength: 8,
                        maxLength: 72,
                        example: "newpassword123"
                    }
                }
            },

            User: {
                type: "object",
                properties: {
                    id: {
                        type: "string",
                        example: "1"
                    },
                    email: {
                        type: "string",
                        format: "email",
                        example: "arun@example.com"
                    },
                    role: {
                        type: "string",
                        enum: [
                            "user",
                            "moderator",
                            "admin"
                        ],
                        example: "admin"
                    }
                }
            }
        }
    }
};

const swaggerSpec = swaggerJsdoc({
    definition: swaggerDefinition,
    apis: [
        "./src/routes/*.js"
    ]
});

module.exports = swaggerSpec;