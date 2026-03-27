## Context

主仓以 OpenSpec 为事实来源；能力规范在 `openspec/specs/`，变更在 `openspec/changes/`。**P0 参考实现**采用 **Node.js 20 + TypeScript**，代码位于 **`server/`**（包名 `@coworker/host`），对应 `repository-layout` 与 `http-control-api` 等 spec，**不是** OpenSpec 强制目录名，仅为本仓库约定。

### 仓库目录（当前）

| 路径 | 职责 |
|------|------|
| `openspec/specs/` | 能力规范（SHALL 真源） |
| `openspec/changes/mvp-p0/` | 本变更提案、设计、tasks、delta |
| `server/` | P0 HTTP 宿主：Express、`/v1/tasks`、LLM/MCP mock、`/openapi.json` |
| `.github/workflows/` | CI：OpenSpec 校验 + server build/test |

入口：`server/src/main.ts` 监听端口；`server/src/app.ts` 注册路由（便于测试 `import { createApp }`）；`server/src/index.ts` 仅 re-export。

## Goals / Non-Goals

**Goals:**

- 单进程（或 compose 多容器仍属**单机**）提供 HTTP 控制面，满足 `http-control-api`、`json-domain-contracts`。
- 环境变量驱动配置（`runtime-configuration`），文档列出 `COWORKER_*` 与 LLM/MCP 键名。
- 至少一条端到端路径：创建任务 → 调用 LLM →（可选）调用 MCP mock → 返回终态；`correlation_id` / `traceparent` 贯通日志。
- OpenAPI 与 CI 冒烟（`testing-and-ci`）；仓库含 **MIT/Apache-2.0 等 LICENSE**、CONTRIBUTING、SECURITY，适配 GitHub 默认社区标准。

**Non-Goals:**

- Kubernetes、多副本 HA、生产级多租户隔离。
- 完整 `dynamic-orchestration` 闭环、Crew、A2A 入站（顺延 P1/P2，见 `delivery-phases-mvp`）。
- 强制特定语言：**已选 Node（TypeScript）**（见 `server/`）；若未来增加第二实现，另起 change，不得弱化 `openspec/` 为真源。

## Decisions

| 决策 | 选择 | 理由 |
|------|------|------|
| 运行时形态 | 优先 **单二进制 + 可选 docker-compose** | 对齐「单机可玩」与非复杂部署 |
| API 首版 | REST JSON，`/v1/tasks`，错误体见 `json-domain-contracts` | 规范已冻结，便于 OpenAPI 与契约测试 |
| MCP | 开发/CI 使用 **mock**；文档说明如何接真实 stdio MCP | `testing-and-ci` 要求离线可跑 |
| LLM | 先 **OpenAI 兼容或阿里云 Dashscope** 之一**可插** | `llm-gateway` 多 Provider 可后续加 |
| 存储 | P0 **内存或 SQLite** 存任务状态 | 单机无外部 DB 硬性依赖 |
| 开源许可 | 默认 **Apache-2.0**（与多数云原生项目一致）；若全仓另有约定可改为 MIT | 降低企业采用与专利顾虑；最终以仓库 LICENSE 为准 |

## Risks / Trade-offs

| 风险 | 缓解 |
|------|------|
| 规范与实现漂移 | CI 契约测试 + PR 模板要求更新 OpenAPI |
| 密钥泄露至公开仓库 | SECURITY.md、`.env.example` 无真密钥、Gitleaks 可选 |
| 首版语言选型争议 | 在 README「Development」中明确栈并欢迎 ADR 补充 |

## Migration Plan

首版无线上迁移；后续若引入 DB 迁移工具，另起 change。

## Open Questions

- 是否增加 **Dockerfile** / `compose` 作为第二条单机路径（`delivery-phases-mvp` 可选）。
