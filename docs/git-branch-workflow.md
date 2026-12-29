# Git 分支、权限与协作流程

> 业务仓库：`EDS-UED/work-cregis-mobile`  
> 设计系统：`EDS-UED/eds-mobile`（路径 `../eds-mobile`）  
> **Agent 权威**：`.cursor/rules/work.md` **§3.3**（合入 `main` 用 **`commit-tree` 叠快照** · 禁 `merge yang` · 禁 reset `yang`←`main`）· §3.3.1 关键词  
> 本文面向 **人工操作**与维护者对照；Cursor **提交 / 拉取 / 推 / 合并 / 同步** 以 `work.md` 为准。

---

## 1. 总览

```text
jojo ──PR（须 yang 审）──► yang ──PR（0 review，EAS check）──► main
                              │                                    │
                              └─ 维护者日常开发、收 jojo 代码          └─ 同事 EAS preview 对齐
```

| 概念 | 含义 |
|------|------|
| **提交** | 仅本地 `commit`，不 `push` |
| **拉取** | 本机分支对齐 **已 merge 的远端同名分支**（≠ 拉 EDS dist） |
| **推** | `yang` 集成到 **`main`** + 等 EAS **preview** 成功 |
| **同步** | 仅指拉最新 **`@eds-evergreen/mobile` dist**（§3.1.2），与 Git 拉取无关 |

---

## 2. 双仓库

| 本地目录 | GitHub 远程 | 作用 |
|----------|-------------|------|
| `work-cregis-mobile` | [EDS-UED/work-cregis-mobile](https://github.com/EDS-UED/work-cregis-mobile) | Cregis 业务 App |
| `../eds-mobile` | [EDS-UED/eds-mobile](https://github.com/EDS-UED/eds-mobile) | EDS Mobile；EAS 构建时 **clone `main` + `pnpm build:mobile`** |

**推业务到 `main` 时**：若 DS 有改动，应先 **`eds-mobile` 的 `main` 已 push**，再合业务 `main`，避免云端短暂「新 JS + 旧 EDS」。（Workflow 默认 `EDS_MOBILE_GIT_REF=main`。）

### 2.1 EDS Mobile 仓库：只读同步 vs 写入

EDS 与业务仓 **分支模型不同**：eds-mobile 默认 **只有维护者写 `main`**；其他人 **只能同步（读）**，不能改远端。

| 仓库 | 分支 | 谁能 push |
|------|------|-----------|
| **eds-mobile** | `main` | **仅维护者** `theyangsong`（Ruleset bypass） |
| **work-cregis-mobile** | `jojo` / `yang` / `main` | 见下文 §3 |

**他人「同步」EDS（无写权限）**

- 业务仓：`「同步」` → `ensure-eds-mobile.mjs` + `npm install`（拉 `main` 构建 dist）
- 或只读：`git clone` / `git pull` [EDS-UED/eds-mobile](https://github.com/EDS-UED/eds-mobile)（public 可读；push 会 403 / Ruleset 拦截）

**协作者（当前）**

| 用户 | eds-mobile 角色 |
|------|-----------------|
| `theyangsong` | Admin + Ruleset bypass |
| `lulujj123` | **Read**（可拉代码，不可 push） |

**Ruleset**：[eds-mobile / main](https://github.com/EDS-UED/eds-mobile/rules/27710775) — 禁删、禁强推、禁无 bypass 的 push。

完整说明（维护者推送、新人 checklist）：[eds-mobile · git-access-and-collaboration.md](https://github.com/EDS-UED/eds-mobile/blob/main/docs/git-access-and-collaboration.md)（维护者 push 该文件后进 `main` 后，链接即稳定）。

---

## 3. 三分支角色（仅 work-cregis-mobile）

> 历史：旧分支名 `dev` 已更名为 **`yang`**。

| 分支 | 用途 | 谁可以 push | 怎么进这个分支 |
|------|------|-------------|----------------|
| **`jojo`** | jojo 功能开发 | **jojo**（`lulujj123`） | 在 `jojo` 上 commit / push |
| **`yang`** | 维护者开发 + 集成 jojo | **yang**（`theyangsong`，可直推） | jojo：**PR → `yang`**；维护者：直推 |
| **`main`** | 对外集成、EAS OTA 对齐 | **禁止**日常直 push | **仅** **`yang` → `main` PR**（维护者操作） |

**禁止**：jojo 直推 `yang` / `main`；任何人在 `main` 上日常直改。

### 3.1 分支历史与里程碑（对齐 Desktop · main / yang 分工）

与 **`work-cregis-desktop`** 同一套心智模型：

| 分支 | 角色 | Git 图上应看到什么 |
|------|------|---------------------|
| **`main`** | **对外里程碑 / 发版线** | **一条竖线**：`Design-1` → `Design-2` → … → 当前 `Design-N`（或类似 `3.10.0: xxx` 的版本提交） |
| **`yang`** | **维护者日常开发线** | **自己的提交链**：从工作流起点往后叠 commit；**尖端是「正在干活的 HEAD」**，**不等于 `main`** |
| **`jojo`** | 协作者功能线 | 独立链 → 经 PR 合入 `yang` |

```text
                    （可选）jojo ──PR──► yang 开发链 ──PR/里程碑──► main 竖线
                                         ▲                           │
                                         │ 合入只让 main 往前走       │
                                         └─ merge main 回 yang      ▼
                                            （拉里程碑，不是 reset）   Design-N
```

#### 必须遵守

1. **代码进里程碑 → 只体现在 `main` 往前走**（`yang → main` PR，或维护者按 §7 合入）。
2. **合并后禁止** `git reset --hard origin/main` **再推 `yang`** —— 那会把 `yang` 变成 `main` 的复印件，和 Desktop「`yang` 长链、`main` 另一条线」矛盾。
3. **合并后若要同步里程碑到开发线**：在 `yang` 上 **`git merge origin/main`**（或 rebase onto `main`，团队同意时），**保留 `yang` 上已有开发提交**。
4. **新功能 commit 在 `yang`（或 jojo）上打**，不要直接在 `main` 上日常提交（Ruleset 也已禁止直推 `main`）。

#### `main` 上的里程碑怎么写（Mobile）

- 对外节点用 **`Design-N：简短说明`**（与历史 `Design-1` … `Design-4` 一致）。
- 合入一批 `yang` 工作后，在 **`main` 尖端** 应能读出「当前集成到哪一里程碑」；**不必**把 `yang` 上每一个开发 commit 都原样复制到 `main`（PR merge / squash 均可，见 §7）。
- **EAS preview** 仍只跟 **`main`**（见 §7、[`eas-expo-go-preview.md`](./eas-expo-go-preview.md)）。

#### 与 Desktop 对照

| Desktop | Mobile（本仓） |
|---------|----------------|
| `main` 上 `3.10.0: …` 竖排 | `main` 上 `Design-N: …` 竖排 |
| `yang` 从「开始新的工作流」等起点拉长 | `yang` 上维护者日常 commit 链 |
| 发版看 `main` 标签 | 同事 OTA / 对齐看 `origin/main` |

#### 避免「两条无共同祖先的历史」（unrelated histories）

若 `main`（里程碑链）与 `yang`（开发链）**从未从同一 commit 分叉**，会出现：

- `git merge-base main yang` 为空；
- 合并只能 `--allow-unrelated-histories`，图上 **旁支 + 双父 merge**，且 **119+ add/add 冲突**；
- **错误补救**：把 `yang` 指到与 `main` 同一提交 —— **仍不符合分工**。

**预防（从今往后）**

- 新开长期开发前：`git fetch origin && git checkout yang && git merge origin/main`（或从当前 `main` 拉出新线），保证 **与 `main` 有共同祖先**。
- 仓库若必须用「里程碑空历史」重建 `main`，应在文档记下 **重置点**，并让 `yang` **rebase 到该点**，而不是两条 orphan 链硬 merge。

#### 已落地的线性 `main`（2025-12-28）

当时 `main`（Design-1～4）与 `yang`（11 个开发提交）无共同祖先。维护者将 **`main` 收成单线**：

```text
Design-5：合并 yang 最新   ← main / origin/main 尖端（线性，单父于 Design-4）
Design-4：处理胶囊不显示问题
Design-3 → Design-2 → Design-1
```

- **`origin/yang`** 保持在 **开发尖端**（合入前 `yang` 顶：如 `修复众多问题`），**与 `main` 提交哈希不同**属正常。
- `main`（Design-5）与 `yang` 尖端 **树可能略有差异**（里程碑链上曾有的文件）；下一轮以 **`merge origin/main` 进 `yang`** 收敛。

#### 维护者检查（看图是否正常）

| 检查项 | 正常 | 异常 |
|--------|------|------|
| `origin/main` 标签位置 | 最新 `Design-N` | 标签在 `yang` 开发提交上 |
| `origin/yang` 与 `origin/main` | **不同 commit**（除非刚合完且尚未在 `yang` 新提交） | 长期 **哈希完全相同** |
| 合入后 `yang` | 可选 `merge origin/main`，继续在新 commit 上开发 | `reset --hard main` 推 `yang` |
| 历史图 `main` | 里程碑竖线为主 | 长期挂双父 merge、与 `yang` 无共同祖先却反复 merge |

---

## 4. GitHub Rulesets（权限与技术约束）

仓库：[Settings → Rules](https://github.com/EDS-UED/work-cregis-mobile/settings/rules)

| 规则集 | 保护分支 | 规则要点 | Bypass（可跳过规则的人） |
|--------|----------|----------|---------------------------|
| [**main**](https://github.com/EDS-UED/work-cregis-mobile/rules/23519770) | `main` | 禁删/强推/直 push；合并须 PR；**required review = 0** + EAS 绿 | **`theyangsong`**（维护者 merge，等同 `work-yang` bypass） |
| [**work-yang**](https://github.com/EDS-UED/work-cregis-mobile/rules/27705187) | `yang` | 同上；**`jojo`→`yang` PR 须 +1 review** | `theyangsong`（直推 `yang`、代合并） |
| [**work-jojo**](https://github.com/EDS-UED/work-cregis-mobile/rules/27705869) | `jojo` | 禁删/强推/直 push | `lulujj123`、`theyangsong` |

### 审批分工（约定）

| 流向 | 要不要人工 Approve | 谁操作 |
|------|---------------------|--------|
| **jojo → yang** | **要**（至少 1 次，由维护者审） | **yang**：Review → Approve → Merge |
| **yang → main** | **不要**（0 review；不靠给自己点 Approve） | **yang**：等 CI/EAS check 绿 → 直接 Merge |

`main` 上仍走 **PR + EAS「Publish preview update」**，只是不等「假二审」。

---

## 5. 角色速查

| GitHub 用户 | 角色 | 典型操作 |
|-------------|------|----------|
| **theyangsong**（yang） | 维护者 / 管理员 | 直推 `yang`；审并 merge **jojo→yang**；开并 merge **yang→main**；本地多在 `yang` |
| **lulujj123**（jojo） | 功能开发 | 直推 **`jojo`**；开 PR **base: `yang`**；不能自合进 `yang` |

换分支（双方通用）：

```bash
git fetch origin
git checkout yang   # 或 jojo
git pull origin yang   # 或 jojo
```

---

## 6. 流程 A：jojo 交付给 yang

**参与者**：jojo 提交 PR，**yang 审合并**。

### jojo

1. 在 `jojo` 分支开发：`git checkout jojo` → commit → `git push origin jojo`
2. GitHub：**New pull request** — **base: `yang`** · **compare: `jojo`**
3. 填标题/说明，创建 PR；**不要**自己 Merge（缺 review 会 blocked）

### yang（维护者）

1. 打开 PR 列表（可筛 `is:pr base:yang`）
2. 看 **Files changed**、讨论、自动化检查
3. **Review changes** → **Approve**（或 Request changes）
4. **Merge pull request**

**命令行（yang，`gh` 已登录）**：

```bash
gh pr list --base yang
gh pr review <编号> --approve
gh pr merge <编号> --merge
```

### yang 合并后同步到本机

```bash
cd work-cregis-mobile
git fetch origin
git checkout yang
git pull origin yang
```

有未提交改动：`git stash` → `pull` → `git stash pop`。

---

## 7. 流程 B：yang 集成到 main（对外 preview）

**仅维护者**；目标：**`main` 尖端 +1 个 `Design-N` 里程碑，树 = 当前 `origin/yang` tip 的产品树**（**≠** 让 `yang` 与 `main` 同提交哈希），且 EAS **preview** 与 `main` 一致。

### 检查清单

- [ ] 在 **`yang`** 上，工作区干净
- [ ] `git pull origin yang`
- [ ] `npm run typecheck`
- [ ] 若改了 `eds-mobile`：其 **`main` 已 push**（先于业务 `main`）

### 步骤

1. `git push origin yang`（若有新 commit）
2. **合入 `main`（推荐与 Agent 一致 · 叠快照）** — **勿** `git merge yang`（易旁支 / unrelated）：

```bash
git fetch origin
TREE=$(git rev-parse origin/yang^{tree})
NEW=$(git commit-tree "$TREE" -p origin/main -m "Design-N：简短说明")
git push origin "$NEW":main
```

   亦可用 **PR**（base `main` · compare `yang`），但 merge 结果须等价：**`main` 单父 +1、树 = `yang` tip**（squash 一条 `Design-N` 亦可）。

3. 等 **Publish preview update** ✅（EAS Workflow）
4. 规则集 **main** 已配 **`theyangsong` bypass**（维护者不等假二审）
5. 本地对齐（**merge，不要 reset `yang` 成 `main`**，见 §3.1）：

```bash
git fetch origin
git checkout main
git pull origin main

git checkout yang
git merge origin/main    # 把里程碑合回开发线，保留 yang 上未推送/后续提交
# 若有冲突：以继续开发为准解决，再 push origin yang
```

或让 Cursor 执行关键词 **「推」**（按 `work.md` §3.3.1 完整跑通）。

### EAS / 同事预览

| 项 | 值 |
|----|-----|
| Team | `theyangsongs-team` |
| 项目 | `cregis`（`@theyangsongs-team/cregis`） |
| Channel | `preview` |
| SDK | **Expo Go SDK 58** |
| Dashboard | https://expo.dev/accounts/theyangsongs-team/projects/cregis → **Updates** → Preview 二维码 |

详解：[eas-expo-go-preview.md](./eas-expo-go-preview.md)

**查看 Workflow 状态**：

```bash
npx eas-cli workflow:runs --limit 5
```

---

## 8. 维护者（yang）日常开发

| 意图 | 做法 |
|------|------|
| 本地改代码 | `git checkout yang`，正常开发 |
| 只备份到 GitHub `yang` | commit 后 `git push origin yang`（**不触发 EAS**；Workflow 仅监听 `main`） |
| 收 jojo 代码 | 流程 A → **拉取** |
| 给同事发 OTA | 流程 B 或对 Cursor 说 **推** |
| 拉最新 EDS dist 到本机 | 说 **同步**（跑 `ensure-eds-mobile` 等），不是 `git pull` |

---

## 9. 常见问题

### PR 显示「Review required」

| PR 类型 | 是否正常 | 操作 |
|---------|----------|------|
| **jojo → yang** | 正常 | yang **Approve** 后再 Merge |
| **yang → main** | 异常（规则应为 0 review） | 核对 [main 规则](https://github.com/EDS-UED/work-cregis-mobile/rules/23519770)；Checks 绿后应能直接 Merge。若 UI 缓存仍 blocked，维护者可用 bypass fast-forward `main`（与 PR 同内容），详见 `work.md` §3.3.1 |

### 不能给自己 PR 点 Approve

GitHub 不允许作者给自己 PR Approve；**yang→main 本来就不该走这一步**。

### 「拉取」和「同步」

- **拉取**：`git pull origin yang`（或 jojo 拉 `jojo`）
- **同步**：更新 `node_modules` / `file:../eds-mobile` dist，**不自动发生**

---

## 10. 与 Agent 关键词对照

| 你对 Cursor 说 | Agent 会做（摘要） |
|----------------|-------------------|
| **提交** | 在 `yang` 上 commit + typecheck，**不** push |
| **拉取** | `fetch` / `pull origin yang`；若刚推过 main 会再 `merge origin/main` |
| **推** | `yang→main` PR + merge + eds-mobile 顺序 + 等 EAS + 给 Preview 信息 |
| **同步** | `ensure-eds-mobile` / `npm install` 等（**不是** Git pull） |

---

## 11. 修订记录

| 日期 | 说明 |
|------|------|
| 2026-11-20 | 初版：`main` 0 review、`work-yang` jojo 进 yang +1 review；§2.1 eds-mobile 只读同步 |
| 2026-12-28 | §3.1 main/yang 里程碑分工、对齐 Desktop、unrelated 预防、Design-5；§7 **`commit-tree` 叠快照** 与 `work.md` §3.3 对齐；合入后 `yang` 用 merge 不用 reset |

规则变更后请同步更新本文与 `.cursor/rules/work.md` §3.3。