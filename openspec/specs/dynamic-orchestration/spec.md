# dynamic-orchestration Specification

## Purpose

Intent-driven orchestration: Intent, Planner, Executor, Re-plan；**不是** BPMN 作为唯一控制面。可与 `multi-agent-crew` 组合：简单任务用单编排路径，复杂跨域任务用多角色 Crew + 同一套 Tool 注册表与 Policy。

## Requirements

### Requirement: Dynamic plans

The system SHALL build runtime plans per request; fixed workflow graphs SHALL NOT be the sole driver of branch selection.

#### Scenario: Re-plan on error

- GIVEN a tool step fails or policy blocks
- WHEN Re-plan runs with observations
- THEN a new plan or clarification SHALL be produced

### Requirement: Intent and slots

The system SHALL extract intent and slots; missing slots SHALL trigger user questions.

#### Scenario: Missing customer id

- GIVEN the user wants to create a follow-up in CRM
- WHEN required slots (e.g. account id) are missing
- THEN the system SHALL ask a clarifying question
- AND SHALL NOT invent identifiers

### Requirement: Planner validates tools

The system SHALL only place registered tool ids in plans after Policy filtering.

#### Scenario: Disallowed tool rejected

- GIVEN a tool id is not in the Policy-filtered registry
- WHEN Planner emits a plan step
- THEN validation SHALL reject the plan or substitute a safe clarification step

### Requirement: Cross-domain plans

The system SHALL allow one plan to chain tools across domains when policy allows.

#### Scenario: CRM then ERP draft

- GIVEN Policy allows CRM read and ERP draft tools
- WHEN the user task spans lookup and filing
- THEN one plan MAY chain CRM and ERP steps in order

### Requirement: 单编排与 Crew 编排可选

The system SHALL 支持在同一平台上对任务选用**单编排器路径**或 **Crew 多成员路径**；**不得**对所有任务强制多 Agent 开销。

#### Scenario: 简单查询不强制 Crew

- GIVEN 用户仅查询单条主数据或单次列表
- WHEN Policy 未要求多角色分工
- THEN 系统 SHALL 可用单 Planner–Executor 路径完成
- AND SHALL NOT 无故实例化完整 Crew
