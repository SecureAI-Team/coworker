# github-open-source Specification

## Purpose

规定**公开托管在 GitHub**（或兼容 forge）时的仓库级元数据与协作入口；与运行时 capability 正交，面向维护者与贡献者。归档自 change `mvp-p0` 的 delta 后与本文件对齐。

## Requirements

### Requirement: 根目录开源与社区文件

The repository SHALL 在**根目录**包含 **`LICENSE`**、**`CONTRIBUTING.md`**、**`SECURITY.md`**；**不得**在默认分支移除 `LICENSE` 后仍以开源名义分发二进制或镜像。

#### Scenario: 新贡献者可见许可

- GIVEN 用户从 GitHub 克隆仓库
- WHEN 查看根目录
- THEN SHALL 存在 `LICENSE` 与 `CONTRIBUTING.md`
- AND SHALL 能读取 SPDX 或文件头标明的许可条款

#### Scenario: 漏洞有上报渠道

- GIVEN 安全研究者发现漏洞
- WHEN 阅读 `SECURITY.md`
- THEN SHALL 能找到上报步骤（GitHub Security Advisories 或加密邮箱）

### Requirement: 拉取请求模板自检

The repository SHALL 在 **`.github/pull_request_template.md`**（或 GitHub 支持的等价路径）提供 PR 自检项：未提交密钥、OpenAPI/契约已更新、CI 预期；**不得**使用空模板导致贡献者忽略质量门禁。

#### Scenario: 打开 PR 时提示

- GIVEN 贡献者在 GitHub 打开 PR
- WHEN 编辑描述
- THEN SHALL 显示模板中的检查清单
