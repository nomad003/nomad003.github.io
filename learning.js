/* 学习栏目数据。页面从这里渲染，改这个文件即可。
 *
 * 栏目字段：
 *   id     锚点，也用于筛选（math / llm / infra / agent）
 *   title  中文栏目标题
 *   en     英文短名，显示在标题右侧
 *   blurb  一句说明，空栏目时也会显示
 *   items  条目数组。空数组显示「持续整理中」
 *
 * 条目字段：
 *   title  标题（必填）
 *   href   链接（可选。站内路径或 https 地址）
 *   note   一句说明（可选）
 *   kind   短标签，如「图解」「笔记」「外链」（可选）
 *
 * 不要为还没写好的内容编造标题、日期或链接。
 * 新增条目：在对应栏目的 items 里追加一个对象，保存后刷新页面。
 */
window.LEARNING = [
  {
    id: "math",
    title: "数学",
    en: "Math",
    blurb: "AI 的四大数学基石：骨架、训练引擎、世界观与尺子。",
    items: [
      {
        title: "AI 的四大数学基石",
        href: "math/",
        note: "大纲总览。线性代数与信息论仍在规划，微积分与概率已有正文。",
        kind: "大纲"
      },
      {
        title: "微积分与最优化",
        href: "math/#calculus",
        note: "训练引擎。梯度、收敛、随机优化与约束优化，四篇。",
        kind: "系列"
      },
      {
        title: "概率统计与贝叶斯",
        href: "math/#bayes",
        note: "世界观。似然、密度、MLE / MAP 与贝叶斯计算，四篇。",
        kind: "系列"
      }
    ]
  },
  {
    id: "llm",
    title: "大模型原理",
    en: "Models",
    blurb: "结构、训练，以及模型为什么能工作。",
    items: [
      {
        title: "大模型原理总览",
        href: "llm/",
        note: "大纲总览。输入、架构与预训练仍在规划，后训练已有正文。",
        kind: "大纲"
      },
      {
        title: "后训练与思考能力",
        href: "llm/#post-training",
        note: "从会续写到会推理。SFT、RLHF / PPO / DPO 与 GRPO，三篇。",
        kind: "系列"
      }
    ]
  },
  {
    id: "infra",
    title: "AI Infra",
    en: "Infra",
    blurb: "推理引擎、多卡并行、训练通信、集群调度，以及在线部署。",
    items: [
      {
        title: "AI Infra 总览",
        href: "infra/",
        note: "大纲总览。33 课已整理，从单卡显存一直到可观测性。",
        kind: "大纲"
      },
      {
        title: "单卡瓶颈与推理引擎核心",
        href: "infra/#engine",
        note: "显存、带宽、KV cache、批处理与 PD 分离，十一篇。",
        kind: "系列"
      },
      {
        title: "推理多卡并行",
        href: "infra/#parallel",
        note: "张量并行、流水线、空泡，以及同一组卡怎么选，四篇。",
        kind: "系列"
      },
      {
        title: "分布式训练与集合通信",
        href: "infra/#train",
        note: "训练显存、ZeRO、三维并行、流水线空泡与集合通信，十一篇。",
        kind: "系列"
      },
      {
        title: "集群调度与容错",
        href: "infra/#sched",
        note: "放置、回填、抢占与检查点，三篇。",
        kind: "系列"
      },
      {
        title: "在线部署与可观测性",
        href: "infra/#serve",
        note: "SLO、准入控制、前缀路由与瓶颈归因，四篇。",
        kind: "系列"
      }
    ]
  },
  {
    id: "agent",
    title: "Agent",
    en: "Agents",
    blurb: "运行时、工具调用，以及代码助手。",
    items: [
      {
        title: "Agent 总览",
        href: "agent/",
        note: "大纲总览。循环、工具与记忆仍在规划，安全沙箱与论文全景已有正文。",
        kind: "大纲"
      },
      {
        title: "图解 Pi Agent",
        href: "https://pi-analysis-apv.pages.dev",
        note: "Pi CLI / Pi Durable / Pi Roam 三大框架架构与 v1.10.0 源码。",
        kind: "专题"
      },
      {
        title: "Agent 安全与沙箱：把安全放回系统层",
        href: "agent/security-sandbox.html",
        note: "把模型当不可信组件。指令与数据分离、最小权限与信息流控制。",
        kind: "文章"
      },
      {
        title: "近五年 Agent 论文与方向全景",
        href: "agent/five-year-papers.html",
        note: "十二个方向、代表论文，以及到 2026 年底仍未解决的难题。",
        kind: "文章"
      }
    ]
  }
];
