## 1. 仓库与 GitHub 开源基线

- [x] 1.1 在仓库根添加 `README.md`：项目简介、OpenSpec 指向、`openspec/specs` 链接、单机快速开始占位、**GitHub** badge 可选
- [x] 1.2 添加 `LICENSE`（建议 Apache-2.0，与 `design.md` 一致）
- [x] 1.3 添加 `CONTRIBUTING.md`：分支约定、OpenSpec change 流程、`openspec validate`、PR 检查项
- [x] 1.4 添加 `SECURITY.md`：漏洞上报方式（GitHub Security Advisories 或邮箱占位）
- [x] 1.5 添加 `.github/pull_request_template.md`：自检清单（OpenAPI 已更新、无密钥、CI 绿）

## 2. 运行时与配置

- [ ] 2.1 选定实现语言（Go 或 Node/TypeScript）并初始化模块、`.gitignore`、格式化与 lint
- [ ] 2.2 实现配置加载：`COWORKER_*` 与 `runtime-configuration` 文档表一致；提供 `.env.example`（无真实密钥）
- [ ] 2.3 实现进程内任务存储（内存或 SQLite），生成 `task_id`、`status`、`correlation_id`

## 3. HTTP 控制面与契约

- [ ] 3.1 实现 `GET /health`、`GET /ready`（`http-control-api`）
- [ ] 3.2 实现 `POST /v1/tasks`、`GET /v1/tasks/{task_id}`，请求/响应符合 `json-domain-contracts`
- [ ] 3.3 发布 `openapi.yaml` 或 `/openapi.json`，并与实现一致
- [ ] 3.4 处理 `X-Request-Id` / `traceparent` 头与响应中的 `correlation_id`

## 4. LLM 与 MCP（最小）

- [ ] 4.1 实现 LLM 调用封装（对齐 `llm-gateway`：至少一 Provider、密钥外置、错误可映射到 `error.code`）
- [ ] 4.2 接入 MCP 客户端或测试用 **mock**（`mcp-integration` + `testing-and-ci`），至少一次 `list_tools` / `call_tool` 路径可跑通

## 5. 可观测与关联（最小）

- [ ] 5.1 结构化日志包含 `correlation_id`；可选接入 OTel SDK（noop 或 OTLP），见 `telemetry-semantic-conventions` 最小集

## 6. CI 与单机运行

- [x] 6.1 添加 GitHub Actions：安装依赖、lint、契约测试、HTTP 冒烟（`testing-and-ci`）
- [ ] 6.2 提供官方单机路径：`README` 中的本地命令 **或** 根目录 `docker-compose.yml`（`delivery-phases-mvp`）

## 7. 收尾

- [ ] 7.1 运行 `openspec validate --all --strict` 与 change 校验；更新 `AGENTS.md` 若需指向新代码路径
- [ ] 7.2 准备首次公开：检查无密钥、LICENSE 与 README 可见性符合 GitHub 公开仓库要求
