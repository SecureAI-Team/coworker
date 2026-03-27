# integration-connectors Specification

## Purpose

Digital employees integrate with many systems, not only ERP. ERP is one connector family. Others include CRM, OA, QMS, WMS, finance, ITSM, IM, portal, knowledge, webhooks. **优势表述**：统一连接器契约 + MCP 注册表，使新增系统以「接工具」而非「改编排核心」交付，缩短从试点到生产的周期。

## Requirements

### Requirement: Many connector families

The system SHALL use a shared connector contract for identity, reads, controlled writes, and optional events across ERP, CRM, OA, QMS, WMS, finance, ticketing, and similar backends.

#### Scenario: New non-ERP backend

- GIVEN a new system has an MCP Server or adapter
- WHEN it registers with the host
- THEN tools SHALL appear in the same registry and Policy as ERP tools

### Requirement: Knowledge and IM

The system SHALL connect document, KB, and IM capabilities via Tools or Resources so tasks need not always touch ERP master data.

#### Scenario: Internal FAQ

- GIVEN a user asks HR or policy questions
- WHEN a KB tool is selected
- THEN answers SHALL follow retrieval or state lack of data

### Requirement: Webhook and API entry

The system SHALL accept tasks via Webhook and API as well as Web and chat.

#### Scenario: External system posts a task

- GIVEN a valid Webhook or API request with task payload
- WHEN the ingress endpoint receives it
- THEN the system SHALL enqueue or hand off the same semantic task shape as the workbench
- AND SHALL apply the same Policy and audit hooks as interactive entry

### Requirement: ERP swappable

The system SHALL treat ERP as one pluggable adapter; vendor change SHALL not rewrite orchestration core.

#### Scenario: Swap ERP vendor

- GIVEN ERP tools are exposed via MCP or adapter with stable logical ids
- WHEN the underlying ERP product changes
- THEN orchestration and Planner rules SHALL remain valid at the Tool-registry boundary
- AND only connector configuration or MCP mapping SHALL change
