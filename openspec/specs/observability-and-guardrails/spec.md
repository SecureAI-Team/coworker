# observability-and-guardrails Specification

## Purpose

对齐市场对 **Agentic 可观测性**与**生产护栏**的期望：长任务可感知进度、调用链可排障、LLM/Tool 调用可限流与关联；**护栏**在敏感路径上执行策略与输出校验，与 `governance-audit-hitl` 互补（护栏偏执行时技术约束，治理偏组织与权限）。**OpenTelemetry 的 span 名、属性与指标**以 `telemetry-semantic-conventions` 为准。

## Requirements

### Requirement: 用户可感知的执行进度

The system SHALL 对长时运行任务暴露**可订阅的进度事件**（如 SSE、WebSocket 或等价流式通道），包含阶段名、可选百分比或步序号；**不得**在无可观测通道时静默阻塞直至结束而无反馈。

#### Scenario: 多步编排可见

- GIVEN 一次执行包含多步 Tool 或多次 Re-plan
- WHEN 用户在工作台或 IM 侧等待结果
- THEN 客户端 SHALL 能收到至少「开始 / 步完成 / 结束或失败」类事件
- AND 失败时 SHALL 携带可归类错误码

### Requirement: 关联标识与排障

The system SHALL 为每次用户任务生成或传播**关联 ID**（如 `trace_id`、`conversation_id`、`crew_run_id`），并 SHALL 贯穿 LLM 调用、Tool 调用与审计记录，便于跨组件检索。

#### Scenario: 从报错到日志

- GIVEN 用户报告某次交互失败
- WHEN 运维仅持有前端展示的关联 ID
- THEN SHALL 能在日志或审计存储中定位同一请求链

### Requirement: LLM 调用限流与预算

The system SHALL 支持按租户或按任务配置 **LLM 调用速率与并发上限**（如 RPM、并发数）；The system SHALL 支持按任务类型配置 **token 或费用预算**上限，超限 SHALL 拒绝或降级并记录审计。

#### Scenario: 预算耗尽

- GIVEN 租户当日 token 预算已用尽
- WHEN 新请求进入 LLM 网关
- THEN SHALL 返回明确错误
- AND SHALL NOT 静默无限制调用计费接口

### Requirement: 护栏与敏感 Tool 前后检

The system SHALL 对标记为高风险的 Tool 调用执行**执行前策略校验**（权限、参数形状、业务键）；The system SHALL 对模型输出中涉及业务事实的声明**在可能时**与 Tool 结果或检索片段对齐（**不得**用护栏替代事实来源；冲突时 SHALL 追问或降级）。

#### Scenario: 写操作前拦截

- GIVEN 某 Tool 被标记为产生对外生效单据
- WHEN 调用参数缺少组织或审批上下文
- THEN 护栏 SHALL 阻止调用
- AND SHALL 产生可审计记录
