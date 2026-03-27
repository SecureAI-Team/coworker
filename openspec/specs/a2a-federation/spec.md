# a2a-federation Specification

## Purpose

在 `open-ecosystem-and-interop` 的「可选 A2A」之上，规定本平台作为 **A2A Client 或网关**时的接口形状与安全边界。实现 SHALL 遵循 [A2A 规范](https://google.github.io/A2A/) 的传输与消息语义；本文不复制整份规范，只约束与 coworker 编排、审计、租户隔离必须对齐的部分。细节属性与追踪见 `telemetry-semantic-conventions`。

## Requirements

### Requirement: 对等端注册与能力元数据

The system SHALL 为每个受信任的 A2A 对等端维护注册记录：基址 URL、协议版本、认证方式、允许的作用域标识；The system SHALL 在发起协作前拉取或缓存对端 Agent Card 或规范等价的能力描述；**不得**对未注册端点发起生产流量。

#### Scenario: 未注册端点拒绝

- GIVEN 某 URL 未出现在 A2A 对等端注册表
- WHEN 编排尝试委派任务到该 URL
- THEN SHALL 拒绝请求
- AND SHALL 记录安全或配置错误

### Requirement: 任务信封与关联标识

The system SHALL 为每次 A2A 委派生成平台级任务信封，至少包含：`a2a.task_id` 或规范等价全局 id、`parent_trace_id`（与 `telemetry-semantic-conventions` 对齐）、`tenant_id`、`conversation_id`（若适用）；**不得**在信封中放入内部 MCP 工具实现细节或完整对话记忆。

#### Scenario: 信封可关联到 OTel

- GIVEN 一次 A2A 子任务已创建
- WHEN 运维在追踪后端查询 `parent_trace_id`
- THEN SHALL 能同时看到宿主侧 span 与 A2A 网关 span 的父子关系

### Requirement: 凭证与密钥隔离

The system SHALL 使用对等端专用凭证访问 A2A（如 OAuth client、mTLS、规范规定的 bearer 与轮换）；**不得**将本租户 LLM API Key、连接器密钥、用户刷新令牌明文嵌入 A2A 消息体或元数据。

#### Scenario: 仅转发最小代理凭证

- GIVEN 平台已配置某 A2A 的客户端密钥
- WHEN 网关构造出站请求
- THEN SHALL 仅附加该协议与注册表允许的头或字段
- AND SHALL NOT 附带无关云厂商密钥

### Requirement: 入站 A2A 网关可选

The system SHALL 若暴露为 A2A Server 接收外部 Agent 调用，**必须**在边缘完成认证、租户解析与速率限制；**不得**将未认证流量直接映射到内部 Tool 执行器。

#### Scenario: 未认证入站拒绝

- GIVEN 入站请求缺少有效凭证
- WHEN 命中 A2A 入站端点
- THEN SHALL 返回 401 或规范等价错误
- AND SHALL NOT 执行 Tool

### Requirement: 错误与超时映射

The system SHALL 将 A2A 对端错误与超时映射为平台稳定错误码；The system SHALL 对可重试错误实现指数退避或上限；**不得**无限重试导致资源耗尽。

#### Scenario: 对端超时

- GIVEN 对端在约定时间内无响应
- WHEN 网关判定超时
- THEN SHALL 向编排层返回可归类超时错误
- AND SHALL 产生带 `a2a.task_id` 的审计或 span 失败状态
