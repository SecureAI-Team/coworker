# runtime-configuration Specification

## Purpose

规定宿主配置来源、前缀与密钥处理。与 `llm-gateway`、`mcp-integration` 一致。**P0** 以单机运行为主：环境变量 + 可选单文件 compose，**不得**要求多套环境变量文件才能在本机起演示（见 `delivery-phases-mvp`）。

## Requirements

### Requirement: 前缀与来源

The system SHALL 支持环境变量与可选配置文件；The system SHALL 使用 `COWORKER_` 前缀作为宿主自有变量（全文一致）。

#### Scenario: 表驱动启动

- GIVEN 仅设置文档中的 `COWORKER_*`
- WHEN 启动进程
- THEN SHALL 完成配置加载

### Requirement: 密钥不外泄

The system SHALL NOT 在仓库中提交真实密钥；The system SHALL 从环境或密钥管理读取 LLM 与 MCP 凭证；**不得**在日志中打印密钥明文。

#### Scenario: 错误日志安全

- GIVEN 启动失败
- WHEN 查看 stderr
- THEN SHALL NOT 含 API Key 明文

### Requirement: LLM 变量文档化

The system SHALL 文档化 LLM 相关变量（如 provider、base URL、API key 名称）；**不得**依赖未命名变量启动网关。

#### Scenario: 新成员可配

- GIVEN 仅 README 中的 env 表
- WHEN 填写 Dashscope 或兼容网关
- THEN SHALL 能连通 `llm-gateway`

### Requirement: MCP 可配置

The system SHALL 文档化 MCP Server 列表配置（env 或文件）；**不得**要求改代码换 MCP 端点。

#### Scenario: 换端点重启即可

- GIVEN 更换 MCP 主机
- WHEN 更新配置并重启
- THEN SHALL 指向新端点

### Requirement: 危险能力开关

The system SHALL 为 A2A 入站等能力提供显式开关（如 `COWORKER_ENABLE_A2A`）；**不得**默认开启未文档化的对外联邦。

#### Scenario: 默认关闭联邦

- GIVEN 未设置 A2A 开关
- WHEN 启动
- THEN A2A 入站 SHALL 关闭或等价安全默认
