import { randomUUID } from "node:crypto";

export type TaskStatus =
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "awaiting_human";

export type TaskRecord = {
  task_id: string;
  status: TaskStatus;
  correlation_id: string;
  created_at: string;
  prompt: string;
  conversation_id?: string;
  tenant_id?: string;
  metadata?: Record<string, unknown>;
  template_id?: string;
  traceparent?: string;
  result?: {
    summary: string;
    llm_reply?: string;
    mcp_tools?: string[];
    mcp_echo?: unknown;
  };
  error?: { code: string; message: string };
};

const tasks = new Map<string, TaskRecord>();

export function createTask(input: {
  prompt: string;
  correlationId: string;
  conversation_id?: string;
  tenant_id?: string;
  metadata?: Record<string, unknown>;
  template_id?: string;
  traceparent?: string;
}): TaskRecord {
  const now = new Date().toISOString();
  const task: TaskRecord = {
    task_id: randomUUID(),
    status: "queued",
    correlation_id: input.correlationId,
    created_at: now,
    prompt: input.prompt,
    conversation_id: input.conversation_id,
    tenant_id: input.tenant_id,
    metadata: input.metadata,
    template_id: input.template_id,
    traceparent: input.traceparent,
  };
  tasks.set(task.task_id, task);
  return task;
}

export function getTask(taskId: string): TaskRecord | undefined {
  return tasks.get(taskId);
}

export function updateTask(taskId: string, patch: Partial<TaskRecord>): TaskRecord | undefined {
  const cur = tasks.get(taskId);
  if (!cur) return undefined;
  const next = { ...cur, ...patch };
  tasks.set(taskId, next);
  return next;
}
