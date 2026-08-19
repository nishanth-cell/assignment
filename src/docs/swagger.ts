import swaggerUi from "swagger-ui-express";
import { Express } from "express";

const swaggerDocument = {

  openapi: "3.0.0",

  info: {
    title: "Property Listing API",
    version: "1.0.0",
    description:
      "REST API for property listings"
  },

  servers: [
    {
      url: "http://localhost:5000"
    }
  ],

  components: {

    securitySchemes: {

      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }

    }

  },

  paths: {

    "/api/health": {

      get: {

        summary: "Health check",

        responses: {
          "200": {
            description: "API is running"
          }
        }

      }

    },

    "/api/auth/register": {

      post: {

        summary: "Register user",

        requestBody: {
          required: true,

          content: {
            "application/json": {

              schema: {
                type: "object",

                required: [
                  "name",
                  "email",
                  "password"
                ],

                properties: {

                  name: {
                    type: "string"
                  },

                  email: {
                    type: "string",
                    format: "email"
                  },

                  password: {
                    type: "string",
                    format: "password"
                  }

                }
              }

            }
          }
        },

        responses: {
          "201": {
            description:
              "Registration successful"
          },

          "409": {
            description:
              "Email already exists"
          }
        }

      }

    },

    "/api/auth/login": {

      post: {

        summary: "Login user",

        responses: {
          "200": {
            description:
              "Login successful"
          }
        }

      }

    },

    "/api/properties": {

      get: {

        summary:
          "Search and filter properties",

        parameters: [

          {
            name: "city",
            in: "query",
            schema: {
              type: "string"
            }
          },

          {
            name: "propertyType",
            in: "query",
            schema: {
              type: "string"
            }
          },

          {
            name: "minPrice",
            in: "query",
            schema: {
              type: "number"
            }
          },

          {
            name: "maxPrice",
            in: "query",
            schema: {
              type: "number"
            }
          },

          {
            name: "bedrooms",
            in: "query",
            schema: {
              type: "integer"
            }
          },

          {
            name: "page",
            in: "query",
            schema: {
              type: "integer"
            }
          },

          {
            name: "limit",
            in: "query",
            schema: {
              type: "integer"
            }
          }

        ],

        responses: {
          "200": {
            description:
              "Properties returned"
          }
        }

      },

      post: {

        summary:
          "Create property",

        security: [
          {
            bearerAuth: []
          }
        ],

        responses: {
          "201": {
            description:
              "Property created"
          },

          "401": {
            description:
              "Unauthorized"
          }
        }

      }

    }

  }

};


export const setupSwagger =
  (app: Express) => {

    app.use(
      "/api-docs",
      swaggerUi.serve,
      swaggerUi.setup(
        swaggerDocument
      )
    );

  };