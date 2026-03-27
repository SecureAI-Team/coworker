# Agent instructions (OpenSpec)

本仓库使用 [OpenSpec](https://github.com/Fission-AI/OpenSpec) 做规范驱动开发。

- 能力规范目录：`openspec/specs/<capability>/spec.md`（实现优先读：`http-control-api`、`json-domain-contracts`、`runtime-configuration`、`delivery-phases-mvp`、`testing-and-ci`、`repository-layout`；GitHub 元数据见 `github-open-source`；其余含 `multi-agent-crew`、`observability-and-guardrails`、`open-ecosystem-and-interop`、`a2a-federation`、`telemetry-semantic-conventions` 等）
- 进行中的变更：`openspec/changes/mvp-p0/`（P0 单机宿主 + 开源基线）
- 变更流程：提案 → 实现 → 归档（见 Cursor 命令 `/opsx:*`）
- 项目上下文：`openspec/config.yaml` 中的 `context`

实现新功能前，优先阅读相关 `spec.md`，再通过 `openspec` 创建或更新 change，而不是直接堆代码。
