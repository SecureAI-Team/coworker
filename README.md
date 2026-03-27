# coworker

企业数字员工（Agentic 工作平台）。**规范真源在 OpenSpec**：能力见 [`openspec/specs/`](openspec/specs/)，变更见 [`openspec/changes/`](openspec/changes/)。

## 仓库怎么分层

| 位置 | 是什么 |
|------|--------|
| `openspec/specs/` | **SHALL 能力规范**（唯一 normative 条文） |
| `openspec/changes/<name>/` | 变更提案、设计、tasks、spec delta |
| `server/` | **P0 参考宿主**：HTTP API、LLM、MCP mock（实现上述规范，**不是**规范本身） |

OpenSpec **不**规定必须叫 `server/`；当前名字来自 `mvp-p0` 设计，见 [`openspec/specs/repository-layout`](openspec/specs/repository-layout/spec.md) 与 [`openspec/changes/mvp-p0/design.md`](openspec/changes/mvp-p0/design.md)。

## 本地运行宿主（单机）

需要 **Node >= 20.19**。

```bash
cd server
cp .env.example .env
npm ci
npm run dev
```

默认 `http://127.0.0.1:8080`：`GET /health`、`POST /v1/tasks`、`GET /openapi.json`。

## 校验与 CI

```bash
npx --yes @fission-ai/openspec@latest validate --all --strict --no-interactive
cd server && npm ci && npm run lint && npm run build && npm test
```

推送到 GitHub 后，`.github/workflows/ci.yml` 会跑 OpenSpec 与 `server` 测试；Dependabot 维护 `server` 依赖（`.github/dependabot.yml`）。

## 文档

| 文件 | 说明 |
|------|------|
| [`AGENTS.md`](AGENTS.md) | Agent / 贡献流程 |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | 分支与 PR |
| [`SECURITY.md`](SECURITY.md) | 漏洞上报 |

## 许可证

Apache License 2.0，见 [LICENSE](LICENSE)。
