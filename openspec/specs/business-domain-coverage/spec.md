# business-domain-coverage Specification

## Purpose

Capture **business domains and value layers** for digital employees per the product plan; scope extends beyond ERP to logistics, quality, finance handoff, and collaboration.

## Requirements

### Requirement: Domain coverage

The system SHALL support task patterns for sales, procurement, production, warehousing, quality, and finance-related queries, as connectors become available.

#### Scenario: Warehouse query

- GIVEN WMS or inventory tools are registered
- WHEN a user asks for stock or batch status
- THEN orchestration MAY use WMS tools without ERP-only assumption

### Requirement: Value layers

The system SHALL align capabilities with: understanding and triage; drafting and filing; coordination and tracking; read-only analysis and suggestions with cited sources.

#### Scenario: Track order status

- GIVEN order execution tools exist
- WHEN a user asks for shipment progress
- THEN the system SHALL prefer system facts over free-form invention

### Requirement: Human decision boundaries

The system SHALL reserve final decisions on pricing policy, supplier choice, master production schedule, and similar topics to humans or approved workflows, per governance-audit-hitl.

#### Scenario: No autonomous price change

- GIVEN a user asks to change list price or discount policy
- WHEN no approved workflow grants auto-apply
- THEN the system SHALL NOT commit such changes without HITL
- AND SHALL route to human or draft per governance-audit-hitl
