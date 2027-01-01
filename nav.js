/* 顶栏路径切换与 ⌘K 快速跳转。
 * 静态 HTML 里仍是普通链接；本文件负责增强交互。
 * 新增已发布页面时，改下面的 NAV_SECTIONS 即可。
 */
(function () {
  var NAV_SECTIONS = [
    { id: "home", label: "首页", hub: "./", hint: "公开主页" },
    {
      id: "visual",
      label: "图解",
      hub: "visual/",
      hint: "6 篇",
      items: [
        { title: "全部图解", href: "visual/" },
        { title: "图解 LLM 全景", href: "visual/llm-overview.html", keywords: "LLM Transformer Prefill Decode GRPO 分词" },
        { title: "LLM 架构与矩阵数据流", href: "llm/arch-flow.html", keywords: "GPT LLaMA Qwen 架构" },
        { title: "图解 Agent Sandbox", href: "visual/agent-sandbox.html", keywords: "sandbox 沙箱" },
        { title: "图解 Rattle", href: "visual/rattle.html", keywords: "Rattle AnTT 形式化 证明 x86 契约" },
        { title: "图解 Pi Agent ↗", href: "https://pi-analysis-apv.pages.dev", external: true },
        { title: "图解 GPU", href: "infra/gpu-matmul.html", keywords: "H100 Tensor Core 矩阵乘 SM Warp" }
      ]
    },
    {
      id: "math",
      label: "Math",
      hub: "math/",
      hint: "8 篇",
      groups: [
        {
          title: "微积分与最优化",
          items: [
            { title: "1. 偏导数、梯度与多元链式法则", href: "math/partial-derivatives.html" },
            { title: "2. 梯度下降与收敛证明", href: "math/gradient-descent.html" },
            { title: "3. 随机优化与二阶曲率", href: "math/stochastic-optimization.html" },
            { title: "4. 带约束的优化：拉格朗日乘子与 KKT", href: "math/constrained-optimization.html" }
          ]
        },
        {
          title: "概率统计与贝叶斯",
          items: [
            { title: "1. 条件概率、似然与贝叶斯直觉", href: "math/bayes-intuition.html" },
            { title: "2. 连续概率、高斯分布与密度估计", href: "math/continuous-probability.html" },
            { title: "3. 参数估计：MLE 与 MAP", href: "math/mle-map.html" },
            { title: "4. 绕过难算的分母：共轭先验、MCMC 与变分推断", href: "math/bayesian-computation.html" }
          ]
        }
      ],
      more: { title: "全部数学", href: "math/" }
    },
    {
      id: "llm",
      label: "LLM",
      hub: "llm/",
      hint: "3 篇 · 1 图解",
      groups: [
        {
          title: "图解",
          items: [
            { title: "架构与矩阵数据流", href: "llm/arch-flow.html", keywords: "GPT LLaMA Qwen" }
          ]
        },
        {
          title: "后训练",
          items: [
            { title: "1. 监督微调（SFT）", href: "llm/sft.html" },
            { title: "2. 偏好对齐：RLHF、PPO 与 DPO", href: "llm/rlhf-ppo-dpo.html" },
            { title: "3. 推理模型与 GRPO", href: "llm/reasoning-grpo.html" }
          ]
        }
      ],
      more: { title: "全部 LLM", href: "llm/" }
    },
    {
      id: "infra",
      label: "AI Infra",
      hub: "infra/",
      hint: "33 课 · 1 图解",
      groups: [
        {
          title: "图解",
          items: [
            { title: "从 4096 × 4096 矩阵乘法拆开 GPU", href: "infra/gpu-matmul.html", keywords: "H100 Tensor Core 矩阵乘 SM Warp" }
          ]
        },
        {
          title: "一、单卡与引擎",
          items: [
            { title: "01 推理时，显存去哪儿了？", href: "infra/lesson-01.html" },
            { title: "02 算力瓶颈，还是带宽瓶颈？", href: "infra/lesson-02.html" },
            { title: "03 Prefill 与 Decode，以及 KV cache 的角色", href: "infra/lesson-03.html" },
            { title: "04 静态 Batch 与连续 Batch", href: "infra/lesson-04.html" },
            { title: "05 权重量化与 KV 量化", href: "infra/lesson-05.html" },
            { title: "06 GQA 与 MQA——从结构上缩小 KV cache", href: "infra/lesson-06.html" },
            { title: "07 PagedAttention——把 KV cache 做成「分页内存」", href: "infra/lesson-07.html" },
            { title: "08 前缀缓存——让相同的 KV 块只存一份", href: "infra/lesson-08.html" },
            { title: "09 Chunked Prefill——把预填充切块，插进连续 batch", href: "infra/lesson-09.html" },
            { title: "10 Prefill-Decode 分离——把两种瓶颈拆到不同实例上", href: "infra/lesson-10.html" },
            { title: "11 让 KV 传输和计算重叠", href: "infra/lesson-11.html" }
          ]
        },
        {
          title: "二、多卡并行",
          items: [
            { title: "12 推理中的张量并行——把同一层拆到多张 GPU", href: "infra/lesson-12.html" },
            { title: "13 推理中的流水线并行——能放下，却不必更快", href: "infra/lesson-13.html" },
            { title: "14 流水线空泡——填满管道，decode 吞吐却未必翻倍", href: "infra/lesson-14.html" },
            { title: "15 同一组 4 张卡——复制、张量并行、流水线怎么选", href: "infra/lesson-15.html" }
          ]
        },
        {
          title: "三、训练与通信",
          items: [
            { title: "16 训练时，显存账单为什么和推理不一样", href: "infra/lesson-16.html" },
            { title: "17 激活值重计算，还是减小微批次再累积梯度？", href: "infra/lesson-17.html" },
            { title: "18 ZeRO——把模型状态分片到多张卡上", href: "infra/lesson-18.html" },
            { title: "19 ZeRO-3 的按层日程——峰值为什么不是 16Ψ/N", href: "infra/lesson-19.html" },
            { title: "20 训练里把 TP / PP 和 ZeRO 叠在一起", href: "infra/lesson-20.html" },
            { title: "21 两个节点里的 8 张卡——TP、PP、DP 绑在哪条互联上", href: "infra/lesson-21.html" },
            { title: "22 训练流水线的空泡，以及 1F1B", href: "infra/lesson-22.html" },
            { title: "23 交错式 1F1B——用更多通信换更小的空泡", href: "infra/lesson-23.html" },
            { title: "24 集合通信原语——各自在搬什么", href: "infra/lesson-24.html" },
            { title: "25 跨节点的集合通信怎么分层", href: "infra/lesson-25.html" },
            { title: "26 MoE 专家并行的 all-to-all", href: "infra/lesson-26.html" }
          ]
        },
        {
          title: "四、调度容错",
          items: [
            { title: "27 集群调度的放置——空闲卡的数量够，不等于形状对", href: "infra/lesson-27.html" },
            { title: "28 排队与回填——短作业可以先用碎片", href: "infra/lesson-28.html" },
            { title: "29 抢占与检查点——把卡让出来容易，难的是少丢进度", href: "infra/lesson-29.html" }
          ]
        },
        {
          title: "五、部署可观测",
          items: [
            { title: "30 推理服务的 SLO——TTFT、TPOT/ITL、尾延迟与系统饱和点", href: "infra/lesson-30.html" },
            { title: "31 准入控制与过载卸载——为什么「拒绝一部分」反而能保住 Goodput", href: "infra/lesson-31.html" },
            { title: "32 多副本负载均衡与 KV/Prefix-Aware 路由", href: "infra/lesson-32.html" },
            { title: "33 推理可观测性与瓶颈归因", href: "infra/lesson-33.html" }
          ]
        }
      ],
      more: { title: "全部 33 课", href: "infra/" }
    },
    {
      id: "agent",
      label: "Agent",
      hub: "agent/",
      hint: "4 篇 · 1 专题",
      items: [
        { title: "安全与沙箱", href: "agent/security-sandbox.html" },
        { title: "从虚拟化到 Agent Sandbox", href: "agent/virtualization-to-sandbox.html" },
        { title: "近五年论文全景", href: "agent/five-year-papers.html" },
        { title: "多 Agent 编排", href: "agent/multi-agent-orchestration.html", keywords: "Swarm 编排 架构" },
        { title: "图解 Pi Agent ↗", href: "https://pi-analysis-apv.pages.dev", external: true }
      ],
      more: { title: "全部 Agent", href: "agent/" }
    },
    {
      id: "se",
      label: "SE",
      hub: "se/",
      hint: "2 篇",
      items: [
        { title: "最具影响力论文全景", href: "se/influential-papers.html", keywords: "软件工程 ICSE FSE ASE" },
        { title: "软件测试全景论文", href: "se/testing-papers.html", keywords: "软件测试 模糊测试 符号执行 变异测试 回归测试" }
      ],
      more: { title: "全部软件工程", href: "se/" }
    },
    {
      id: "systems",
      label: "Systems",
      hub: "systems/",
      hint: "1 篇",
      items: [
        { title: "最具影响力论文全景", href: "systems/influential-papers.html", keywords: "操作系统 分布式" }
      ],
      more: { title: "全部 Systems", href: "systems/" }
    },
    { id: "about", label: "关于我", hub: "about/", hint: "介绍" }
  ];

  var header = document.querySelector("header.top");
  if (!header) return;

  var prefix = rootPrefix();
  var switcherBtn = header.querySelector(".path-current");
  var switcherWrap = header.querySelector(".path-switch");
  var cmdkButtons = header.querySelectorAll(".cmdk-btn");
  var switcherOpen = false;
  var paletteOpen = false;
  var paletteIndex = 0;
  var paletteItems = [];
  var lastFocus = null;
  var switcherMenu = null;
  var paletteRoot = null;
  var paletteInput = null;
  var paletteList = null;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function rootPrefix() {
    var path = location.pathname || "/";
    if (/\/index\.html$/i.test(path)) path = path.replace(/\/index\.html$/i, "/");
    var parts = path.split("/").filter(Boolean);
    if (parts.length && /\.[a-z0-9]+$/i.test(parts[parts.length - 1])) parts.pop();
    var next = "";
    for (var i = 0; i < parts.length; i++) next += "../";
    return next;
  }

  function absPath(href) {
    try {
      var url = new URL(href, location.href);
      var path = url.pathname.replace(/\/index\.html$/i, "/");
      if (path.length > 1 && path.charAt(path.length - 1) === "/") path = path.slice(0, -1);
      return url.origin + path;
    } catch (e) {
      return href;
    }
  }

  function isCurrent(href) {
    if (!href || /^https?:/i.test(href)) return false;
    return absPath(href) === absPath(location.href);
  }

  function resolveHref(href) {
    if (!href || href === "./") return prefix || "./";
    if (/^https?:/i.test(href) || href.charAt(0) === "#") return href;
    return prefix + href;
  }

  function currentSectionId() {
    if (switcherBtn) {
      var marked = switcherBtn.getAttribute("data-section");
      if (marked) return marked;
    }
    var path = location.pathname || "/";
    if (/\/index\.html$/i.test(path) || path === "/" || path === "") return "home";
    var parts = path.split("/").filter(Boolean);
    if (parts.length && /\.[a-z0-9]+$/i.test(parts[parts.length - 1])) parts.pop();
    var folder = parts[0] || "home";
    if (folder === "llm" && /arch-flow\.html$/i.test(path)) return "visual";
    for (var i = 0; i < NAV_SECTIONS.length; i++) {
      if (NAV_SECTIONS[i].id === folder) return folder;
    }
    return "home";
  }

  function sectionItems(section) {
    var list = [];
    if (!section) return list;
    if (section.hub && section.id !== "home") {
      list.push({ title: section.label, href: section.hub, section: section, group: "" });
    }
    if (section.items) {
      for (var i = 0; i < section.items.length; i++) {
        list.push({
          title: section.items[i].title,
          href: section.items[i].href,
          external: section.items[i].external,
          keywords: section.items[i].keywords || "",
          section: section,
          group: ""
        });
      }
    }
    if (section.groups) {
      for (var g = 0; g < section.groups.length; g++) {
        var group = section.groups[g];
        for (var j = 0; j < group.items.length; j++) {
          list.push({
            title: group.items[j].title,
            href: group.items[j].href,
            external: group.items[j].external,
            keywords: group.items[j].keywords || "",
            section: section,
            group: group.title
          });
        }
      }
    }
    if (section.more) {
      list.push({ title: section.more.title, href: section.more.href, section: section, group: "" });
    }
    return list;
  }

  function allArticles() {
    var list = [];
    for (var i = 0; i < NAV_SECTIONS.length; i++) {
      var items = sectionItems(NAV_SECTIONS[i]);
      for (var j = 0; j < items.length; j++) list.push(items[j]);
    }
    return list;
  }

  function haystack(parts) {
    return parts.join(" ").toLowerCase();
  }

  function matches(query, text) {
    if (!query) return true;
    return haystack([text]).indexOf(query) !== -1;
  }

  function isTypingTarget(node) {
    if (!node) return false;
    var tag = (node.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return true;
    return !!node.isContentEditable;
  }

  function checkSvg() {
    return '<svg class="path-check" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3.4 8.2 6.5 11.2 12.6 4.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function buildSwitcher() {
    if (!switcherBtn || !switcherWrap) return;
    switcherBtn.setAttribute("aria-haspopup", "true");
    switcherBtn.setAttribute("aria-expanded", "false");
    switcherBtn.setAttribute("aria-controls", "section-switcher");
    switcherMenu = document.createElement("div");
    switcherMenu.className = "path-menu";
    switcherMenu.id = "section-switcher";
    switcherMenu.hidden = true;
    switcherMenu.setAttribute("role", "menu");
    switcherMenu.setAttribute("aria-label", "切换栏目");
    var current = currentSectionId();
    var html = "";
    for (var i = 0; i < NAV_SECTIONS.length; i++) {
      var section = NAV_SECTIONS[i];
      var href = resolveHref(section.hub);
      var on = section.id === current;
      html += '<a class="path-menu-item' + (on ? " is-current" : "") + '" role="menuitem" href="' + esc(href) + '"' + (on ? ' aria-current="page"' : "") + ">";
      html += '<span class="path-menu-label">' + esc(section.label) + "</span>";
      if (section.hint) html += '<span class="path-menu-hint">' + esc(section.hint) + "</span>";
      html += on ? checkSvg() : '<span class="path-check-slot" aria-hidden="true"></span>';
      html += "</a>";
    }
    switcherMenu.innerHTML = html;
    switcherWrap.appendChild(switcherMenu);
  }

  function setSwitcher(open) {
    if (!switcherBtn || !switcherMenu) return;
    switcherOpen = open;
    switcherMenu.hidden = !open;
    switcherBtn.setAttribute("aria-expanded", open ? "true" : "false");
    switcherWrap.classList.toggle("is-open", open);
    if (open) {
      closePalette(false);
      var current = switcherMenu.querySelector(".is-current") || switcherMenu.querySelector("a");
      if (current) current.focus();
    }
  }

  function buildPalette() {
    paletteRoot = document.createElement("div");
    paletteRoot.className = "cmdk";
    paletteRoot.id = "cmdk";
    paletteRoot.hidden = true;
    paletteRoot.innerHTML =
      '<div class="cmdk-backdrop" data-cmdk-close="true"></div>' +
      '<div class="cmdk-dialog" role="dialog" aria-modal="true" aria-labelledby="cmdk-title">' +
      '<h2 class="visually-hidden" id="cmdk-title">快速跳转</h2>' +
      '<div class="cmdk-search">' +
      '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="4.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.3 10.3 13.4 13.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' +
      '<input class="cmdk-input" id="cmdk-input" type="search" placeholder="搜索栏目或文章" autocomplete="off" spellcheck="false" aria-autocomplete="list" aria-controls="cmdk-list">' +
      '<kbd class="cmdk-esc">Esc</kbd>' +
      "</div>" +
      '<div class="cmdk-list" id="cmdk-list" role="listbox" aria-label="搜索结果"></div>' +
      '<p class="cmdk-empty" hidden>没有匹配的页面</p>' +
      "</div>";
    document.body.appendChild(paletteRoot);
    paletteInput = paletteRoot.querySelector(".cmdk-input");
    paletteList = paletteRoot.querySelector(".cmdk-list");
  }

  function collectResults(raw) {
    var query = String(raw || "").trim().toLowerCase();
    var groups = [];
    var sections = [];
    for (var i = 0; i < NAV_SECTIONS.length; i++) {
      var section = NAV_SECTIONS[i];
      var sectionText = [section.label, section.hint || "", section.id].join(" ");
      if (!query || matches(query, sectionText)) {
        sections.push({
          title: section.label,
          href: section.hub,
          section: section,
          group: "专栏与图解",
          kind: "section"
        });
      }
    }
    if (sections.length) groups.push({ title: "专栏与图解", items: sections });
    if (!query) return groups;

    var articles = allArticles();
    var bySection = {};
    var order = [];
    for (var j = 0; j < articles.length; j++) {
      var item = articles[j];
      var text = [item.title, item.group, item.keywords, item.section.label, item.section.hint || ""].join(" ");
      if (!matches(query, text)) continue;
      var key = item.section.id;
      if (!bySection[key]) {
        bySection[key] = { title: item.section.label, items: [] };
        order.push(key);
      }
      bySection[key].items.push({
        title: item.title,
        href: item.href,
        external: item.external,
        section: item.section,
        group: item.group,
        kind: "article"
      });
    }
    for (var k = 0; k < order.length; k++) groups.push(bySection[order[k]]);
    return groups;
  }

  function renderPalette(query) {
    var groups = collectResults(query);
    paletteItems = [];
    var html = "";
    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];
      html += '<div class="cmdk-group"><p class="cmdk-k">' + esc(group.title) + "</p>";
      for (var i = 0; i < group.items.length; i++) {
        var item = group.items[i];
        var href = resolveHref(item.href);
        var idx = paletteItems.length;
        paletteItems.push({ href: href, external: item.external || /^https?:/i.test(item.href) });
        html += '<a class="cmdk-item" role="option" id="cmdk-opt-' + idx + '" data-index="' + idx + '" href="' + esc(href) + '"' + (item.external || /^https?:/i.test(item.href) ? ' rel="noreferrer"' : "") + ">";
        html += '<span class="cmdk-item-title">' + esc(item.title) + "</span>";
        html += '<span class="cmdk-badge">' + esc(item.section.label) + "</span>";
        html += "</a>";
      }
      html += "</div>";
    }
    paletteList.innerHTML = html;
    var empty = paletteRoot.querySelector(".cmdk-empty");
    empty.hidden = paletteItems.length > 0;
    paletteIndex = 0;
    highlightPalette();
  }

  function highlightPalette() {
    var nodes = paletteList.querySelectorAll(".cmdk-item");
    for (var i = 0; i < nodes.length; i++) {
      var on = i === paletteIndex;
      nodes[i].classList.toggle("is-active", on);
      nodes[i].setAttribute("aria-selected", on ? "true" : "false");
    }
    if (paletteInput) {
      paletteInput.setAttribute("aria-activedescendant", nodes[paletteIndex] ? nodes[paletteIndex].id : "");
    }
    var active = nodes[paletteIndex];
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  function setCmdkExpanded(open) {
    for (var i = 0; i < cmdkButtons.length; i++) {
      cmdkButtons[i].setAttribute("aria-expanded", open ? "true" : "false");
    }
  }

  function openPalette() {
    if (!paletteRoot) return;
    lastFocus = document.activeElement;
    closeSwitcher(false);
    paletteOpen = true;
    paletteRoot.hidden = false;
    document.body.classList.add("cmdk-open");
    setCmdkExpanded(true);
    paletteInput.value = "";
    renderPalette("");
    paletteInput.focus();
  }

  function closePalette(restore) {
    if (!paletteRoot || !paletteOpen) return;
    paletteOpen = false;
    paletteRoot.hidden = true;
    document.body.classList.remove("cmdk-open");
    setCmdkExpanded(false);
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function closeSwitcher(restore) {
    if (!switcherOpen) return;
    setSwitcher(false);
    if (restore !== false && switcherBtn) switcherBtn.focus();
  }

  function goPalette(index) {
    var item = paletteItems[index];
    if (!item) return;
    location.href = item.href;
  }

  function movePalette(delta) {
    if (!paletteItems.length) return;
    paletteIndex = (paletteIndex + delta + paletteItems.length) % paletteItems.length;
    highlightPalette();
  }

  buildSwitcher();
  buildPalette();

  if (switcherBtn) {
    switcherBtn.addEventListener("click", function (event) {
      event.preventDefault();
      setSwitcher(!switcherOpen);
    });
    switcherBtn.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setSwitcher(true);
      }
    });
  }

  if (switcherMenu) {
    switcherMenu.addEventListener("keydown", function (event) {
      var links = Array.prototype.slice.call(switcherMenu.querySelectorAll("a"));
      var current = links.indexOf(document.activeElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        links[(current + 1 + links.length) % links.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        links[(current - 1 + links.length) % links.length].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        links[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        links[links.length - 1].focus();
      }
    });
  }

  for (var b = 0; b < cmdkButtons.length; b++) {
    cmdkButtons[b].addEventListener("click", function () {
      if (paletteOpen) closePalette();
      else openPalette();
    });
  }

  paletteRoot.addEventListener("click", function (event) {
    if (event.target && event.target.getAttribute("data-cmdk-close")) closePalette();
  });

  paletteInput.addEventListener("input", function () {
    renderPalette(paletteInput.value);
  });

  paletteList.addEventListener("mousemove", function (event) {
    var item = event.target.closest ? event.target.closest(".cmdk-item") : null;
    if (!item) return;
    paletteIndex = Number(item.getAttribute("data-index") || 0);
    highlightPalette();
  });

  document.addEventListener("click", function (event) {
    if (!switcherOpen) return;
    if (switcherWrap && switcherWrap.contains(event.target)) return;
    closeSwitcher(false);
  });

  document.addEventListener("keydown", function (event) {
    var key = event.key;
    var meta = event.metaKey || event.ctrlKey;
    if (meta && (key === "k" || key === "K")) {
      event.preventDefault();
      if (paletteOpen) closePalette();
      else openPalette();
      return;
    }
    if (!paletteOpen && key === "/" && !isTypingTarget(event.target) && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      openPalette();
      return;
    }
    if (key === "Escape") {
      if (paletteOpen) {
        event.preventDefault();
        closePalette();
        return;
      }
      if (switcherOpen) {
        event.preventDefault();
        closeSwitcher();
      }
      return;
    }
    if (!paletteOpen) return;
    if (key === "ArrowDown") {
      event.preventDefault();
      movePalette(1);
    } else if (key === "ArrowUp") {
      event.preventDefault();
      movePalette(-1);
    } else if (key === "Enter") {
      event.preventDefault();
      goPalette(paletteIndex);
    } else if (key === "Tab") {
      event.preventDefault();
      paletteInput.focus();
    }
  });
})();
