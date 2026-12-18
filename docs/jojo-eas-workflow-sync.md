# jojo 分支：同步 EAS Preview 触发规则（仅 `main`）

> **给谁**：在 `jojo` 分支日常开发的同事  
> **背景**：此前 `.eas/workflows/publish-preview-update.yml` 写成 `branches: ['*']`，**任意分支 push 都会跑 EAS**，占用配额，并把同事 Expo Go 的 preview 指到非 `main` 的 JS。  
> **已修复**：`main`、`yang` 已改为 **仅 `main` push 触发**。  
> **你这边要做一件事**：让 **远端 `jojo` 分支**上的 workflow 文件与 `yang`/`main` 一致，之后 **push `jojo` 不再触发 EAS**。

---

## 1. 规则说明（读后即懂）

| 现象 | 原因 |
|------|------|
| push `jojo` 后 Expo 出现 **Publish preview update** | 你当前 `jojo` 上的 workflow 仍是 `branches: ['*']` |
| 维护者合 `yang → main` 后同事 preview 才应对齐 | 只有 **`main` push** 才应发 OTA 到 channel `preview` |

EAS 读的是：**本次 push 对应 commit 里的** `.eas/workflows/publish-preview-update.yml`，不会去 GitHub 的 `main` 拉配置。  
因此：**每个会被 push 的分支**，本地/远端都要有 **main only** 这份文件。

**目标片段**（文件名：`.eas/workflows/publish-preview-update.yml`）：

```yaml
on:
  push:
    branches:
      - main
```

---

## 2. 你先确认自己是不是「还没同步」

在本机项目根目录执行：

```bash
git fetch origin
git show origin/jojo:.eas/workflows/publish-preview-update.yml | sed -n '3,7p'
```

若输出里仍是 `- '*'` → **需要按下面 §3 做一次**。  
若已是 `- main` → **无需操作**。

---

## 3. 推荐做法：合并 `origin/yang`（顺带对齐其它集成改动）

在 **`jojo` 分支**、工作区无未保存重要改动时：

```bash
cd work-cregis-mobile   # 换成你的实际路径

git checkout jojo
git pull origin jojo
git fetch origin

git merge origin/yang
```

- **有冲突**：优先保留 **`yang` 侧** 的 `.eas/workflows/publish-preview-update.yml`（`branches: [main]`）。其它冲突按业务与 yang 沟通处理。
- 合并后自检：

```bash
git show HEAD:.eas/workflows/publish-preview-update.yml | sed -n '3,7p'
# 必须看到：      - main
```

推送到 GitHub：

```bash
git push origin jojo
```

---

## 4. 备选：只改 workflow（不动其它代码）

若当前 `jojo` 与 `yang` 差异大、暂不想整包 merge，可 **只同步一个文件**：

```bash
git checkout jojo
git pull origin jojo
git fetch origin

git checkout origin/yang -- .eas/workflows/publish-preview-update.yml

git status   # 应只改动 publish-preview-update.yml

git commit -m "chore: EAS preview workflow 仅 main 触发"
git push origin jojo
```

再次确认：

```bash
git show origin/jojo:.eas/workflows/publish-preview-update.yml | sed -n '3,7p'
```

---

## 5. 验收（push 后 5 分钟内）

1. **GitHub**：`EDS-UED/work-cregis-mobile` → **Actions / Workflows**（或 Expo 连接的 Workflow 历史）  
   - 本次 **push `jojo`** → **不应**再出现新的 **Publish preview update**（由这次 `jojo` push 触发）。
2. **日常开发不受影响**：仍可随意 `git push origin jojo` 备份；只是 **不再自动打 preview OTA**。
3. **同事远程 preview**：仍以 **`main` 合并后的 workflow** 为准（维护者 `yang → main` 流程）。

---

## 6. 仍与流程的关系（不变）

- **push `jojo`**：GitHub 备份，**不必**立刻 PR 合 `yang`。
- **要交付集成**：照旧开 PR **base: `yang`** · compare: `jojo`，等 yang Approve 后 merge。
- **EAS / 同事扫码 preview**：**只有 `main` 更新**后才会变（不是 `jojo` push）。

---

## 7. 遇到问题

| 情况 | 处理 |
|------|------|
| merge `yang` 冲突太多 | 先用 §4「只改 workflow」；功能代码冲突留到下次 PR 前再合 |
| push 后仍看到 Workflow 跑在 `jojo` | 核对远端文件：`git show origin/jojo:.eas/workflows/...` 是否真是 `main`；Dashboard 里可能是 **push 之前** 队列里未跑完的旧任务 |
| 不确定 | 把 `git show origin/jojo:.eas/workflows/publish-preview-update.yml` 前 10 行截图给 yang |

---

## 8. 参考

- 自动发 preview 说明：`docs/eas-expo-go-preview.md`
- 三分支流程：`docs/git-branch-workflow.md`

**维护者**：yang（`theyangsong`）  
**文档版本**：2026-11-30