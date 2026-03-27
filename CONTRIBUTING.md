# 贡献指南

感谢考虑为 **coworker** 做贡献。本仓库以 **OpenSpec** 为事实来源（见 [`AGENTS.md`](AGENTS.md)）。

## 开发流程

1. **读规范**：相关能力在 [`openspec/specs/<capability>/spec.md`](openspec/specs/)。
2. **变更提案**：较大功能请通过 OpenSpec **change**（例如 [`openspec/changes/mvp-p0/`](openspec/changes/mvp-p0/)）组织 `proposal` → `design` → `tasks`。
3. **校验**：提交前在仓库根执行：
   ```bash
   npx @fission-ai/openspec validate --all --strict --no-interactive
   ```
4. **Pull Request**：使用模板自检清单；**不要**提交 API Key、`.env` 含真实密钥。

## 代码与风格

- 与现有目录/语言约定一致（P0 运行时语言见 `openspec/changes/mvp-p0/design.md`）。
- 契约与实现一致：更新 OpenAPI / 契约测试（见 `openspec/specs/testing-and-ci`）。

## 行为准则

参与即表示同意友好、专业的协作；如有冲突，以维护者解释为准。

## 首次发布到 GitHub

仓库内需启用 **Actions** 与 **Dependabot**（默认公开仓库即可；私有仓库需在 Settings 中打开 Actions/Dependabot）。

若本地尚未 `git init` / 无 `origin`：

```bash
git init
git add .
git commit -m "Initial import: OpenSpec + server P0 host"
gh repo create <your-namespace>/coworker --public --source=. --remote=origin --push
```

将 `<your-namespace>` 换成你的用户或组织名。若已存在远程，只需 `git remote add origin ...` 后 `git push -u origin main`。
