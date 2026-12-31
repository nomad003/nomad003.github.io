/* 学习栏目数据。页面从这里渲染，改这个文件即可。
 *
 * 栏目字段：
 *   id     锚点（math / llm / infra / agent / se / systems）
 *   title  栏目标题，链到对应专栏
 *   href   专栏入口
 *   count  标题右侧的数量，如「8 篇」「33 课」
 *   blurb  一句说明
 *   items  首页列出的系列或精选条目
 *
 * 条目字段：
 *   title  标题（必填）
 *   href   链接（可选。站内路径或 https 地址）
 *
 * 不要为还没写好的内容编造标题、日期或链接。
 * 新增条目：在对应栏目的 items 里追加一个对象，保存后刷新页面。
 */
window.LEARNING = [
  {
    id: "math",
    title: "Math",
    href: "math/",
    count: "8 篇",
    blurb: "AI 的四大数学基石：骨架、训练引擎、世界观与尺子。",
    items: [
      { title: "微积分与最优化", href: "math/#calculus" },
      { title: "概率统计与贝叶斯", href: "math/#bayes" }
    ]
  },
  {
    id: "llm",
    title: "LLM",
    href: "llm/",
    count: "3 篇 · 1 图解",
    blurb: "结构、训练，以及模型为什么能工作。",
    items: [
      { title: "架构与矩阵数据流", href: "llm/arch-flow.html" },
      { title: "监督微调 SFT", href: "llm/sft.html" },
      { title: "RLHF / PPO / DPO", href: "llm/rlhf-ppo-dpo.html" },
      { title: "推理模型与 GRPO", href: "llm/reasoning-grpo.html" }
    ]
  },
  {
    id: "infra",
    title: "AI Infra",
    href: "infra/",
    count: "33 课 · 1 图解",
    blurb: "推理引擎、多卡并行、训练通信、集群调度，以及在线部署。",
    items: [
      { title: "从 4096 × 4096 矩阵乘法拆开 GPU", href: "infra/gpu-matmul.html" },
      { title: "单卡与引擎", href: "infra/#engine" },
      { title: "多卡并行", href: "infra/#parallel" },
      { title: "训练与通信", href: "infra/#train" },
      { title: "调度容错", href: "infra/#sched" },
      { title: "部署可观测", href: "infra/#serve" }
    ]
  },
  {
    id: "agent",
    title: "Agent",
    href: "agent/",
    count: "4 篇 · 1 专题",
    blurb: "运行时、工具调用，以及代码助手。",
    items: [
      { title: "图解 Pi Agent ↗", href: "https://pi-analysis-apv.pages.dev" },
      { title: "安全与沙箱", href: "agent/security-sandbox.html" },
      { title: "从虚拟化到 Agent Sandbox", href: "agent/virtualization-to-sandbox.html" },
      { title: "近五年论文全景", href: "agent/five-year-papers.html" },
      { title: "多 Agent 编排", href: "agent/multi-agent-orchestration.html" }
    ]
  },
  {
    id: "se",
    title: "SE",
    href: "se/",
    count: "2 篇",
    blurb: "规格、测试、分析与实证，以及历年最具影响力论文和软件测试代表论文。",
    items: [
      { title: "最具影响力论文全景", href: "se/influential-papers.html" },
      { title: "软件测试全景论文", href: "se/testing-papers.html" }
    ]
  },
  {
    id: "systems",
    title: "Systems",
    href: "systems/",
    count: "1 篇",
    blurb: "操作系统与分布式系统，以及历年最具影响力论文。",
    items: [
      { title: "最具影响力论文全景", href: "systems/influential-papers.html" }
    ]
  }
];
