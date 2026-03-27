# mcp-integration Specification

## Purpose

通过 **Model Context Protocol (MCP)** 将**多类后端**以 **tools/resources** 形式接入宿主：包括但不限于 ERP/中台，还包括 CRM、文档与知识库、工单、OA、消息等；宿主作为 MCP Client 统一发现与调用，与编排层 `tool_id` 对齐并受策略约束。**ERP 仅为 MCP 可封装的一类系统，非唯一集成形态。** 与业界 MCP 生态对齐：宿主作为 Client 聚合多 Server，便于接入云与 SaaS 工具而不为每个后端写定制插件协议。

## Requirements

### Requirement: 工具发现与注册视图

The system SHALL 在运行时从已连接的 MCP Server 拉取工具列表，并 SHALL 合并为单一「可调工具视图」（含命名空间前缀），供 Planner 仅在允许子集中选步。

#### Scenario: 发现后出现在注册表

- GIVEN 已成功连接至少一个 MCP Server
- WHEN 宿主完成 list_tools（或等价）同步
- THEN 工具 SHALL 以稳定 `tool_id` 出现在注册视图中
- AND Policy SHALL 能按租户或角色过滤可见工具

### Requirement: 执行路径唯一

The system SHALL 仅通过工具注册表路由到 MCP 调用或本地适配实现；业务编排 SHALL NOT 绕过注册表直连任意外部 HTTP（含 ERP 与非 ERP 系统）。

#### Scenario: Executor 调用工具

- GIVEN 计划中的某步绑定已注册 `tool_id`
- WHEN Executor 执行该步
- THEN 调用 SHALL 经注册表解析到对应 MCP Server 的 call_tool
- AND 返回结果 SHALL 进入观测并供 Re-plan 使用

### Requirement: MCP 与治理一致

The system SHALL 对 MCP 暴露的工具与本地工具在风险等级、审计维度上一致处理。

#### Scenario: 敏感写操作

- GIVEN 某工具被标记为产生业务草稿或需审批
- WHEN 该工具被调用
- THEN 系统 SHALL 仅产生草稿或待审批状态（除非策略显式允许提交）
- AND 审计 SHALL 记录逻辑 tool_id 与 MCP server 标识（若可解析）

### Requirement: 多 MCP Server 并存

The system SHALL 支持连接多个 MCP Server（例如 ERP 域、文档 Resource、工单系统），并 SHALL 合并为单一注册视图（带命名空间），便于按任务选用不同后端能力。

#### Scenario: 文档与交易分离

- GIVEN 同时连接 ERP MCP 与文档 MCP
- WHEN 用户任务需要检索政策再创建草稿
- THEN Planner SHALL 能选用两类工具于同一编排上下文（在 Policy 允许下）
