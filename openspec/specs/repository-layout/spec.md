# repository-layout Specification

## Purpose

约定**仓库目录职责**：与 OpenSpec 的「规范在 `openspec/`、实现在别处」一致，避免把业务代码与能力规范混在同一目录。**不**规定必须用 `server` 这个名字；若重命名实现目录，**必须**同步更新本 spec、`README` 与 `openspec/changes/mvp-p0/design.md`。

## Requirements

### Requirement: 能力规范仅位于 openspec

The repository SHALL 将 **OpenSpec 能力规范**（`spec.md` 与 `config.yaml`）置于 **`openspec/`** 下；**不得**将 `openspec/specs/**/spec.md` 的正文挪到 `server/` 或应用目录作为唯一真源。

#### Scenario: 贡献者查找 SHALL 条款

- GIVEN 贡献者需要确认某行为是否被规范要求
- WHEN 在仓库中搜索规范
- THEN SHALL 在 `openspec/specs/` 找到对应 capability
- AND SHALL NOT 仅以 `server/src` 为规范依据

### Requirement: P0 宿主实现目录可发现

The repository SHALL 在根 **`README.md`** 或 **`openspec/changes/mvp-p0/design.md`** 中指明 **P0 HTTP 宿主**（实现 `http-control-api` 等）的**当前代码路径**；当前约定为 **`server/`**（Node/TypeScript 包 `@coworker/host`）。

#### Scenario: 克隆后知道从哪启动

- GIVEN 用户克隆仓库
- WHEN 阅读 README 或 mvp-p0 design
- THEN SHALL 能定位到宿主目录与 `npm` 命令

### Requirement: 变更提案与主规范分离

The repository SHALL 将 **OpenSpec change**（proposal/design/tasks/delta）置于 **`openspec/changes/<name>/`**；**不得**把 change 仅存放在 issue 或私有文档中而无目录。

#### Scenario: 实现对照变更

- GIVEN 开发者实现 `mvp-p0`
- WHEN 需要对照范围与非目标
- THEN SHALL 能打开 `openspec/changes/mvp-p0/` 下文件
