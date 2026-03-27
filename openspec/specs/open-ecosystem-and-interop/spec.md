# open-ecosystem-and-interop Specification

## Purpose

把**开源影响力**做成可工程化交付的能力：借鉴 **OpenClaw** 一类项目在「个人侧」的成功要素——**易安装、可扩展、社区技能/插件、多通道、可自托管**——映射到**企业数字员工**场景时，必须叠加**治理、租户隔离与审计**（见 `governance-audit-hitl`），同时拥抱工业界正在收敛的互操作标准：

- **MCP**：工具与资源接入主协议（与 `mcp-integration` 一致）。
- **A2A（Agent2Agent）**：Agent 与 Agent 对等协作（与 MCP 互补：MCP 连工具与数据面，A2A 连跨系统/跨产品的 Agent 协作；见 [A2A 规范](https://google.github.io/A2A/)）。
- **OpenTelemetry**：追踪与指标导出，避免 APM 锁定。
- **研究向约束**：大规模工具生态下**控制上下文增长与工具加载策略**（例如 [ATLAS, arXiv:2603.06713](https://arxiv.org/abs/2603.06713) 在 MCP 基准上强调「上下文控制 + 程序化编排」而非无限堆上下文），平台 SHALL 在设计上显式支持**有界工具子集**与可复现执行路径。

本规范不规定具体 GitHub Star 目标，只规定**使社区与集成商愿意接入**的最小开放面。**A2A 网关形状与安全**见 `a2a-federation`；**OTel span/指标命名与传播**见 `telemetry-semantic-conventions`。**HTTP/JSON 对外契约与启动配置**见 `http-control-api`、`json-domain-contracts`、`runtime-configuration`；**首版交付范围与单机可玩**见 `delivery-phases-mvp`；**CI 与契约测试**见 `testing-and-ci`。

## Requirements

### Requirement: 社区制品清单与完整性

The system SHALL 为连接器、Skill、示例 MCP Server 等制品提供**可机读 manifest**（名称、版本、兼容宿主版本、入口与依赖声明）；The system SHALL 支持完整性校验（签名、哈希或等价机制），**不得**仅以不可校验的二进制分发作为唯一渠道。

#### Scenario: 加载前校验失败则拒绝

- GIVEN 某 Skill 包 manifest 与签名不匹配
- WHEN 宿主尝试加载
- THEN SHALL 拒绝加载
- AND SHALL 记录审计或安全日志

### Requirement: MCP 为主、A2A 可选联邦

The system SHALL 以 MCP 作为工具与资源接入的**主协议**；The system SHALL 可选实现 **A2A** 客户端或网关能力，以便与外部 Agent 对等协商任务、委派子任务或流式结果，**不得**要求对端暴露内部记忆或工具实现细节。

#### Scenario: 跨产品协作不泄露租户密钥

- GIVEN 已配置与某外部 A2A Agent 的信任边界
- WHEN 发起协作任务
- THEN SHALL 使用协议规定的凭证与作用域
- AND SHALL NOT 将本租户 LLM 或连接器密钥明文转发给对端

### Requirement: OpenTelemetry 兼容导出

The system SHALL 支持将关键路径（网关、编排、Tool 调用）导出为 **OpenTelemetry** 兼容的 trace/metric（具体后端可插拔）；**不得**将可观测性仅绑定单一闭源 APM。

#### Scenario: 接入企业 OTel Collector

- GIVEN 配置 OTLP 端点
- WHEN 一次完整用户任务执行
- THEN SHALL 能在标准追踪 UI 中按 `trace_id` 查看跨度链

### Requirement: 自托管与开发者引导

The system SHALL 在文档中提供**可复现的自托管或本地沙箱**路径（例如容器编排片段、最小环境变量表）；The system SHALL 提供命令行或脚本完成引导（安装、密钥注入、健康检查），降低贡献者与早期采用者成本。

#### Scenario: 新贡献者跑通示例

- GIVEN 贡献者按文档从零启动
- WHEN 执行官方健康检查命令
- THEN SHALL 返回成功且示例 MCP 或 mock 可连

### Requirement: 大工具空间下的有界加载

The system SHALL 在注册工具数量较大时**限制单次进入 Planner 上下文的工具描述规模**（例如按域、命名空间、标签、检索式懒加载或分层摘要）；**设计意图**与业界在大规模 MCP 场景下的「上下文控制 + 结构化编排」一致（参见 [ATLAS, arXiv:2603.06713](https://arxiv.org/abs/2603.06713)）。

#### Scenario: 数百工具时仍能规划

- GIVEN 注册表登记数百个逻辑工具
- WHEN 用户任务仅需财务域
- THEN Planner SHALL 仅获取 Policy 允许且与意图相关的工具子集
- AND SHALL NOT 将全部工具长描述一次性注入单次规划提示

### Requirement: 社区评测与 CI 门禁入口

The system SHALL 为社区 Skill 与连接器提供**可脚本化**的评测入口（静态校验、契约测试、可选场景回放）；The system SHALL 输出结构化通过/失败与 rubric 或摘要，供 PR 门禁使用。

#### Scenario: 贡献 PR 可自动验

- GIVEN 维护者在 CI 中启用评测入口
- WHEN 贡献者提交修改某 Skill
- THEN CI SHALL 运行校验并发布可下载的报告产物
- AND SHALL 在失败时指向具体断言
