# workbench-task Specification

## Purpose

为用户提供「工作台」入口：以自然语言或模板发起**业务与协同**类任务（销售、采购、生产、仓储、质量、财务衔接、内部政策与知识查询、跨系统催办与汇总等）；**不限于 ERP 单据**。后端对接 SHALL 与 **`http-control-api`**、**`json-domain-contracts`** 一致（同一任务语义可经 Web、API、IM 入口提交）；后续 SHALL 对接动态编排与多类连接器（见 `integration-connectors`）。交付阶段见 **`delivery-phases-mvp`**。

## Requirements

### Requirement: 用户可描述任务

The system SHALL 允许用户输入或选择模板填充任务描述，并 SHALL 提供提交动作（即使后端编排尚未实现，也 SHALL 有明确反馈）。

#### Scenario: 提交演示任务

- GIVEN 用户在工作台输入非空描述
- WHEN 用户触发提交
- THEN 系统 SHALL 持久化或展示该条记录（如会话存储或后端队列）
- AND SHALL 提示后续将接入 Agent 编排（若仍为占位实现）

### Requirement: 后端健康可见

The system SHALL 在工作台或等价入口展示与配置/API 后端的连通状态，便于本地开发排查。

#### Scenario: API 未启动

- GIVEN 后端健康检查失败
- WHEN 用户打开工作台
- THEN 界面 SHALL 显示未连接状态与修复指引（如启动 API 命令）

### Requirement: 管理入口可到达

The system SHALL 提供从用户区进入系统管理（模型、MCP、Skill、审计等）的路径，与业务操作分离。

#### Scenario: 进入管理

- GIVEN 用户具备访问权限（单租户 PoC 可为无鉴权）
- WHEN 用户选择管理入口
- THEN SHALL 导航至管理相关界面或路由

### Requirement: 能力分层对齐业务价值

The system SHALL 在产品演进中覆盖「理解与分诊、办理与草拟、协同与追踪、分析与建议」等层次；工作台 SHALL 能表达任务类型或模板，便于映射到上述层次（非仅 ERP 录单）。

#### Scenario: 非 ERP 任务

- GIVEN 用户发起「查政策」「催审批」「汇总多系统状态」类描述
- WHEN 尚未接好全部后端
- THEN 界面 SHALL 仍允许提交或记录意图
- AND 后续编排 SHALL 能路由到 KB、OA、IM 等 Tool（非仅 ERP MCP）

### Requirement: 多通道入口（可选演进）

The system SHALL 支持除 Web 工作台外的入口（IM、企业门户、移动、API），与同一编排语义对齐；**不要求**用户仅通过 ERP 客户端操作。

#### Scenario: IM 发起与 Web 一致

- GIVEN 用户从 IM 机器人发送与工作台等价的任务描述
- WHEN 入口将消息标准化为任务载荷
- THEN 编排层 SHALL 收到与 Web 提交相同的语义结构（在鉴权与租户上下文内）
- AND SHALL NOT 强制用户打开 ERP 客户端才能完成同类任务
