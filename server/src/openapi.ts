/** Minimal OpenAPI 3 document; keep in sync with routes in index.ts (json-domain-contracts). */

export const openApiDocument: Record<string, unknown> = {
  openapi: "3.0.3",
  info: {
    title: "coworker host",
    version: "0.1.0",
  },
  paths: {
    "/health": {
      get: {
        summary: "Liveness",
        responses: { "200": { description: "OK" } },
      },
    },
    "/ready": {
      get: {
        summary: "Readiness",
        responses: {
          "200": { description: "Ready" },
          "503": { description: "Not ready" },
        },
      },
    },
    "/openapi.json": {
      get: {
        summary: "OpenAPI document",
        responses: { "200": { description: "OpenAPI JSON" } },
      },
    },
    "/v1/tasks": {
      post: {
        summary: "Create task",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["prompt"],
                properties: {
                  prompt: { type: "string" },
                  conversation_id: { type: "string" },
                  tenant_id: { type: "string" },
                  template_id: { type: "string" },
                  metadata: { type: "object" },
                },
              },
            },
          },
        },
        responses: {
          "202": { description: "Accepted" },
          "400": { description: "Validation error" },
        },
      },
    },
    "/v1/tasks/{taskId}": {
      get: {
        summary: "Get task",
        parameters: [
          {
            name: "taskId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Task" },
          "404": { description: "Not found" },
        },
      },
    },
  },
};
