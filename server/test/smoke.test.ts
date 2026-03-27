import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";

describe("http control api smoke", () => {
  const app = createApp();

  it("GET /health returns 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
  });

  it("GET /ready returns 200 when LLM not required", async () => {
    const prev = process.env.COWORKER_REQUIRE_LLM;
    delete process.env.COWORKER_REQUIRE_LLM;
    const res = await request(app).get("/ready");
    expect(res.status).toBe(200);
    if (prev !== undefined) process.env.COWORKER_REQUIRE_LLM = prev;
  });

  it("POST /v1/tasks returns task_id", async () => {
    const res = await request(app)
      .post("/v1/tasks")
      .set("X-Request-Id", "test-req-1")
      .send({ prompt: "hello" });
    expect(res.status).toBe(202);
    expect(res.body.task_id).toBeDefined();
    expect(res.body.correlation_id).toBe("test-req-1");
  });

  it("GET /openapi.json returns JSON", async () => {
    const res = await request(app).get("/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe("3.0.3");
  });
});
