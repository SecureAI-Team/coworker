## Why

仓库已有完整能力规范（`openspec/specs/**`），但缺少**可运行的宿主实现**与 **GitHub 开源**所需的最小工程与社区文档。本变更将 **P0（单机可玩）** 落成可执行代码与 CI，使贡献者能克隆即构建、按文档接通 LLM 与 MCP（或 mock），并与 `delivery-phases-mvp`、`testing-and-ci` 对齐。

## What Changes

- 新增**运行时宿主**（建议单进程 HTTP 服务）：实现 `http-control-api` 所列端点与 `json-domain-contracts` 字段；支持 `runtime-configuration` 的 `COWORKER_*` 配置。
- 集成 **`llm-gateway`** 行为（至少一 Provider）与 **MCP 客户端**（至少一个 MCP Server 或测试用 mock）。
- 提供 **OpenAPI 3**（或等价 Schema）与 **README** 中的单机启动路径（原生或 `docker-compose.yml` 二选一）。
- 配置 **CI**：契约/冒烟与 `testing-and-ci` 一致；仓库 **开源在 GitHub**：LICENSE、CONTRIBUTING、SECURITY、行为准则引用。
- **不**在本变更中交付：K8s、多租户生产隔离、完整 Crew、A2A 入站、全量连接器（见 `delivery-phases-mvp` P0 非目标）。

## Capabilities

### New Capabilities

- `github-open-source`：公开仓库根文件（LICENSE、CONTRIBUTING、SECURITY、PR 模板）与协作入口，与 GitHub 默认实践一致。

### Modified Capabilities

- 无。`json-domain-contracts` 中 **OpenAPI 可发现 HTTP 端点** 已合并入主仓 `openspec/specs/json-domain-contracts/spec.md`，本 change 以实现与文档为主。

## Impact

- 新增代码目录、依赖锁文件、CI 工作流、Docker/Compose 可选、GitHub 模板与社区文档。
- 对外 API 形状以 `json-domain-contracts` 与 `http-control-api` 为准；密钥仅经环境变量注入。
