# http-control-api Specification

## Purpose

定义宿主对外 **HTTP/JSON 控制面**（MVP 与本地开发优先），使前端、Webhook、脚本与 `workbench-task` 共用同一语义；**不**替代 MCP/A2A 协议本身。安全模型在 P0 可为单租户弱鉴权，**不得**在文档中省略后续加固路径（见 `governance-audit-hitl`）。请求体字段名与错误体见 `json-domain-contracts`；追踪头见 `telemetry-semantic-conventions`。

## Requirements

### Requirement: 健康检查端点

The system SHALL 暴露 **`GET /health`** 用于存活探测（进程可响应）；The system SHALL 暴露 **`GET /ready`** 用于就绪探测（依赖如 LLM 网关配置、MCP 初始连接在策略允许范围内已就绪）；**不得**将二者合并为无法区分「仅进程起」与「可接流量」的单一端点。

#### Scenario: K8s 探针

- GIVEN 编排系统配置 liveness 与 readiness
- WHEN 依赖未就绪
- THEN `/ready` SHALL 返回非 2xx 而 `/health` 仍可 2xx（若进程未崩溃）

#### Scenario: 单机 curl 探针

- GIVEN 用户在一台机器上用 curl 或浏览器
- WHEN 依次请求 `/health` 与 `/ready`
- THEN SHALL 能区分存活与就绪而 SHALL NOT 依赖 Kubernetes

### Requirement: 任务提交与查询

The system SHALL 暴露 **`POST /v1/tasks`** 接受 JSON 请求体并创建用户任务；The system SHALL 暴露 **`GET /v1/tasks/{task_id}`** 返回任务状态与结果摘要（字段见 `json-domain-contracts`）；**不得**仅提供无 id 的 fire-and-forget 接口而无查询能力。

#### Scenario: 提交后可追踪

- GIVEN 客户端 POST 非空任务描述
- WHEN 响应成功
- THEN SHALL 返回可读的 `task_id`
- AND GET 同一 id SHALL 返回一致状态或最终态

### Requirement: 关联与追踪头

The system SHALL 接受 **`X-Request-Id`** 或 **`X-Correlation-Id`**（二选一或同时，文档 SHALL 明确优先级）；The system SHALL 接受 **`traceparent`**（W3C Trace Context）；The system SHALL 在响应中回显或返回 **`correlation_id`**（可与请求 id 合并）；**不得**丢弃已传入的 `traceparent`。

#### Scenario: 前端带关联发起

- GIVEN 客户端在请求头设置 `traceparent` 与 `X-Request-Id`
- WHEN 服务端处理任务
- THEN OTel span SHALL 与传入 trace 对齐（见 `telemetry-semantic-conventions`）
- AND 响应体或头 SHALL 可关联到同一业务请求

### Requirement: 错误与内容类型

The system SHALL 对 API 错误返回 **`Content-Type: application/json`** 且 body 符合 `json-domain-contracts` 的 `error` 对象；The system SHALL 使用 HTTP 状态码与稳定 **`error.code`** 一致表达（如 400/401/404/409/429/500）。

#### Scenario: 校验失败可机读

- GIVEN 请求体缺少必填字段
- WHEN 客户端解析响应
- THEN SHALL 收到 400 与含 `error.code` 的 JSON
- AND SHALL NOT 仅返回 HTML 错误页

### Requirement: 进度事件流可选

The system SHALL 可选实现 **`GET /v1/tasks/{task_id}/events`**（**Server-Sent Events** 或文档规定的等价流），推送与 `observability-and-guardrails` 一致的进度阶段；**若未实现**，文档 SHALL 说明替代观测方式（如轮询 GET）。

#### Scenario: 长任务有事件或轮询

- GIVEN 任务执行超过数秒
- WHEN 客户端需要进度
- THEN SHALL 能经 SSE 或 GET 轮询获得状态变化
- AND SHALL NOT 无限挂起无超时策略
