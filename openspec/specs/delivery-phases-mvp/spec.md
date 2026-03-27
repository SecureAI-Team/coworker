# delivery-phases-mvp Specification

## Purpose

划分 **P0（可开发可演示）** 与后续阶段，避免范围蔓延；实现顺序 SHALL 优先满足 `http-control-api`、`json-domain-contracts`、`runtime-configuration`，再叠加编排深度与联邦能力。**P0 不要求** Kubernetes、多节点集群、服务网格或复杂发布流水线；**单机**（一台 PC 或一台云主机、单进程或 `docker compose` 单文件）即可「可玩」——详见下文单机交付要求。本规范供路线图与变更（change）拆 task 使用。

## Requirements

### Requirement: P0 交付边界

The system SHALL 在 P0 交付：**HTTP 控制 API**（`http-control-api`）、**JSON 合同**（`json-domain-contracts`）、**运行时配置**（`runtime-configuration`）、**LLM 网关**（`llm-gateway`）至少单 Provider、**至少一个 MCP Server** 接入与工具注册（`mcp-integration`）、任务 **`correlation_id` / `traceparent`** 贯通至日志或 OTel（`telemetry-semantic-conventions` 最小集）；工作台或脚本 SHALL 能经 API 提交任务并查询终态。

#### Scenario: P0 演示脚本跑通

- GIVEN 开发者按 README 启动依赖与宿主
- WHEN 执行官方示例：POST `/v1/tasks` 并 GET 结果
- THEN SHALL 在文档承诺时间内得到终态或明确失败码
- AND SHALL 有可查询的 `task_id`

### Requirement: P0 单机可部署可玩

The system SHALL 支持在 **单台机器**上完成安装与运行（操作系统与版本在 README 列出）；The system SHALL 提供**一种**官方路径：原生二进制 + 环境变量 **或** 单文件 **`docker-compose.yml`**（或等价一条命令起全依赖），**不得**将 P0 验收依赖 Kubernetes、多节点 MinIO 集群、外部服务网格或分环境多套编排作为**必选项**。

#### Scenario: 笔记本上可玩

- GIVEN 开发者只有一台 Windows/macOS/Linux 与网络访问 LLM API
- WHEN 按 README 启动（单进程或 compose）
- THEN SHALL 能访问 `http-control-api` 并完成 POST `/v1/tasks` 演示
- AND SHALL NOT 要求先搭建 K8s

### Requirement: P0 明确非目标

The system SHALL NOT 在 P0 中要求：完整多租户隔离、生产级 A2A 入站、完整 Crew 多角色编排、全量连接器目录、**生产级高可用与复杂部署拓扑**；**不得**在对外宣传中将 P0 等同于「生产就绪」。

#### Scenario: 范围说明可验证

- GIVEN 审查者阅读 `delivery-phases-mvp` 与 README
- WHEN 对照运行中的功能开关
- THEN SHALL 能列出 P0 未包含项而无歧义

### Requirement: P1 编排闭环

The system SHALL 在 P1 实现 `dynamic-orchestration` 所述 **Intent–Planner–Executor–Re-plan** 闭环或文档声明的等价状态机；**不得**长期以硬编码 if-else 冒充 Planner 而无观测与重规划。

#### Scenario: 工具失败后可恢复

- GIVEN 某步 Tool 返回可重试或可替代路径
- WHEN P1 已完成
- THEN SHALL 能触发 Re-plan 或用户澄清
- AND SHALL 产生审计或 span 记录

### Requirement: P1 治理与护栏默认开启

The system SHALL 在 P1 将 `governance-audit-hitl` 与 `observability-and-guardrails` 中适用于单租 PoC 的条款**默认启用**（敏感写草稿、审计字段、护栏钩子）；**不得**以「先上线再补审计」为默认策略而无显式风险签收。

#### Scenario: 敏感写非自动提交

- GIVEN 策略要求 HITL 的写工具
- WHEN P1 执行该工具
- THEN SHALL 仅产生草稿或待审批（除非显式策略允许）

### Requirement: P2 联邦与生态

The system SHALL 在 P2 可选交付：`a2a-federation` 对等协作、`open-ecosystem-and-interop` 中社区 registry 与评测门禁的**最小实现**；**不得**在 P2 前阻塞 P0/P1 发布，但 SHALL 在路线图中标注依赖关系。

#### Scenario: 阶段依赖清晰

- GIVEN PM 排期 P2
- WHEN 检查前置能力
- THEN SHALL 确认 P1 控制面与编排稳定
- AND SHALL NOT 将 P2 未完成项误标为 P0
