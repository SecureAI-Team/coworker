import express from "express";
import { randomUUID } from "node:crypto";
import { loadConfig, isLlmConfigured } from "./config.js";
import { sendError } from "./errors.js";
import { createTask, getTask, updateTask } from "./store.js";
import { invokeLlm } from "./llm.js";
import { mcpListTools, mcpCallTool } from "./mcpMock.js";
import { openApiDocument } from "./openapi.js";

function correlationFromRequest(req: express.Request): string {
  const a = req.headers["x-request-id"];
  const b = req.headers["x-correlation-id"];
  const raw = a ?? b;
  const s = Array.isArray(raw) ? raw[0] : raw;
  return typeof s === "string" && s.trim().length > 0 ? s.trim() : randomUUID();
}

async function executeTaskPipeline(taskId: string): Promise<void> {
  const task = getTask(taskId);
  if (!task) return;

  const config = loadConfig();
  updateTask(taskId, { status: "running" });

  const tools = await mcpListTools();
  const mcpEcho = await mcpCallTool("mock.echo", { prompt: task.prompt });
  const llm = await invokeLlm(config, task.prompt);

  const mcpTools = tools.map((t) => t.name);
  let summary: string;
  let llmReply: string | undefined;

  if (llm.ok) {
    summary = "Completed with LLM reply.";
    llmReply = llm.text;
  } else {
    summary = `LLM skipped: ${llm.message}. MCP mock still ran.`;
  }

  const mcpEchoPayload =
    mcpEcho.ok === true ? mcpEcho.text : { code: mcpEcho.code, message: mcpEcho.message };

  updateTask(taskId, {
    status: "succeeded",
    result: {
      summary,
      llm_reply: llmReply,
      mcp_tools: mcpTools,
      mcp_echo: mcpEchoPayload,
    },
  });
}

export function createApp(): express.Application {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.status(200).type("text/plain").send("ok");
  });

  app.get("/ready", (_req, res) => {
    const config = loadConfig();
    if (config.requireLlm && !isLlmConfigured(config)) {
      sendError(res, 503, "LLM_UNAVAILABLE", "COWORKER_LLM_API_KEY required when COWORKER_REQUIRE_LLM=true");
      return;
    }
    res.status(200).type("application/json").json({ ok: true });
  });

  app.get("/openapi.json", (_req, res) => {
    res.status(200).type("application/json").json(openApiDocument);
  });

  app.post("/v1/tasks", (req, res) => {
    const correlationId = correlationFromRequest(req);
    const traceparent = req.headers.traceparent;
    const tp = typeof traceparent === "string" ? traceparent : undefined;

    const body = req.body as Record<string, unknown> | undefined;
    const prompt = body?.prompt;
    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      sendError(res, 400, "VALIDATION_ERROR", "Field 'prompt' is required and must be a non-empty string");
      return;
    }

    const conversation_id =
      typeof body?.conversation_id === "string" ? body.conversation_id : undefined;
    const tenant_id = typeof body?.tenant_id === "string" ? body.tenant_id : undefined;
    const template_id = typeof body?.template_id === "string" ? body.template_id : undefined;
    const metadata =
      body?.metadata !== undefined && body?.metadata !== null && typeof body.metadata === "object"
        ? (body.metadata as Record<string, unknown>)
        : undefined;

    const task = createTask({
      prompt: prompt.trim(),
      correlationId,
      conversation_id,
      tenant_id,
      metadata,
      template_id,
      traceparent: tp,
    });

    void executeTaskPipeline(task.task_id).catch((e) => {
      const msg = e instanceof Error ? e.message : String(e);
      updateTask(task.task_id, {
        status: "failed",
        error: { code: "INTERNAL_ERROR", message: msg },
      });
    });

    res.status(202).type("application/json").json({
      task_id: task.task_id,
      status: task.status,
      correlation_id: task.correlation_id,
      created_at: task.created_at,
    });
  });

  app.get("/v1/tasks/:taskId", (req, res) => {
    const task = getTask(req.params.taskId);
    if (!task) {
      sendError(res, 404, "NOT_FOUND", "Task not found");
      return;
    }
    res.status(200).type("application/json").json({
      task_id: task.task_id,
      status: task.status,
      correlation_id: task.correlation_id,
      created_at: task.created_at,
      prompt: task.prompt,
      conversation_id: task.conversation_id,
      tenant_id: task.tenant_id,
      metadata: task.metadata,
      template_id: task.template_id,
      result: task.result,
      error: task.error,
    });
  });

  return app;
}
