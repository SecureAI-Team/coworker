# governance-audit-hitl Specification

## Purpose

定义企业数字员工的**权限、审计、人在回路（HITL）**最小集：与编排、MCP、LLM 网关正交；满足「事实从系统来、动作分级、可追溯」的对外口径。

## Requirements

### Requirement: 权限与数据范围

The system SHALL 将用户/角色映射到**可调 Tool 集合**与**数据范围**（组织、工厂、成本中心等）；每个 MCP Server 连接 SHALL 配置租户/环境隔离，**避免**串库。

#### Scenario: 越权调用

- GIVEN 某工具不在用户可见子集
- WHEN Planner 或执行前校验
- THEN 请求 SHALL 被拒绝
- AND SHALL 产生可审计记录

### Requirement: 敏感操作与 HITL

The system SHALL 对可能影响价格、资金、库存移动、对外生效的单据默认 **草稿或待审批**；**除非**策略显式允许自动提交。

#### Scenario: 草稿优先

- GIVEN 创建销售订单类写操作
- WHEN 策略要求 HITL
- THEN 系统 SHALL 仅生成草稿或待办
- AND 审批流 SHALL 与现有内控或未来工作流对接（编排层不替代审批规则引擎的全部职责）

### Requirement: 审计内容

The system SHALL 记录：主体、时间、业务键（若可解析）、逻辑 `tool_id`、MCP server 标识、连接器操作 id（若有）；LLM 调用 SHALL 记录 provider、model_id、用量摘要；计划快照 SHALL 可存以便追溯（在存储策略允许范围内）。

#### Scenario: 排障与合规

- GIVEN 运维或审计查询某次交互
- WHEN 读取审计存储
- THEN SHALL 能关联到工具调用链与模型调用元数据

### Requirement: 提示与防幻觉

The system SHALL 用系统策略约束模型输出；业务数字 **SHALL** 以连接器返回为准；未知项 SHALL 追问或转人工，**不得**编造单据号与金额。

#### Scenario: 主数据缺失

- GIVEN 用户询问某客户编码是否存在
- WHEN 连接器无结果
- THEN SHALL 明确说明未查到
- AND SHALL NOT 虚构编码
