# nomad003.github.io

[Nomad](https://nomad003.github.io) 的公开主页。游戏后端，也看内核、Linux。个人介绍在 [`/about/`](about/)。学习笔记分成七栏：图解、数学、LLM、AI Infra、Agent、软件工程、Systems。图解在 [`/visual/`](visual/)，置顶收录架构矩阵图解 [`/llm/arch-flow.html`](llm/arch-flow.html)（GPT-2 / GPT-3 / LLaMA / Qwen）、[`/visual/llm-overview.html`](visual/llm-overview.html)（图解 LLM 全景）、[`/infra/gpu-matmul.html`](infra/gpu-matmul.html)（图解 GPU）、[`/visual/agent-sandbox.html`](visual/agent-sandbox.html)（图解 Agent Sandbox）、[`/visual/rattle.html`](visual/rattle.html)（图解 Rattle）与专题「图解 Pi Agent」。数学专栏在 [`/math/`](math/)：大纲是「AI 的四大数学基石」，微积分与最优化、概率统计与贝叶斯已有正文。LLM 在 [`/llm/`](llm/)：大纲是「从输入文本到会思考的模型」，架构矩阵图解与后训练三篇已有正文。图解页仍是 [`/llm/arch-flow.html`](llm/arch-flow.html)。AI Infra 在 [`/infra/`](infra/)：33 课，覆盖推理引擎、多卡并行、训练通信、集群调度与在线部署；另有图解笔记 [`/infra/gpu-matmul.html`](infra/gpu-matmul.html)，顺着 4096 × 4096 矩阵乘法把 H100 从整张卡拆到单个加法树。Agent 在 [`/agent/`](agent/)：大纲是循环、Harness、安全沙箱与 Agentic RL，安全沙箱、从虚拟化到 Agent Sandbox、近五年论文全景与多 Agent 编排已有正文。软件工程在 [`/se/`](se/)：历年最具影响力论文全景已有正文，收录 ICSE、FSE、ASE、ISSTA 与 SIGSOFT Impact 从最早一届到 2026 年的 110 条记录；软件测试全景论文收录 1975 到 2026 年核对过的 80 篇代表论文。Systems 在 [`/systems/`](systems/)：操作系统与分布式系统的历年最具影响力论文全景已有正文，收录 SIGOPS Hall of Fame、FAST、NSDI 与 EuroSys Test of Time 从各奖最早一届到 2026 年的 107 条记录。公式用本仓库内的 KaTeX 渲染。静态 HTML / CSS / JS，无构建，无统计。

首页顶栏只保留品牌、关于、搜索、主题和 GitHub。内页顶栏是 `Nomad / 当前栏目` 路径切换。栏目目录和文章跳转由 [`nav.js`](nav.js) 的 `NAV_SECTIONS` 提供：点当前栏目打开切换菜单，或按 `⌘K` / `Ctrl+K` / `/` 搜索。没有 JS 时，当前栏目仍链到该栏首页。新增已发布页面时，改 `nav.js` 里的目录即可。

## 预览

```sh
python3 -m http.server 4173
```

打开 <http://127.0.0.1:4173>。`?theme=light` 或 `?theme=dark` 只影响这一次打开。页头按钮会把选择记在 `localStorage`。

## 增加学习条目

栏目和条目都在 [`learning.js`](learning.js)。页面会按这个文件渲染，不必改 HTML。

在对应栏目的 `items` 里追加一项：

```js
{
  title: "条目名称",
  href: "https://example.com/note"
}
```

- `title` 必填。
- `href` 可省略。没有链接时只显示文字。
- 栏目还是空的就保持 `items: []`，页面显示「持续整理中」。
- 不要为还没写好的内容编造标题、日期或链接。

六个栏目的 `id` 是 `math`、`llm`、`infra`、`agent`、`se`、`systems`。首页先列出图解，再按卡片列出这六个专栏。

## 项目列表

首页「项目」来自 [`data/github-repos.json`](data/github-repos.json)。[`scripts/sync-github-repos.py`](scripts/sync-github-repos.py) 读取 `nomad003` 的公开、非 fork、未归档仓库，并套用 [`data/github-repos-overrides.json`](data/github-repos-overrides.json) 里的中文说明和自定义链接。GitHub Actions 每天同步一次，也可以手动运行 `sync-github-repos`。页面会先显示仓库里的静态列表，再按需读取 JSON；浏览器里对 GitHub 公开 API 的检查会缓存一小时，失败时保持已有列表。

数学文章页共用 [`styles.css`](styles.css)、[`main.js`](main.js)、[`nav.js`](nav.js) 和 [`math/math.js`](math/math.js)。LLM 页同样共用这些样式与脚本，公式渲染在 [`llm/llm.js`](llm/llm.js)。架构图解页另用 [`llm/arch-flow.js`](llm/arch-flow.js) 与 [`llm/arch-flow.css`](llm/arch-flow.css)。Agent Sandbox 图解页另用 [`visual/agent-sandbox.js`](visual/agent-sandbox.js) 与 [`visual/agent-sandbox.css`](visual/agent-sandbox.css)。LLM 全景图解页另用 [`visual/llm-overview.js`](visual/llm-overview.js) 与 [`visual/llm-overview.css`](visual/llm-overview.css)。Rattle 图解页另用 [`visual/rattle.js`](visual/rattle.js) 与 [`visual/rattle.css`](visual/rattle.css)。AI Infra 页同样共用这些样式与脚本，公式渲染在 [`infra/infra.js`](infra/infra.js)。Agent 页同样共用这些样式与脚本，公式渲染在 [`agent/agent.js`](agent/agent.js)。软件工程页共用 [`styles.css`](styles.css)、[`main.js`](main.js) 和 [`nav.js`](nav.js)；论文档案数据在 [`se/papers-data.js`](se/papers-data.js)，筛选与搜索在 [`se/se.js`](se/se.js)。软件测试全景论文的数据在 [`se/testing-papers-data.js`](se/testing-papers-data.js)，筛选、排序与搜索在 [`se/testing-papers.js`](se/testing-papers.js)。Systems 页同样共用这些样式与脚本；论文档案数据在 [`systems/papers-data.js`](systems/papers-data.js)，筛选与搜索在 [`systems/systems.js`](systems/systems.js)。关于我页共用 [`styles.css`](styles.css)、[`main.js`](main.js) 和 [`nav.js`](nav.js)。KaTeX 放在 [`vendor/katex/`](vendor/katex/)。

## GitHub Pages

源是 **Deploy from a branch**：`main` 的 `/`。合并到 `main` 后发布到 <https://nomad003.github.io>。

`.nojekyll` 让 Pages 直接提供这些文件。[`pages.yml`](.github/workflows/pages.yml) 只检查文件是否齐全。不要把 Pages 源改成 GitHub Actions，否则不会再从 `main` 根目录发布。

拉丁字母用自带的 Inter（`fonts/inter-latin.woff2`，[OFL](fonts/OFL.txt)）。中文用系统字体。
