# telemetry-semantic-conventions Specification

## Purpose

细化 `open-ecosystem-and-interop` 与 `observability-and-guardrails` 中的 **OpenTelemetry** 要求：规定 **span 命名、必选属性、上下文传播** 与可选 **指标**，使多语言实现与不同后端（Jaeger、Grafana、云厂商）之间**可对比、可关联**；对齐 [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/) 中可复用的属性（如 `gen_ai.*`），并增加 **coworker** 命名空间以避免与通用库冲突。

## Requirements

### Requirement: Span 命名空间与分层命名

The system SHALL 对宿主产生的 span 使用 **点分隔、小写** 名称，前缀为 `coworker.`，并按层级组织：`coworker.<域>.<动作>`；**至少** SHALL 为以下路径各定义一类 span：`coworker.llm.invoke`, `coworker.tool.call`, `coworker.orchestration.plan`, `coworker.orchestration.execute`, `coworker.a2a.delegate`（若启用 A2A）。

#### Scenario: 一次任务可过滤 coworker 前缀

- GIVEN 追踪后端支持按 span 名过滤
- WHEN 用户筛选 `coworker.*`
- THEN SHALL 能覆盖本平台的业务跨度而排除无关第三方库噪声

### Requirement: 必选与推荐属性

The system SHALL 在根 span 或首个业务 span 上设置 **`coworker.tenant.id`**（若多租户）；The system SHALL 在每次用户任务上设置 **`coworker.conversation.id`** 或等价会话标识；The system SHALL 在 LLM 调用 span 上设置 **`gen_ai.request.model`**（或规范等价）与 **`gen_ai.provider.name`**（若可得）；The system SHALL 在 Tool 调用 span 上设置 **`coworker.tool.id`** 与 **`coworker.mcp.server.id`**（若可解析）。

#### Scenario: 从 span 定位租户与工具

- GIVEN 运维仅打开某条 `coworker.tool.call` span
- WHEN 查看属性面板
- THEN SHALL 能读取 `coworker.tenant.id` 与 `coworker.tool.id`（在适用场景下）

### Requirement: W3C Trace Context 传播

The system SHALL 在内部服务与 **A2A 网关**、**LLM 网关**、**MCP 客户端**之间传播 **W3C Trace Context**（`traceparent`）；**不得**在缺少 `traceparent` 时静默拆链，除非显式标记为「新根」采样（ SHALL 仍记录原因）。

#### Scenario: 跨进程不断链

- GIVEN 编排服务调用 LLM 网关为独立进程
- WHEN 出站 HTTP 携带 `traceparent`
- THEN 网关 SHALL 延续同一 `trace_id` 的子 span

### Requirement: 指标命名与用量

The system SHALL 暴露 **OTel 指标**（或兼容导出），至少包含：`coworker.llm.tokens.usage`（按 `gen_ai.token.type` 或 `input`/`output` 维度）、`coworker.tool.calls`（按 `coworker.tool.id` 与结果状态）；**不得**使用无命名空间前缀的通用名作为唯一计量名。

#### Scenario: 仪表盘按工具聚合

- GIVEN 指标后端已接入
- WHEN 用户按 `coworker.tool.id` 分组
- THEN SHALL 能对比各工具调用次数

### Requirement: 与审计日志字段对齐

The system SHALL 使 span 上的 **`coworker.conversation.id`**、**`coworker.trace.root_id`**（或平台 `trace_id`）与 `governance-audit-hitl` 审计记录中的关联字段**可互相关联**（同一值或可查映射）。

#### Scenario: 审计与追踪联查

- GIVEN 审计日志记录某次 `tool_id` 调用
- WHEN 运维用同一 `conversation_id` 在追踪 UI 搜索
- THEN SHALL 能定位到对应 span 链
