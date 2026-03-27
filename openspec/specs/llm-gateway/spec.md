# llm-gateway Specification

## Purpose

为「企业数字员工」提供统一模型推理入口：对接国内云厂商（阿里云 Dashscope、火山引擎等）Coding Plan 或兼容 API，支持路由与降级，供 Intent、Planner、Re-plan、Crew 内各成员调用。**网关集中**密钥、路由、用量与按任务类型参数，便于与 `observability-and-guardrails` 的预算与限流策略对齐。

## Requirements

### Requirement: 统一推理接口

The system SHALL 对编排层暴露稳定推理调用接口；业务代码 SHALL NOT 直接散落各云 SDK。

#### Scenario: 编排节点调用网关

- GIVEN 编排节点需要一次补全或结构化输出
- WHEN 调用 LLM 网关并传入任务类型与消息
- THEN 请求经网关转发至当前策略选定的 Provider
- AND 返回结果或可归类错误（含 provider 便于排障）

### Requirement: 多 Provider 与降级

The system SHALL 支持至少两个 Provider 配置，并 SHALL 支持主备或故障转移策略。

#### Scenario: 主 Provider 失败

- GIVEN 已配置备用 Provider 且策略允许降级
- WHEN 主 Provider 返回可重试错误
- THEN 网关 SHALL 重试或切换备用
- AND 日志 SHALL 记录实际 Provider 与 model_id

### Requirement: 密钥外置

The system SHALL NOT 在仓库硬编码 API Key；密钥 SHALL 来自环境或密钥管理。

#### Scenario: 未配置密钥

- GIVEN 运行环境未提供有效密钥
- WHEN 发起推理
- THEN SHALL 返回明确错误

### Requirement: 按任务类型调参

The system SHALL 支持按任务类型（如 Intent、Planner、Re-plan）配置不同温度与模型映射，以降低规划漂移与成本（与规划文档对齐）。

#### Scenario: 规划步偏低温度

- GIVEN 任务类型为 Planner
- WHEN 网关选择参数
- THEN 配置 SHALL 允许使用更保守的 temperature 与 max_tokens 策略

### Requirement: 用量与计费可见性

The system SHALL 在每次推理响应路径上暴露或可查询**用量摘要**（如 token 计数或云厂商返回的用量字段），供 `observability-and-guardrails` 与租户预算聚合使用。

#### Scenario: 用量进入审计

- GIVEN 某次 Planner 调用经网关成功返回
- WHEN 审计或运维拉取该次调用的元数据
- THEN SHALL 能读取 provider、model_id 与用量摘要（若 Provider 提供）
