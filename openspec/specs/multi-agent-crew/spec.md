# multi-agent-crew Specification

## Purpose

定义**多角色数字员工编组（Crew）**：借鉴多 Agent 协作（如 CrewAI 的 Crew / Agent / Process），在企业场景下用**角色、目标、可见工具子集**描述成员，用**顺序或层级流程**协作完成复杂任务；与 `dynamic-orchestration`、`skills-and-tools`、`mcp-integration` 配合——**执行面仍为 Tool**，编组解决「谁规划、谁查数、谁草拟、谁复核」的分工与交接，而非绕过注册表直连外部系统。

## Requirements

### Requirement: 角色与可见工具

The system SHALL 将每个逻辑 Agent 配置为包含角色说明、目标与**Policy 约束下的可调 Tool 子集**；Planner SHALL NOT 为某成员分配其不可见或未授权的工具。

#### Scenario: 销售角色不能改财务过账

- GIVEN Crew 中「销售助理」角色仅绑定 CRM 与报价相关工具
- WHEN 计划中出现总账过账类步骤
- THEN 该步 SHALL 分配给具备财务工具的成员或 SHALL 降级为草稿/HITL
- AND SHALL NOT 以销售角色身份调用财务写工具

### Requirement: 编组与流程形态

The system SHALL 支持将多个成员组成 Crew，并 SHALL 支持至少两种流程：**顺序（sequential）**与**层级（hierarchical）**；层级模式下 SHALL 支持管理者 Agent 向工作者委派子任务。

#### Scenario: 层级委派

- GIVEN 流程为 hierarchical 且存在管理者与执行者角色
- WHEN 管理者分解出子目标
- THEN 系统 SHALL 生成可执行的子任务并交给对应成员
- AND SHALL 将子任务结果回注为后续步骤的观测

### Requirement: 成员间结构化交接

The system SHALL 在成员之间传递**结构化观测**（事实、引用、未决槽位），**不得**仅依赖非结构化的长文本作为唯一契约。

#### Scenario: 槽位在成员间传递

- GIVEN 前一步已解析客户编码与工单号
- WHEN 下一步成员执行不同域工具
- THEN 槽位 SHALL 显式出现在交接上下文中
- AND SHALL 可被审计关联到同一 `crew_run_id` 或等价标识

### Requirement: 编组级知识与会话记忆

The system SHALL 支持 Crew 级知识注入（如政策片段、领域文档索引，在 Policy 允许下对所有成员可见）；The system SHALL 维护会话级记忆用于指代消解与多轮补全，**实体级持久记忆 SHALL 受租户策略与合规约束**（保留期、脱敏、可选关闭）。

#### Scenario: 会话内指代

- GIVEN 用户在同一会话中说「再查一下它的库存」
- WHEN 会话记忆存在最近一次解析的物料或仓库上下文
- THEN Planner SHALL 能解析指代而 SHALL NOT 编造物料 ID

### Requirement: 与人协同及升级

The system SHALL 在策略要求、置信度不足或高风险域时，将 Crew 执行暂停或转为**待人工**状态，并与 `governance-audit-hitl` 的 HITL 规则一致。

#### Scenario: 低置信升级

- GIVEN 规划或执行对关键槽位置信度低于策略阈值
- WHEN 继续执行可能导致错误对外动作
- THEN 系统 SHALL 暂停自动执行
- AND SHALL 请求用户确认或转交人工
