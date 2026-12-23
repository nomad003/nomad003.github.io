/* 学习栏目数据。页面从这里渲染，改这个文件即可。
 *
 * 栏目字段：
 *   id     锚点（math / llm / infra / agent）
 *   title  栏目标题，链到对应专栏
 *   href   专栏入口
 *   count  标题右侧的数量，如「8 篇」「33 课」
 *   blurb  一句说明
 *   items  首页列出的系列或精选条目
 *
 * 条目字段：
 *   title  标题（必填）
 *   href   链接（可选。站内路径或 https 地址）
 *   note   一句说明（可选。省略则显示为单行）
 *
 * 不要为还没写好的内容编造标题、日期或链接。
 * 新增条目：在对应栏目的 items 里追加一个对象，保存后刷新页面。
 */
window.LEARNING = [
  {
    id: "math",
    title: "数学",
    href: "math/",
    count: "8 篇",
    blurb: "AI 的四大数学基石：骨架、训练引擎、世界观与尺子。",
    items: [
      {
        title: "微积分与最优化",
        href: "math/#calculus",
        note: "训练引擎。梯度、收敛、随机优化与约束优化，四篇。"
      },
      {
        title: "概率统计与贝叶斯",
        href: "math/#bayes",
        note: "世界观。似然、密度、MLE / MAP 与贝叶斯计算，四篇。"
      }
    ]
  },
  {
    id: "llm",
    title: "大模型原理",
    href: "llm/",
    count: "3 篇",
    blurb: "结构、训练，以及模型为什么能工作。",
    items: [
      {
        title: "监督微调（SFT）",
        href: "llm/sft.html",
        note: "把只会续写的基座，收成会对话、会按步骤解题。"
      },
      {
        title: "偏好对齐：RLHF、PPO 与 DPO",
        href: "llm/rlhf-ppo-dpo.html",
        note: "奖励模型、策略梯度，以及为什么必须加 KL 惩罚。"
      },
      {
        title: "推理模型与 GRPO",
        href: "llm/reasoning-grpo.html",
        note: "可验证奖励、组内相对优势，以及深度思考仍是续写。"
      }
    ]
  },
  {
    id: "infra",
    title: "AI Infra",
    href: "infra/",
    count: "33 课",
    blurb: "推理引擎、多卡并行、训练通信、集群调度，以及在线部署。",
    items: [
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
    count: "2 篇 · 1 专题",
    blurb: "运行时、工具调用，以及代码助手。",
    items: [
      {
        title: "图解 Pi Agent",
        href: "https://pi-analysis-apv.pages.dev",
        note: "Pi CLI / Pi Durable / Pi Roam 架构与源码。"
      },
      {
        title: "Agent 安全与沙箱",
        href: "agent/security-sandbox.html",
        note: "把模型当不可信组件，约束放在系统层。"
      },
      {
        title: "近五年 Agent 论文与方向全景",
        href: "agent/five-year-papers.html",
        note: "十二个方向、代表论文与未解难题。"
      }
    ]
  }
];
