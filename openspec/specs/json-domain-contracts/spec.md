# json-domain-contracts Specification

## Purpose

规定控制面 JSON 字段合同与稳定错误码。时间戳 SHALL 使用 RFC 3339。ID SHALL 使用 UUID 或文档规定的 ULID。与 `http-control-api` 配套。

## Requirements

### Requirement: 创建任务请求体

The system SHALL 将创建任务请求定义为 JSON，至少包含 `prompt`（string）；可选 `conversation_id`、`tenant_id`、`metadata`（object）、`template_id`（string）；**不得**要求未文档化扩展字段。

#### Scenario: 最小合法请求

- GIVEN body 为 `{"prompt":"hello"}`
- WHEN 校验
- THEN SHALL 通过
- AND SHALL 创建任务

### Requirement: 任务响应与状态

The system SHALL 暴露 `task_id`、`status`、`correlation_id`、`created_at`；`status` SHALL 为枚举：`queued`、`running`、`succeeded`、`failed`、`cancelled`、`awaiting_human` 之一。

#### Scenario: 枚举稳定

- GIVEN 客户端生成 switch on status
- WHEN 收到响应
- THEN SHALL 仅出现文档列出的枚举值

### Requirement: 错误对象与稳定码

The system SHALL 编码错误为：`{"error":{"code":"<STABLE_CODE>","message":"<text>","details":{}}}`；The system SHALL 文档化 `error.code` 清单（含 `VALIDATION_ERROR`、`UNAUTHORIZED`、`NOT_FOUND`、`RATE_LIMITED`、`LLM_UNAVAILABLE`、`MCP_UNAVAILABLE`、`POLICY_DENIED`、`INTERNAL_ERROR`）。

#### Scenario: 机读错误

- GIVEN 请求非法
- WHEN 返回 400
- THEN body SHALL 含 `error.code`
- AND SHALL NOT 仅为纯文本 body

### Requirement: 详情不含密钥

The system SHALL 在任务详情 JSON 中**不得**返回 MCP 或 LLM 的密钥、用户 refresh token。

#### Scenario: GET 任务安全

- GIVEN GET `/v1/tasks/{id}` 成功
- WHEN 检查 JSON
- THEN SHALL NOT 含 `api_key` 字段

### Requirement: OpenAPI 或等价契约

The system SHALL 提供 OpenAPI 3.x 或等价 JSON Schema 供契约测试。

#### Scenario: CI 校验

- GIVEN CI 下载 openapi.json
- WHEN 校验请求形状
- THEN SHALL 与实现一致

### Requirement: OpenAPI 可发现 HTTP 端点

The system SHALL 暴露 **`GET /openapi.json`** 或 **`GET /openapi.yaml`** 之一（文档 SHALL 明确实际路径），返回与当前实现一致的 OpenAPI 3 描述；**不得**仅将契约文件存放于仓库而无运行时获取方式。

#### Scenario: CI 或客户端拉取契约

- GIVEN 自动化流水线或开发者需要校验 API 形状
- WHEN 对文档列出的端点执行 GET
- THEN SHALL 返回 200 与 OpenAPI 3 内容
- AND Content-Type SHALL 为 `application/json` 或 `application/yaml` 之一

#### Scenario: 与实现漂移可检测

- GIVEN OpenAPI 与处理器行为不一致
- WHEN 运行契约测试（见 `testing-and-ci`）
- THEN 测试 SHALL 失败并提示更新 OpenAPI 或代码
