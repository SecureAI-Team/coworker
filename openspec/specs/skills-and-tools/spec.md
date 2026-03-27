# skills-and-tools Specification

## Purpose

Separate **Skill** (planning hints) from **Tool** (only runtime invocation). Define **builtin** namespaces and MCP versus local routing. Skills SHALL NOT replace Tool registry or Policy. Skills MAY 作为「领域剧本」或 **Crew 模板提示**（推荐角色分工、常用工具顺序），**不得**替代 Tool 执行或 Policy。

## Requirements

### Requirement: Tools are the execution surface

The system SHALL invoke external systems only via **Tool**; Executor SHALL use `call_tool` only; Skills SHALL NOT open network or DB connections.

#### Scenario: Skill suggests a sequence

- GIVEN a Skill recommends tool ids and order
- WHEN Planner builds a Plan
- THEN each step SHALL still be a registered Tool
- AND disallowed tool names SHALL NOT pass validation

### Requirement: Skill retrieval

The system SHALL retrieve Top-K Skills by intent or semantics and pass them into Planner context with DomainCtx and visible Tool list.

#### Scenario: Skill injection

- GIVEN intent matches Skill tags
- WHEN entering plan generation
- THEN Planner input SHALL include Skill snippets

### Requirement: Builtin namespaces

The system SHALL distinguish **host builtin** tools (e.g. `local.builtin.*`, platform, no MCP) from **MCP business** tools (e.g. `mcp.erp.*`, `mcp.crm.*`, configurable prefixes).

#### Scenario: Default MCP package

- GIVEN a default MCP Server exposes domain tools
- WHEN list_tools syncs to registry
- THEN merged logical `tool_id` SHALL appear for Policy tagging

### Requirement: Composite Tool optional

The system SHALL support optional **composite Tools** for high-frequency multi-step flows (single Policy and audit entry); they remain Tools, not Skills.

#### Scenario: Composite audit trail

- GIVEN a composite Tool wraps multiple internal steps
- WHEN Executor invokes it
- THEN Policy and audit SHALL see one logical tool_id
- AND internal steps SHALL NOT bypass Tool registry rules

### Requirement: Skill 与 Crew 模板

The system SHALL 允许 Skill 携带**推荐 Crew 角色标签或分工提示**，供 Planner 与 `multi-agent-crew` 选用；**最终**可见工具集合 SHALL 仍以 Policy 与注册表为准。

#### Scenario: 领域 Skill 建议角色

- GIVEN 某 Skill 描述「先查 CRM 再下 ERP 草稿」的角色分工
- WHEN 用户任务匹配该 Skill
- THEN Planner input SHALL 包含该分工提示
- AND SHALL NOT 自动授予 Skill 中未在 Policy 中出现的工具
