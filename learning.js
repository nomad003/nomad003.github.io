/* 学习栏目数据。页面从这里渲染，改这个文件即可。
 *
 * 栏目字段：
 *   id     锚点，也用于筛选（math / llm / infer / agent）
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
    blurb: "线性代数、概率，以及读模型时用到的推导。",
    items: []
  },
  {
    id: "llm",
    title: "大模型原理",
    en: "Models",
    blurb: "结构、训练，以及模型为什么能工作。",
    items: []
  },
  {
    id: "infer",
    title: "大模型推理",
    en: "Inference",
    blurb: "解码、缓存、批处理，以及延迟和吞吐。",
    items: []
  },
  {
    id: "agent",
    title: "Agent",
    en: "Agents",
    blurb: "运行时、工具调用，以及代码助手。",
    items: [
      {
        title: "图解 Pi Agent",
        href: "https://pi-analysis-apv.pages.dev",
        note: "开源项目 pi 的架构图解。中英双语，静态页面。",
        kind: "图解"
      }
    ]
  }
];
