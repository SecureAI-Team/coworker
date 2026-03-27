# testing-and-ci Specification

## Purpose

规定 **P0/P1 可合并**的最低测试与 CI 门禁：契约与 API 一致、关键路径可在无真实云依赖时**可重复**运行（mock）；与 `json-domain-contracts`（OpenAPI）、`http-control-api`、`mcp-integration` 对齐。**不**要求一次到位覆盖全量业务场景。

## Requirements

### Requirement: 契约与实现一致

The system SHALL 在 CI 或本地 **`pnpm test` / `go test` / 等价** 中运行**契约校验**：请求/响应形状与 `json-domain-contracts` 及已发布的 OpenAPI（或 JSON Schema）一致；**不得**在主干长期存在与 OpenAPI 矛盾的实现而无废弃说明。

#### Scenario: PR 校验失败则红

- GIVEN 贡献者修改 API 处理器
- WHEN CI 运行契约测试
- THEN 若响应缺字段或类型不符 SHALL 失败
- AND SHALL 指向具体 schema 路径

### Requirement: HTTP 控制面冒烟

The system SHALL 提供**自动化冒烟**：启动（或 Testcontainers 等价）宿主后 **`GET /health` 为 2xx**、**`POST /v1/tasks` 最小体**返回 `task_id`；**不得**仅依赖手工 curl 作为唯一验收。

#### Scenario: 单机 CI 可跑

- GIVEN CI 为 Linux 单进程或容器
- WHEN 执行冒烟脚本
- THEN SHALL 在超时内完成或明确失败日志

### Requirement: MCP 可替换为 mock

The system SHALL 支持在测试配置下将 MCP 客户端指向 **mock/fake** Server（stdio 或固定端口），**不得**要求 CI 始终连接真实企业内网 ERP。

#### Scenario: 离线 CI

- GIVEN 无外部 MCP 网络
- WHEN 运行集成测试
- THEN SHALL 仍能完成工具注册与一次 call_tool 断言

### Requirement: 追踪回归或显式缺口

The system SHALL 在 README 或 `docs/testing.md` 中**声明** CI 是否校验 `traceparent` / `coworker.*` span；The system SHALL 在声明「已启用 OTel 内存或 noop 导出」时**在 CI 中**对至少一条合成任务断言存在可解析的关联 id 或 `coworker.` 前缀 span；**若暂未实现**，文档 SHALL 列出为已知缺口并指向 backlog，**不得**静默缺失。

#### Scenario: 可观测性回归或文档缺口

- GIVEN 阅读测试文档
- WHEN 查看追踪 CI 状态
- THEN SHALL 能区分「已测」与「未测待办」
- AND SHALL NOT 无文档默认跳过

### Requirement: 主干预合并门槛

The system SHALL 将契约测试与 HTTP 冒烟列为 **默认合并必填**（可通过 `BREAKING_CHANGE` 标签或维护者豁免流程临时跳过）；**不得**默认关闭全部自动化门禁。

#### Scenario: 豁免可审计

- GIVEN 紧急合并需跳过 CI
- WHEN 使用豁免
- THEN SHALL 在 PR 中留下记录或标签
- AND SHALL NOT 成为常态
