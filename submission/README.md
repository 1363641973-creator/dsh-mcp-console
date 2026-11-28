# 投稿到 awesome-dsh-plugin

仓库已经上线：**https://github.com/1363641973-creator/dsh-mcp-console**

## 已经满足的条件

| 要求 | 状态 |
|---|---|
| 公开仓库 | ✅ `1363641973-creator/dsh-mcp-console`，已推到 `main` |
| `package.json` 里有 `dsh.bundle` | ✅ `dsh.bundle.patch` → `cordis.patch.yml` |
| 旁边有 `cordis.patch.yml` | ✅ 插入 `mcp-console` 这一行 |
| 真实可用的代码 | ✅ 已在 Desktop profile 里安装运行 |
| 无构建步骤 | ✅ 纯 ES 模块，`dsh plugin add` 不需要构建授权 |
| 官方包用 peerDependencies | ✅ 本包零依赖，无需声明 |
| GitHub 托管的位图图标 | ✅ `assets/icon-180.png`（180×180 透明 PNG） |
| `dsh-plugin` topic | ✅ 已在仓库上设置 |
| 投稿条目 | ✅ [`1363641973-creator__dsh-mcp-console.yml`](1363641973-creator__dsh-mcp-console.yml) |
| 本地预检 | ✅ `node scripts/check-entry.mjs submission/1363641973-creator__dsh-mcp-console.yml` |

## 还剩下什么

1. **等仓库满 1 天。** 仓库建于 2026-11-28，CI 会卡这一条。重新提交没有任何影响，晚一天提不损失什么。
2. **提一个 PR** 到 `awesome-dsh-plugin`，只加一个文件：

   ```
   data/plugins/1363641973-creator__dsh-mcp-console.yml
   ```

   内容就是本目录里的投稿条目，原样复制。**不要**手工改那边的两个 README——它们由 `data/plugins/*.yml` 生成。

## 投稿前可选

- **截图**（1–8 张 PNG/JPEG/WebP）：放进 `assets/`，然后在 `package.json` 旁边加一个 `screenshots.json`：

  ```json
  ["assets/screenshot-1.png", "assets/screenshot-2.png"]
  ```

  不加也没关系，市场会自动从仓库 README 里抽图。
- **npm 发布**：收录不依赖它。如果要发，发布包的 `repository` 字段必须指回本仓库，并且先去掉 `"private": true`。

## CI 依次检查什么

1. 每个 PR 最多 3 条。
2. 从仓库 `package.json` 读 `dsh.bundle` —— 只声明 `dsh.client` 会在这里失败。
3. 仓库年龄 ≥ 1 天。
4. `awesome-lint` 与站点构建：双语一致性、分隔符、日期、截图。

`READMEs match data/plugins` 红叉通常是 README 快照落后于后来某次合并，维护者合并时会重新生成，不归我们修。`awesome-lint` 和陈旧 fork 守卫则归我们修。

## 人工会读什么

描述会被当作对插件的事实声明，并与代码核对。我们的描述是：侧边栏页面和插件页标签、实时状态、添加、启用、停用、重启、测试、删除——每一条都在 [`client.js`](../client.js) 里有对应实现。以后改这行描述时请保持一致，不要写代码里没有的数字或功能。

`category: tools` 是最贴切的分类。维护者会随意调整分类，选得不够准不算被拒。