/* 顶栏下拉：只给已经有公开子页的栏目加目录。
 * 静态 HTML 里仍是普通链接；本文件负责增强交互。
 * 新增已发布页面时，改下面的 NAV_SECTIONS 即可。
 */
(function () {
  var NAV_SECTIONS = [
    { id: "home", label: "首页" },
    {
      id: "visual",
      label: "图解",
      hub: "visual/",
      items: [
        { title: "全部图解", href: "visual/" },
        { title: "LLM 架构与矩阵数据流", href: "llm/arch-flow.html" },
        { title: "图解 Agent Sandbox", href: "visual/agent-sandbox.html" },
        { title: "图解 Pi Agent ↗", href: "https://pi-analysis-apv.pages.dev", external: true }
      ]
    },
    {
      id: "math",
      label: "Math",
      hub: "math/",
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
      groups: [
        {
          title: "图解",
          items: [
            { title: "架构与矩阵数据流", href: "llm/arch-flow.html" }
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
      groups: [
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
      items: [
        { title: "安全与沙箱", href: "agent/security-sandbox.html" },
        { title: "从虚拟化到 Agent Sandbox", href: "agent/virtualization-to-sandbox.html" },
        { title: "近五年论文全景", href: "agent/five-year-papers.html" },
        { title: "多 Agent 编排", href: "agent/multi-agent-orchestration.html" }
      ],
      more: { title: "全部 Agent", href: "agent/" }
    },
    {
      id: "se",
      label: "SE",
      hub: "se/",
      items: [
        { title: "最具影响力论文全景", href: "se/influential-papers.html" }
      ],
      more: { title: "全部软件工程", href: "se/" }
    },
    {
      id: "systems",
      label: "Systems",
      hub: "systems/",
      items: [
        { title: "最具影响力论文全景", href: "systems/influential-papers.html" }
      ],
      more: { title: "全部 Systems", href: "systems/" }
    },
    { id: "about", label: "关于我" }
  ];

  var nav = document.querySelector(".top-nav");
  if (!nav) return;

  var hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  var openItem = null;
  var pinnedItem = null;
  var closeTimer = 0;
  var suppressFocusOpen = false;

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
    var prefix = "";
    for (var i = 0; i < parts.length; i++) prefix += "../";
    return prefix;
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

  function sectionByLabel(label) {
    for (var i = 0; i < NAV_SECTIONS.length; i++) {
      if (NAV_SECTIONS[i].label === label) return NAV_SECTIONS[i];
    }
    return null;
  }

  function sectionByLink(link) {
    var section = sectionByLabel((link.textContent || "").trim());
    if (section) return section;
    var href = (link.getAttribute("href") || "").split("#")[0].split("?")[0];
    href = href.replace(/^(\.\.\/)+/, "").replace(/^\.\//, "");
    if (!href || href === "./") return null;
    for (var i = 0; i < NAV_SECTIONS.length; i++) {
      var hub = NAV_SECTIONS[i].hub;
      if (hub && (href === hub || href === hub.replace(/\/$/, "") || href.indexOf(hub) === 0)) {
        return NAV_SECTIONS[i];
      }
    }
    return null;
  }

  function hasMenu(section) {
    if (!section) return false;
    if (section.items && section.items.length) return true;
    if (section.groups && section.groups.length) return true;
    return false;
  }

  function resolveHref(href, prefix) {
    if (!href) return prefix || "./";
    if (/^https?:/i.test(href) || href.charAt(0) === "#") return href;
    return prefix + href;
  }

  function linkHtml(item, prefix) {
    var href = resolveHref(item.href, prefix);
    var current = isCurrent(href);
    var extra = item.external || /^https?:/i.test(item.href) ? ' rel="noreferrer"' : "";
    var cls = current ? ' class="is-current"' : "";
    var aria = current ? ' aria-current="page"' : "";
    return '<a href="' + esc(href) + '"' + extra + cls + aria + ">" + esc(item.title) + "</a>";
  }

  function menuHtml(section, prefix) {
    var html = '<div class="nav-drop" hidden><div class="nav-drop-card" role="menu" aria-label="' + esc(section.label) + '目录">';
    if (section.items) {
      html += '<div class="nav-drop-list">';
      for (var i = 0; i < section.items.length; i++) html += linkHtml(section.items[i], prefix);
      html += "</div>";
    }
    if (section.groups) {
      for (var g = 0; g < section.groups.length; g++) {
        var group = section.groups[g];
        html += '<div class="nav-drop-group">';
        html += '<p class="nav-drop-k">' + esc(group.title) + "</p>";
        html += '<div class="nav-drop-list">';
        for (var j = 0; j < group.items.length; j++) html += linkHtml(group.items[j], prefix);
        html += "</div></div>";
      }
    }
    if (section.more) {
      html += '<div class="nav-drop-more">' + linkHtml(section.more, prefix) + "</div>";
    }
    html += "</div></div>";
    return html;
  }

  function closeAll(except) {
    var items = nav.querySelectorAll(".nav-item.is-open");
    for (var i = 0; i < items.length; i++) {
      if (except && items[i] === except) continue;
      setOpen(items[i], false);
    }
    if (!except) {
      openItem = null;
      pinnedItem = null;
    }
  }

  function setOpen(item, open) {
    if (!item) return;
    var drop = item.querySelector(".nav-drop");
    var caret = item.querySelector(".nav-caret");
    item.classList.toggle("is-open", open);
    if (drop) drop.hidden = !open;
    if (caret) caret.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      openItem = item;
      placeDrop(item);
      revealCurrent(item);
    } else if (openItem === item) {
      openItem = null;
      if (pinnedItem === item) pinnedItem = null;
    }
  }

  function revealCurrent(item) {
    var current = item.querySelector(".nav-drop a.is-current");
    if (current && current.scrollIntoView) {
      current.scrollIntoView({ block: "nearest" });
    }
  }

  function placeDrop(item) {
    var drop = item.querySelector(".nav-drop");
    var card = item.querySelector(".nav-drop-card");
    if (!drop || !card) return;
    drop.style.left = "";
    drop.style.right = "";
    card.style.maxWidth = "";
    if (window.matchMedia("(max-width: 1100px)").matches) return;
    var rect = card.getBoundingClientRect();
    var pad = 12;
    if (rect.right > window.innerWidth - pad) {
      drop.style.left = "auto";
      drop.style.right = "0";
    }
    if (rect.left < pad) {
      drop.style.left = "0";
      drop.style.right = "auto";
    }
  }

  function enhance() {
    var prefix = rootPrefix();
    var links = Array.prototype.slice.call(nav.querySelectorAll(":scope > a"));
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var section = sectionByLink(link);
      if (!hasMenu(section)) continue;

      var item = document.createElement("div");
      item.className = "nav-item has-drop";
      if (link.classList.contains("on")) item.classList.add("is-active");

      link.classList.add("nav-link");
      var caret = document.createElement("button");
      caret.type = "button";
      caret.className = "nav-caret";
      caret.setAttribute("aria-expanded", "false");
      caret.setAttribute("aria-haspopup", "true");
      caret.setAttribute("aria-label", "打开 " + section.label + " 目录");
      caret.innerHTML = '<svg aria-hidden="true" viewBox="0 0 12 12" width="10" height="10" focusable="false"><path d="M2.4 4.35 6 7.9l3.6-3.55" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      nav.insertBefore(item, link);
      item.appendChild(link);
      item.appendChild(caret);
      item.insertAdjacentHTML("beforeend", menuHtml(section, prefix));
    }
    nav.classList.add("is-enhanced");
  }

  function itemFromEvent(event) {
    var node = event.target;
    if (!node || !node.closest) return null;
    return node.closest(".nav-item.has-drop");
  }

  enhance();

  nav.addEventListener("mouseover", function (event) {
    if (!hoverMq.matches) return;
    var item = itemFromEvent(event);
    if (!item) return;
    window.clearTimeout(closeTimer);
    closeAll(item);
    setOpen(item, true);
  });

  nav.addEventListener("mouseleave", function () {
    if (!hoverMq.matches) return;
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      if (pinnedItem) return;
      closeAll();
    }, 140);
  });

  nav.addEventListener("click", function (event) {
    var caret = event.target.closest ? event.target.closest(".nav-caret") : null;
    if (!caret) return;
    event.preventDefault();
    event.stopPropagation();
    var item = caret.closest(".nav-item");
    if (pinnedItem === item) {
      closeAll();
      return;
    }
    closeAll();
    pinnedItem = item;
    setOpen(item, true);
  });

  nav.addEventListener("focusin", function (event) {
    if (suppressFocusOpen) return;
    var item = itemFromEvent(event);
    if (!item) return;
    closeAll(item);
    setOpen(item, true);
  });

  document.addEventListener("click", function (event) {
    if (!openItem) return;
    if (openItem.contains(event.target)) return;
    closeAll();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !openItem) return;
    var caret = openItem.querySelector(".nav-caret");
    closeAll();
    if (caret) {
      suppressFocusOpen = true;
      caret.focus();
      suppressFocusOpen = false;
    }
  });

  window.addEventListener("resize", function () {
    if (openItem) placeDrop(openItem);
  });
})();
