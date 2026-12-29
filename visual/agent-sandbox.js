(function () {
  var TOC = [
    {
      id: "place",
      title: "01 位置与拓扑",
      items: [
        { id: "fig-stack", title: "五层架构" },
        { id: "fig-topo", title: "双拓扑对比" }
      ]
    },
    {
      id: "isolate",
      title: "02 四种隔离边界",
      items: [
        { id: "fig-iso", title: "四列对比" },
        { id: "fig-syscall", title: "系统调用剖面" }
      ]
    },
    {
      id: "exec",
      title: "03 工具执行全链路",
      items: [
        { id: "fig-exec", title: "控制面与执行面" },
        { id: "fig-guest", title: "Guest Agent 对比" }
      ]
    },
    {
      id: "life",
      title: "04 生命周期与产品",
      items: [
        { id: "fig-life", title: "状态机与状态解耦" },
        { id: "fig-matrix", title: "2026 产品矩阵" }
      ]
    }
  ];

  var LAYERS = {
    access: {
      title: "应用接入",
      tag: "第 1 层",
      body: "把创建环境、执行命令、读写文件收成 SDK / Sandbox API。",
      note: "不创建虚拟机，也不解释客户机系统调用。"
    },
    infer: {
      title: "模型推理",
      tag: "第 2 层",
      body: "把上下文转成文本或工具调用意图。",
      note: "不持有工作区，真正改文件要等 Harness 把动作交给 Sandbox。"
    },
    harness: {
      title: "Agent Harness",
      tag: "第 3 层",
      body: "组织循环、上下文和工具调度，决定何时创建沙箱、何时执行。",
      note: "Harness 本身不是隔离边界。"
    },
    sandbox: {
      title: "Agent Sandbox",
      tag: "第 4 层",
      body: "控制面管调度与预热；Guest Agent 管进程、文件和终端。",
      note: "同一套执行接口下面，可以是容器、gVisor 或 MicroVM。"
    },
    runtime: {
      title: "隔离运行时与宿主机",
      tag: "第 5 层",
      body: "落实受限进程、容器，或带 Guest Kernel 的虚拟机。",
      note: "MicroVM 路径还会经过 KVM、VirtIO 和 Jailer。"
    }
  };

  var TOPO = {
    call: {
      title: "Agent Call Sandbox",
      tag: "Harness 在墙外",
      body: "Harness 把 Sandbox 当远程工具环境。工具调用跨过虚线墙。",
      note: "爆炸半径较小；每次工具调用多一跳远程执行。"
    },
    inn: {
      title: "Agent In Sandbox",
      tag: "Harness 在墙内",
      body: "Harness、本地工具和工作区共享同一隔离环境，经出口网关访问模型。",
      note: "本地工具延迟更低；沙箱失陷时 Agent 进程也在同一边界内。"
    }
  };

  var RUNTIMES = {
    native: {
      title: "OS 原生",
      tag: "共享宿主机内核",
      body: "信任墙落在进程权限、挂载视图和 seccomp。系统调用仍进同一内核。",
      note: "冷启动最低，跨租户不可信代码通常不够。"
    },
    runc: {
      title: "runc 容器",
      tag: "共享宿主机内核",
      body: "Namespace 划分视图，cgroups 限额，seccomp 过滤调用。内核仍是同一份。",
      note: "镜像复用方便；两个沙箱仍可能挂到同一份可写存储。"
    },
    gvisor: {
      title: "gVisor",
      tag: "Sentry 用户态内核",
      body: "应用系统调用先进入 Sentry。文件访问经 Gofer，再向宿主机申请。",
      note: "比普通容器更厚的墙，仍留在 OCI 运行时入口里。"
    },
    microvm: {
      title: "MicroVM / Firecracker",
      tag: "Guest Kernel + KVM",
      body: "第一道墙是硬件虚拟化；第二道墙是 Jailer 对 VMM 进程的约束。",
      note: "适合来源不确定的代码。独立内核解决不了共享可写存储。"
    }
  };

  var SYSCALL = {
    native: {
      title: "OS 原生剖面",
      tag: "共享宿主机内核",
      body: "应用 → Namespace / cgroups / seccomp → 宿主机内核。",
      note: "LSM / Landlock / Seatbelt 再检查具体资源。"
    },
    runc: {
      title: "runc 剖面",
      tag: "共享宿主机内核",
      body: "容器进程 → 共享宿主机内核。运行时只负责落实隔离配置。",
      note: "kubelet 经 CRI 到 containerd，再由 runc 落实 Namespace 与限制。"
    },
    gvisor: {
      title: "gVisor 剖面",
      tag: "Sentry + Gofer",
      body: "应用 → Sentry → Gofer / 受限宿主机接口 → 宿主机内核。",
      note: "即便 Platform 走 KVM，系统调用仍由 Sentry 处理。"
    },
    microvm: {
      title: "MicroVM 剖面",
      tag: "Guest Kernel + KVM + Jailer",
      body: "Guest App → Guest Kernel → VirtIO / ioeventfd → KVM → Firecracker，外包 Jailer。",
      note: "普通系统调用在客户机内完成；设备访问才可能 VM Exit。"
    }
  };

  var EXEC = {
    life: {
      title: "Lifecycle API",
      tag: "控制面",
      body: "create / pause / resume / destroy 走控制面和节点编排，不进 Guest Agent。",
      note: "Firecracker 场景下，编排服务走 VMM 管理接口。"
    },
    harness: {
      title: "Harness 发出工具调用",
      tag: "数据面",
      body: "模型决定跑脚本、读产物或开终端后，Harness 提交执行请求。",
      note: "对 Agent 来说，这一层屏蔽底下是容器还是 MicroVM。"
    },
    route: {
      title: "Execution API 路由",
      tag: "数据面",
      body: "按 sandbox 标识找到计算节点，再转到 Guest Agent。",
      note: "E2B 公开路径里，执行请求经 client-proxy 和节点代理到达 envd。"
    },
    guest: {
      title: "Guest Agent",
      tag: "沙箱内",
      body: "常驻执行服务，把远程请求翻译成进程、PTY 和文件系统操作。",
      note: "MicroVM 里通常随 Guest 启动；容器里可打进镜像或由运行时注入。"
    },
    proc: {
      title: "Process & SSE Stream",
      tag: "沙箱内",
      body: "fork / execve 后经 Pipe 读 stdout / stderr，再流式回到 Harness。",
      note: "请求超时和进程超时是两件事。"
    },
    job: {
      title: "Background Jobs",
      tag: "沙箱内",
      body: "后台执行在进程起来后返回句柄，后续再查状态、取日志或终止。",
      note: "取消时要用进程组或 cgroups 覆盖整组任务。"
    },
    pty: {
      title: "PTY / Stateful Shell",
      tag: "沙箱内",
      body: "交互程序分配 PTY；有状态 Shell 要保住 cwd 和环境变量。",
      note: "Ctrl+C 会变成发给前台进程组的 SIGINT。"
    },
    file: {
      title: "File I/O",
      tag: "沙箱内",
      body: "上传、下载、目录管理由 Guest Agent 完成，任务进程看到同一工作区。",
      note: "远程路径限制挡不住任务进程自己的系统调用。"
    }
  };

  var GUEST = {
    e2b: {
      title: "E2B envd",
      tag: "Guest 执行面",
      body: "Control Plane 管 MicroVM；envd 在 Guest 里管进程和文件。",
      note: "Process 走 Connect RPC；上传下载走 HTTP。默认端口 49983。"
    },
    opensandbox: {
      title: "OpenSandbox execd",
      tag: "Guest 执行面",
      body: "生命周期服务在外部创建环境；execd 按执行对象拆接口。",
      note: "/command、/session、/code、/pty。默认端口 44772。"
    },
    cube: {
      title: "CubeSandbox",
      tag: "双组件执行面",
      body: "cube-agent 以 PID 1 管 Guest 内容器；任务容器里的 envd 承接 Agent 请求。",
      note: "CubeShim 经 vsock / ttRPC 管理 Guest。"
    }
  };

  var LIFE = {
    template: {
      title: "Template",
      tag: "存储平面先就位",
      body: "内核、RootFS、依赖和 Guest Agent 提前做进模板。",
      note: "身份、凭证和工作区仍要按实例初始化。"
    },
    warm: {
      title: "Warm Pool",
      tag: "计算可预热",
      body: "Guest Kernel 和 Guest Agent 可以在用户申请前就起来。",
      note: "Health Check 看活着，Readiness Check 看能否接任务。"
    },
    run: {
      title: "Running",
      tag: "占用计算",
      body: "实例可执行。后台进程和中间文件会成为后续工具调用的输入。",
      note: "计算节点被会话占住，直到 Pause 或 Destroy。"
    },
    pause: {
      title: "Pause",
      tag: "计算与状态解耦",
      body: "会话保留，计算释放。内存 / 磁盘快照写入存储平面。",
      note: "E2B 材料里的快照恢复和 CoW，服务的就是这条路径。"
    },
    resume: {
      title: "Resume",
      tag: "从快照回到计算",
      body: "从快照或预热实例恢复后，还要重新接上工作区、网络和 Guest Agent。",
      note: "应按完整就绪时间测量，而不是只看 VMM 启动。"
    },
    destroy: {
      title: "Destroy",
      tag: "回收计算",
      body: "销毁实例，释放计算。工作区能否留下，取决于持久化策略。",
      note: "销毁动作本身不保存文件。"
    },
    snap: {
      title: "Snapshot / Object Storage",
      tag: "存储平面",
      body: "RootFS、内存快照和工作区文件可以离开当前计算节点继续存在。",
      note: "这是 Pause / Resume 能成立的前提。"
    }
  };

  var PRODUCTS = [
    { name: "E2B", tech: "Firecracker、KVM", feat: "快照恢复、CoW、envd", role: "通用 Agent 执行环境", tags: ["microvm"] },
    { name: "Daytona v2", tech: "Linux MicroVM", feat: "开发环境、Git、终端、快照", role: "Coding Agent、通用 Agent", tags: ["microvm"] },
    { name: "Modal", tech: "gVisor、KVM MicroVM", feat: "CPU/GPU 计算、并行执行", role: "AI 计算、Agent、RL", tags: ["microvm", "gvisor"] },
    { name: "OpenSandbox", tech: "Docker、K8s、可扩展后端", feat: "开放协议、execd、多运行时", role: "企业自建 Sandbox", tags: ["container"] },
    { name: "Vercel Sandbox", tech: "Firecracker", feat: "代码执行、应用构建", role: "Web 开发与 Agent", tags: ["microvm"] },
    { name: "Cloudflare Sandbox", tech: "VM 隔离容器、Dynamic Workers", feat: "边缘计算、网络集成", role: "边缘 Agent 执行", tags: ["microvm"] },
    { name: "Docker Sandboxes", tech: "MicroVM、Docker Engine", feat: "本地工作区、容器构建", role: "Coding Agent", tags: ["microvm"] },
    { name: "Kubernetes Agent Sandbox", tech: "可配置容器运行时", feat: "CRD、Controller、Warm Pool", role: "K8s 原生资源编排", tags: ["orch", "container"] },
    { name: "阿里云 Agent Sandbox", tech: "MicroVM、K8s", feat: "弹性伸缩、休眠唤醒", role: "企业级 Agent 基础设施", tags: ["microvm", "orch"] },
    { name: "CubeSandbox", tech: "MicroVM 内运行容器", feat: "cube-agent + envd，可复用 E2B 执行接口", role: "代码沙箱示例中的双组件执行面", tags: ["microvm"] }
  ];

  var stackId = "sandbox";
  var topoId = "call";
  var runtimeId = "native";
  var execId = "guest";
  var guestId = "e2b";
  var lifeId = "pause";
  var filterId = "all";

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inspect(el, data) {
    el.innerHTML =
      (data.tag ? '<span class="tag">' + esc(data.tag) + "</span>" : "") +
      "<h3>" + esc(data.title) + "</h3>" +
      "<p>" + esc(data.body) + "</p>" +
      "<p>" + esc(data.note) + "</p>";
  }

  function defs(id) {
    return (
      "<defs>" +
      '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M 0 0 L 10 5 L 0 10 z" fill="var(--arrow)"></path>' +
      "</marker>" +
      "</defs>"
    );
  }

  function node(id, x, y, w, h, fill, title, sub, on, dim) {
    var cls = "node" + (on ? " is-on" : "") + (dim ? " is-dim" : "");
    var ty = sub ? y + h / 2 - 6 : y + h / 2 + 5;
    var html = '<g class="' + cls + '" data-id="' + id + '" tabindex="0" role="button" aria-pressed="' + (on ? "true" : "false") + '">';
    html += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + fill + '"></rect>';
    html += '<text x="' + (x + w / 2) + '" y="' + ty + '" text-anchor="middle" font-size="' + (title.length > 12 ? "11" : "13") + '" font-weight="650">' + esc(title) + "</text>";
    if (sub) {
      html += '<text class="muted" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 14) + '" text-anchor="middle" font-size="11">' + esc(sub) + "</text>";
    }
    html += "</g>";
    return html;
  }

  function label(x, y, text, anchor) {
    return '<text class="muted" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '" font-size="11">' + esc(text) + "</text>";
  }

  function edge(d, marker, on, dim) {
    return '<path class="edge' + (on ? " is-on" : "") + (dim ? " is-dim" : "") + '" d="' + d + '" marker-end="url(#' + marker + ')"></path>';
  }

  function renderToc() {
    var html = "";
    for (var i = 0; i < TOC.length; i++) {
      var sec = TOC[i];
      html += '<div class="toc-sec"><a href="#' + sec.id + '" data-toc="' + sec.id + '">' + esc(sec.title) + "</a><div class=\"toc-sub\">";
      for (var j = 0; j < sec.items.length; j++) {
        html += '<a href="#' + sec.items[j].id + '" data-toc="' + sec.items[j].id + '">' + esc(sec.items[j].title) + "</a>";
      }
      html += "</div></div>";
    }
    $("toc-desktop").innerHTML = html;
    $("toc-drawer").innerHTML = html;
  }

  function setToc(id) {
    var links = document.querySelectorAll("[data-toc]");
    var title = "01 位置与拓扑";
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-toc") === id;
      links[i].classList.toggle("is-on", on);
      if (on) title = links[i].textContent;
    }
    $("toc-now").textContent = title;
  }

  function bindSpy() {
    var nodes = document.querySelectorAll("[data-spy]");
    if (!("IntersectionObserver" in window)) return;
    var current = "place";
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; });
      if (!visible.length) return;
      visible.sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      current = visible[0].target.getAttribute("data-spy");
      setToc(current);
    }, { rootMargin: "-20% 0px -60% 0px", threshold: [0.15, 0.4, 0.7] });
    for (var i = 0; i < nodes.length; i++) observer.observe(nodes[i]);
    setToc(current);
  }

  function bindTocUi() {
    var toggle = $("toc-toggle");
    var drawer = $("toc-drawer");
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      drawer.hidden = open;
    });
    drawer.addEventListener("click", function (event) {
      if (!event.target.closest("a")) return;
      toggle.setAttribute("aria-expanded", "false");
      drawer.hidden = true;
    });
  }

  function renderStack() {
    var on = function (id) { return stackId === id; };
    var dim = function (id) { return stackId && stackId !== id; };
    var live = function (ids) { return ids.indexOf(stackId) !== -1; };
    var svg = '<svg viewBox="0 0 860 620" role="img" aria-label="Agent Infra 五层架构全景图">';
    svg += defs("m-stack");
    svg += node("access", 80, 18, 700, 62, "var(--z-access)", "1  应用接入", "SDK · Sandbox API · 业务入口", on("access"), dim("access"));
    svg += edge("M430 80 L430 112", "m-stack", live(["access", "infer"]), !live(["access", "infer"]));
    svg += label(448, 102, "Sandbox API", "start");
    svg += node("infer", 80, 116, 700, 62, "var(--z-infer)", "2  模型推理", "Model Inference", on("infer"), dim("infer"));
    svg += edge("M430 178 L430 210", "m-stack", live(["infer", "harness"]), !live(["infer", "harness"]));
    svg += edge("M470 210 L470 178", "m-stack", live(["infer", "harness"]), !live(["infer", "harness"]));
    svg += label(488, 200, "LLM API", "start");
    svg += node("harness", 80, 214, 700, 62, "var(--z-harness)", "3  Agent Harness", "循环 · 上下文 · 工具调度", on("harness"), dim("harness"));
    svg += edge("M250 276 L250 348", "m-stack", live(["harness", "sandbox"]), !live(["harness", "sandbox"]));
    svg += label(258, 318, "Lifecycle API", "start");
    svg += edge("M610 276 L610 348", "m-stack", live(["harness", "sandbox"]), !live(["harness", "sandbox"]));
    svg += label(618, 318, "Execution / Stream API", "start");
    svg += '<rect class="wall" x="36" y="332" width="788" height="156" rx="14"></rect>';
    svg += label(56, 352, "Sandbox 信任边界", "start");
    svg += node("sandbox", 56, 364, 230, 104, "var(--z-control)", "Control Plane", "调度 · 模板 · 预热池", on("sandbox"), dim("sandbox"));
    svg += node("sandbox", 314, 364, 250, 104, "var(--z-sandbox)", "Instance & Guest Agent", "进程 · PTY · 文件", on("sandbox"), dim("sandbox"));
    svg += node("sandbox", 592, 364, 210, 104, "var(--z-store)", "Workspace", "RootFS · 工作区文件", on("sandbox"), dim("sandbox"));
    svg += edge("M430 488 L430 524", "m-stack", live(["sandbox", "runtime"]), !live(["sandbox", "runtime"]));
    svg += label(448, 512, "OCI / KVM", "start");
    svg += node("runtime", 80, 528, 700, 70, "var(--z-runtime)", "5  隔离运行时与宿主机", "Host Kernel · VMM · KVM · 存储 · 网络", on("runtime"), dim("runtime"));
    svg += "</svg>";
    $("svg-stack").innerHTML = svg;
    inspect($("insp-stack"), LAYERS[stackId]);
  }

  function renderTopo() {
    var callOn = topoId === "call";
    var inOn = topoId === "inn";
    var svg = '<svg viewBox="0 0 920 470" role="img" aria-label="Agent Call Sandbox 与 Agent In Sandbox 双拓扑对比">';
    svg += defs("m-topo");
    svg += '<g class="node' + (callOn ? " is-on" : "") + '" data-id="call" tabindex="0" role="button">';
    svg += '<rect class="hit" x="16" y="16" width="432" height="438" rx="14" fill="var(--surface)"></rect>';
    svg += '<text x="36" y="44" font-size="15" font-weight="700">Agent Call Sandbox</text>';
    svg += label(36, 64, "Harness 在墙外，工具调用跨墙", "start");
    svg += '<rect x="48" y="84" width="368" height="52" rx="10" fill="var(--z-infer)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="232" y="115" text-anchor="middle" font-size="13" font-weight="650">模型推理</text>';
    svg += edge("M232 136 L232 164", "m-topo", callOn, !callOn);
    svg += label(244, 156, "LLM API", "start");
    svg += '<rect x="48" y="168" width="368" height="56" rx="10" fill="var(--z-harness)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="232" y="192" text-anchor="middle" font-size="13" font-weight="650">Agent Harness</text>';
    svg += '<text class="muted" x="232" y="210" text-anchor="middle" font-size="11">循环与上下文留在墙外</text>';
    svg += edge("M232 224 L232 268", "m-topo", callOn, !callOn);
    svg += label(244, 250, "Execution API 跨墙", "start");
    svg += '<rect class="wall" x="40" y="272" width="384" height="160" rx="12"></rect>';
    svg += label(52, 292, "Sandbox 边界", "start");
    svg += '<rect x="56" y="304" width="168" height="108" rx="10" fill="var(--z-sandbox)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="140" y="350" text-anchor="middle" font-size="13" font-weight="650">Guest Agent</text>';
    svg += '<text class="muted" x="140" y="370" text-anchor="middle" font-size="11">远程执行入口</text>';
    svg += '<rect x="240" y="304" width="168" height="108" rx="10" fill="var(--z-store)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="324" y="350" text-anchor="middle" font-size="13" font-weight="650">工具 + 工作区</text>';
    svg += '<text class="muted" x="324" y="370" text-anchor="middle" font-size="11">不可信代码</text>';
    svg += "</g>";

    svg += '<g class="node' + (inOn ? " is-on" : "") + '" data-id="inn" tabindex="0" role="button">';
    svg += '<rect class="hit" x="472" y="16" width="432" height="438" rx="14" fill="var(--surface)"></rect>';
    svg += '<text x="492" y="44" font-size="15" font-weight="700">Agent In Sandbox</text>';
    svg += label(492, 64, "Harness 进墙，本地执行，出口访问模型", "start");
    svg += '<rect x="504" y="84" width="368" height="52" rx="10" fill="var(--z-infer)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="688" y="115" text-anchor="middle" font-size="13" font-weight="650">模型推理</text>';
    svg += edge("M668 136 L668 176", "m-topo", inOn, !inOn);
    svg += edge("M708 176 L708 136", "m-topo", inOn, !inOn);
    svg += label(720, 160, "Egress 网关", "start");
    svg += '<rect class="wall" x="496" y="176" width="384" height="256" rx="12"></rect>';
    svg += label(508, 196, "Sandbox 边界", "start");
    svg += '<rect x="516" y="212" width="344" height="64" rx="10" fill="var(--z-harness)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="688" y="240" text-anchor="middle" font-size="13" font-weight="650">Agent Harness</text>';
    svg += '<text class="muted" x="688" y="258" text-anchor="middle" font-size="11">与执行环境同生共死</text>';
    svg += edge("M688 276 L688 304", "m-topo", inOn, !inOn);
    svg += label(700, 296, "本地系统调用", "start");
    svg += '<rect x="516" y="308" width="160" height="100" rx="10" fill="var(--z-sandbox)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="596" y="352" text-anchor="middle" font-size="13" font-weight="650">本地工具</text>';
    svg += '<text class="muted" x="596" y="372" text-anchor="middle" font-size="11">少一跳远程往返</text>';
    svg += '<rect x="692" y="308" width="168" height="100" rx="10" fill="var(--z-store)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="776" y="352" text-anchor="middle" font-size="13" font-weight="650">工作区</text>';
    svg += '<text class="muted" x="776" y="372" text-anchor="middle" font-size="11">状态更集中</text>';
    svg += "</g></svg>";
    $("svg-topo").innerHTML = svg;
    inspect($("insp-topo"), TOPO[topoId]);
  }

  function isoColumn(id, x, title, layers, wallY, on) {
    var html = '<g class="col node' + (on ? " is-on" : "") + '" data-id="' + id + '" tabindex="0" role="button">';
    html += '<rect class="frame" x="' + x + '" y="16" width="220" height="500" rx="14" fill="var(--surface)"></rect>';
    html += '<text x="' + (x + 110) + '" y="44" text-anchor="middle" font-size="14" font-weight="700">' + esc(title) + "</text>";
    for (var i = 0; i < layers.length; i++) {
      var layer = layers[i];
      html += '<rect x="' + (x + 16) + '" y="' + layer.y + '" width="188" height="' + layer.h + '" rx="8" fill="' + layer.fill + '" stroke="var(--node-stroke)"></rect>';
      html += '<text x="' + (x + 110) + '" y="' + (layer.y + layer.h / 2 + (layer.sub ? -2 : 5)) + '" text-anchor="middle" font-size="12" font-weight="650">' + esc(layer.title) + "</text>";
      if (layer.sub) {
        html += '<text class="muted" x="' + (x + 110) + '" y="' + (layer.y + layer.h / 2 + 14) + '" text-anchor="middle" font-size="10">' + esc(layer.sub) + "</text>";
      }
    }
    html += '<line class="wall" x1="' + (x + 10) + '" y1="' + wallY + '" x2="' + (x + 210) + '" y2="' + wallY + '"></line>';
    html += '<text x="' + (x + 110) + '" y="' + (wallY - 6) + '" text-anchor="middle" font-size="10" fill="var(--wall)">信任边界</text>';
    html += "</g>";
    return html;
  }

  function renderIso() {
    var svg = '<svg viewBox="0 0 960 532" role="img" aria-label="四种隔离运行时边界对比">';
    svg += isoColumn("native", 16, "OS 原生", [
      { y: 64, h: 70, fill: "var(--z-user)", title: "Agent / 命令进程", sub: "bubblewrap · Landlock" },
      { y: 168, h: 70, fill: "var(--z-harness)", title: "Namespace / seccomp", sub: "权限与调用过滤" },
      { y: 280, h: 90, fill: "var(--z-host)", title: "宿主机内核", sub: "共享，直接处理 syscall" },
      { y: 400, h: 90, fill: "var(--z-runtime)", title: "宿主机资源", sub: "本机目录 · 工具链 · 网络" }
    ], 252, runtimeId === "native");
    svg += isoColumn("runc", 252, "runc 容器", [
      { y: 64, h: 70, fill: "var(--z-user)", title: "容器进程", sub: "镜像 RootFS + 应用" },
      { y: 156, h: 70, fill: "var(--z-harness)", title: "NS / cgroups / seccomp", sub: "视图 · 额度 · 过滤" },
      { y: 268, h: 90, fill: "var(--z-host)", title: "宿主机内核", sub: "所有容器共享" },
      { y: 388, h: 102, fill: "var(--z-runtime)", title: "containerd / shim", sub: "生命周期交给运行时" }
    ], 240, runtimeId === "runc");
    svg += isoColumn("gvisor", 488, "gVisor", [
      { y: 64, h: 62, fill: "var(--z-user)", title: "应用进程", sub: "看到 Sentry 的 Linux 接口" },
      { y: 148, h: 78, fill: "var(--z-guest)", title: "Sentry", sub: "用户态内核" },
      { y: 248, h: 70, fill: "var(--z-vmm)", title: "Gofer", sub: "文件访问代理" },
      { y: 350, h: 70, fill: "var(--z-host)", title: "宿主机内核", sub: "Sentry 仍是宿主进程" },
      { y: 440, h: 56, fill: "var(--z-runtime)", title: "宿主机资源", sub: "可再套 Namespace" }
    ], 136, runtimeId === "gvisor");
    svg += isoColumn("microvm", 724, "MicroVM", [
      { y: 64, h: 56, fill: "var(--z-user)", title: "Guest App", sub: "客户机用户态" },
      { y: 136, h: 62, fill: "var(--z-guest)", title: "Guest Kernel", sub: "独立内核 + VirtIO" },
      { y: 214, h: 62, fill: "var(--z-vmm)", title: "KVM / Firecracker", sub: "vCPU · VM Exit" },
      { y: 292, h: 62, fill: "var(--z-control)", title: "Jailer", sub: "chroot · seccomp · UID" },
      { y: 380, h: 110, fill: "var(--z-host)", title: "宿主机内核", sub: "与 Guest 分离" }
    ], 204, runtimeId === "microvm");
    svg += "</svg>";
    $("svg-iso").innerHTML = svg;
    inspect($("insp-iso"), RUNTIMES[runtimeId]);
    setSelected(document.querySelectorAll("[data-runtime]"), "data-runtime", runtimeId);
  }

  function renderSyscall() {
    var svg = '<svg viewBox="0 0 900 280" role="img" aria-label="当前运行时的系统调用剖面">';
    svg += defs("m-sys");
    if (runtimeId === "native") {
      svg += node("native", 24, 90, 180, 88, "var(--z-user)", "应用进程", "命令 / Agent", true, false);
      svg += edge("M204 134 L268 134", "m-sys", true, false);
      svg += node("native", 272, 90, 200, 88, "var(--z-harness)", "Namespace / cgroups", "seccomp 过滤入口", true, false);
      svg += edge("M472 134 L536 134", "m-sys", true, false);
      svg += node("native", 540, 90, 320, 88, "var(--z-host)", "宿主机内核", "同一内核处理系统调用", true, false);
      svg += '<line class="wall" x1="520" y1="48" x2="520" y2="232"></line>';
      svg += label(520, 40, "信任边界");
    } else if (runtimeId === "runc") {
      svg += node("runc", 24, 90, 180, 88, "var(--z-user)", "容器进程", "RootFS + 应用", true, false);
      svg += edge("M204 134 L268 134", "m-sys", true, false);
      svg += node("runc", 272, 90, 200, 88, "var(--z-harness)", "runc 隔离配置", "NS · cgroups · seccomp", true, false);
      svg += edge("M472 134 L536 134", "m-sys", true, false);
      svg += node("runc", 540, 90, 320, 88, "var(--z-host)", "共享宿主机内核", "syscall 不换内核", true, false);
      svg += '<line class="wall" x1="520" y1="48" x2="520" y2="232"></line>';
      svg += label(520, 40, "信任边界仍贴着宿主内核");
    } else if (runtimeId === "gvisor") {
      svg += node("gvisor", 16, 96, 150, 80, "var(--z-user)", "应用", "Guest 视角", true, false);
      svg += edge("M166 136 L214 136", "m-sys", true, false);
      svg += node("gvisor", 218, 80, 190, 112, "var(--z-guest)", "Sentry", "用户态内核", true, false);
      svg += edge("M408 136 L456 136", "m-sys", true, false);
      svg += node("gvisor", 460, 96, 170, 80, "var(--z-vmm)", "Gofer", "文件代理", true, false);
      svg += edge("M630 136 L678 136", "m-sys", true, false);
      svg += node("gvisor", 682, 96, 200, 80, "var(--z-host)", "宿主机内核", "受限接口", true, false);
      svg += '<line class="wall" x1="206" y1="40" x2="206" y2="240"></line>';
      svg += label(206, 32, "应用不再直达宿主内核");
    } else {
      svg += node("microvm", 12, 108, 110, 72, "var(--z-user)", "Guest App", "", true, false);
      svg += edge("M122 144 L150 144", "m-sys", true, false);
      svg += node("microvm", 154, 100, 130, 88, "var(--z-guest)", "Guest Kernel", "VirtIO", true, false);
      svg += edge("M284 144 L318 144", "m-sys", true, false);
      svg += node("microvm", 322, 92, 150, 104, "var(--z-store)", "VirtIO Ring", "ioeventfd", true, false);
      svg += edge("M472 144 L506 144", "m-sys", true, false);
      svg += node("microvm", 510, 92, 130, 104, "var(--z-runtime)", "KVM", "vCPU / VM Exit", true, false);
      svg += '<rect class="wall-amber" x="652" y="48" width="232" height="188" rx="12"></rect>';
      svg += label(768, 68, "Jailer · chroot / seccomp / cgroups");
      svg += node("microvm", 668, 88, 200, 88, "var(--z-vmm)", "Firecracker VMM", "用户态设备模型", true, false);
      svg += edge("M768 176 L768 204", "m-sys", true, false);
      svg += node("microvm", 668, 208, 200, 56, "var(--z-host)", "宿主机内核", "", true, false);
      svg += '<line class="wall" x1="498" y1="36" x2="498" y2="248"></line>';
      svg += label(430, 28, "硬件虚拟化墙", "end");
    }
    svg += "</svg>";
    $("svg-syscall").innerHTML = svg;
    inspect($("insp-syscall"), SYSCALL[runtimeId]);
  }

  function renderExec() {
    var on = function (id) { return execId === id; };
    var dim = function (id) { return execId !== id; };
    var dataLive = ["harness", "route", "guest", "proc", "job", "pty", "file"].indexOf(execId) !== -1;
    var lifeLive = execId === "life";
    var svg = '<svg viewBox="0 0 940 430" role="img" aria-label="一次工具执行的控制面与数据面">';
    svg += defs("m-exec");
    svg += '<text x="24" y="28" font-size="12" font-weight="700">控制面 · Lifecycle API</text>';
    svg += node("life", 24, 44, 200, 70, "var(--z-control)", "Control Plane", "create / pause / resume / destroy", on("life"), dim("life"));
    svg += edge("M224 79 L300 79", "m-exec", lifeLive, !lifeLive);
    svg += label(262, 70, "Lifecycle API");
    svg += node("life", 304, 44, 220, 70, "var(--z-runtime)", "节点编排 / VMM", "容器运行时或 Firecracker", on("life"), dim("life"));
    svg += '<line class="lane" x1="24" y1="136" x2="916" y2="136"></line>';
    svg += '<text x="24" y="160" font-size="12" font-weight="700">数据面 · Execution / Stream API</text>';
    svg += node("harness", 24, 180, 150, 78, "var(--z-harness)", "Harness", "工具调用", on("harness"), dim("harness"));
    svg += edge("M174 219 L214 219", "m-exec", dataLive, !dataLive);
    svg += node("route", 218, 180, 160, 78, "var(--z-access)", "Execution API", "按实例路由", on("route"), dim("route"));
    svg += edge("M378 219 L430 219", "m-exec", dataLive, !dataLive);
    svg += label(298, 274, "HTTP / gRPC / vsock");
    svg += '<rect class="wall" x="434" y="168" width="482" height="236" rx="14"></rect>';
    svg += label(450, 188, "Sandbox", "start");
    svg += node("guest", 450, 200, 450, 56, "var(--z-sandbox)", "Guest Agent", "常驻执行服务", on("guest"), dim("guest"));
    svg += node("proc", 450, 276, 106, 104, "var(--z-user)", "Process & SSE", "流式输出", on("proc"), dim("proc"));
    svg += node("job", 564, 276, 106, 104, "var(--z-user)", "Background Jobs", "后台句柄", on("job"), dim("job"));
    svg += node("pty", 678, 276, 106, 104, "var(--z-user)", "PTY / Shell", "cwd / env", on("pty"), dim("pty"));
    svg += node("file", 792, 276, 108, 104, "var(--z-store)", "File I/O", "同一工作区", on("file"), dim("file"));
    svg += "</svg>";
    $("svg-exec").innerHTML = svg;
    inspect($("insp-exec"), EXEC[execId]);
  }

  function guestCol(id, x, title, rows, on) {
    var html = '<g class="node' + (on ? " is-on" : "") + '" data-id="' + id + '" tabindex="0" role="button">';
    html += '<rect class="hit" x="' + x + '" y="16" width="280" height="400" rx="14" fill="var(--surface)"></rect>';
    html += '<text x="' + (x + 140) + '" y="46" text-anchor="middle" font-size="14" font-weight="700">' + esc(title) + "</text>";
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      html += '<rect x="' + (x + 20) + '" y="' + row.y + '" width="240" height="' + row.h + '" rx="10" fill="' + row.fill + '" stroke="var(--node-stroke)"></rect>';
      html += '<text x="' + (x + 140) + '" y="' + (row.y + row.h / 2 + (row.sub ? -2 : 5)) + '" text-anchor="middle" font-size="12" font-weight="650">' + esc(row.title) + "</text>";
      if (row.sub) html += '<text class="muted" x="' + (x + 140) + '" y="' + (row.y + row.h / 2 + 16) + '" text-anchor="middle" font-size="11">' + esc(row.sub) + "</text>";
      if (i < rows.length - 1) {
        html += '<path class="edge" d="M' + (x + 140) + " " + (row.y + row.h) + " L" + (x + 140) + " " + rows[i + 1].y + '" marker-end="url(#m-guest)"></path>';
      }
    }
    html += "</g>";
    return html;
  }

  function renderGuest() {
    var svg = '<svg viewBox="0 0 900 432" role="img" aria-label="三种 Guest Agent 架构对比">';
    svg += defs("m-guest");
    svg += guestCol("e2b", 16, "E2B envd", [
      { y: 68, h: 70, fill: "var(--z-control)", title: "Control Plane", sub: "Orchestrator 管 MicroVM" },
      { y: 168, h: 70, fill: "var(--z-access)", title: "client-proxy", sub: "节点代理按实例转发" },
      { y: 268, h: 120, fill: "var(--z-sandbox)", title: "envd", sub: "Process / FS · :49983" }
    ], guestId === "e2b");
    svg += guestCol("opensandbox", 310, "OpenSandbox execd", [
      { y: 68, h: 70, fill: "var(--z-control)", title: "生命周期服务", sub: "可扩展 Runtime" },
      { y: 168, h: 70, fill: "var(--z-access)", title: "注入或预置", sub: "容器或虚拟机镜像" },
      { y: 268, h: 120, fill: "var(--z-sandbox)", title: "execd", sub: "/command /session /pty" }
    ], guestId === "opensandbox");
    svg += guestCol("cube", 604, "CubeSandbox", [
      { y: 68, h: 70, fill: "var(--z-runtime)", title: "CubeShim", sub: "vsock / ttRPC" },
      { y: 168, h: 70, fill: "var(--z-vmm)", title: "cube-agent", sub: "PID 1 · Guest 管理" },
      { y: 268, h: 120, fill: "var(--z-sandbox)", title: "任务容器 envd", sub: "兼容 E2B 执行接口" }
    ], guestId === "cube");
    svg += "</svg>";
    $("svg-guest").innerHTML = svg;
    inspect($("insp-guest"), GUEST[guestId]);
  }

  function renderLife() {
    var on = function (id) { return lifeId === id; };
    var dim = function (id) { return lifeId !== id && lifeId !== "snap"; };
    var svg = '<svg viewBox="0 0 940 430" role="img" aria-label="生命周期状态机与计算存储解耦">';
    svg += defs("m-life");
    svg += '<rect x="16" y="16" width="908" height="200" rx="14" fill="var(--z-runtime)" opacity="0.45"></rect>';
    svg += '<text x="32" y="42" font-size="12" font-weight="700">计算平面 · Compute Node / MicroVM</text>';
    svg += node("template", 36, 70, 120, 72, "var(--z-user)", "Template", "预置环境", on("template"), dim("template"));
    svg += edge("M156 106 L196 106", "m-life", lifeId === "template" || lifeId === "warm", false);
    svg += node("warm", 200, 70, 120, 72, "var(--z-access)", "Warm Pool", "预热实例", on("warm"), dim("warm"));
    svg += edge("M320 106 L360 106", "m-life", lifeId === "warm" || lifeId === "run", false);
    svg += node("run", 364, 70, 120, 72, "var(--z-guest)", "Running", "占用计算", on("run"), dim("run"));
    svg += edge("M484 106 L524 106", "m-life", lifeId === "run" || lifeId === "pause", false);
    svg += node("pause", 528, 70, 140, 72, "var(--z-sandbox)", "Pause", "释放计算", on("pause"), dim("pause"));
    svg += edge("M668 106 L708 106", "m-life", lifeId === "pause" || lifeId === "resume", false);
    svg += node("resume", 700, 70, 100, 72, "var(--z-infer)", "Resume", "恢复", on("resume"), dim("resume"));
    svg += edge("M800 106 L824 106", "m-life", lifeId === "resume" || lifeId === "destroy", false);
    svg += node("destroy", 828, 70, 80, 72, "var(--z-harness)", "Destroy", "回收", on("destroy"), dim("destroy"));
    svg += edge("M598 142 L598 248", "m-life", lifeId === "pause" || lifeId === "snap", false);
    svg += label(610, 200, "写快照", "start");
    svg += edge("M750 248 L750 142", "m-life", lifeId === "resume" || lifeId === "snap", false);
    svg += label(762, 200, "读快照", "start");

    svg += '<rect x="16" y="230" width="908" height="180" rx="14" fill="var(--z-store)" opacity="0.55"></rect>';
    svg += '<text x="32" y="256" font-size="12" font-weight="700">持久化存储平面 · RootFS / Snapshot / Object Storage</text>';
    svg += node("template", 36, 280, 180, 100, "var(--z-user)", "Template RootFS", "内核 · 依赖 · Agent", on("template"), false);
    svg += node("snap", 280, 280, 280, 100, "var(--z-store)", "Snapshot", "内存 + 磁盘快照", on("snap") || on("pause") || on("resume"), false);
    svg += node("snap", 620, 280, 270, 100, "var(--z-control)", "Object Storage", "工作区可离开计算节点", on("snap") || on("destroy"), false);
    svg += "</svg>";
    $("svg-life").innerHTML = svg;
    inspect($("insp-life"), LIFE[lifeId] || LIFE.pause);
  }

  function renderProducts(filter) {
    var body = $("product-body");
    var html = "";
    for (var i = 0; i < PRODUCTS.length; i++) {
      var item = PRODUCTS[i];
      if (filter !== "all" && item.tags.indexOf(filter) === -1) continue;
      html += "<tr><td>" + item.name + "</td><td>" + item.tech + "</td><td>" + item.feat + "</td><td>" + item.role + "</td></tr>";
    }
    body.innerHTML = html || '<tr><td colspan="4">这一类在参考材料里没有单独条目。</td></tr>';
  }

  function setSelected(nodes, attr, value) {
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute("aria-selected", nodes[i].getAttribute(attr) === value ? "true" : "false");
    }
  }

  function bindSvg(root, handler) {
    root.addEventListener("click", function (event) {
      var nodeEl = event.target.closest("[data-id]");
      if (!nodeEl || !root.contains(nodeEl)) return;
      handler(nodeEl.getAttribute("data-id"));
    });
    root.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      var nodeEl = event.target.closest("[data-id]");
      if (!nodeEl) return;
      event.preventDefault();
      handler(nodeEl.getAttribute("data-id"));
    });
  }

  function syncHead() {
    var top = document.querySelector(".top");
    if (!top) return;
    document.documentElement.style.setProperty("--head-h", top.offsetHeight + "px");
  }
  syncHead();
  window.addEventListener("resize", syncHead);

  renderToc();
  bindTocUi();
  bindSpy();
  renderStack();
  renderTopo();
  renderIso();
  renderSyscall();
  renderExec();
  renderGuest();
  renderLife();
  renderProducts(filterId);

  bindSvg($("svg-stack"), function (id) {
    stackId = id;
    renderStack();
  });
  bindSvg($("svg-topo"), function (id) {
    topoId = id;
    renderTopo();
  });
  bindSvg($("svg-iso"), function (id) {
    runtimeId = id;
    renderIso();
    renderSyscall();
  });
  bindSvg($("svg-exec"), function (id) {
    execId = id;
    renderExec();
  });
  bindSvg($("svg-guest"), function (id) {
    guestId = id;
    renderGuest();
  });
  bindSvg($("svg-life"), function (id) {
    lifeId = id;
    renderLife();
  });

  document.getElementById("fig-syscall").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-runtime]");
    if (!btn) return;
    runtimeId = btn.getAttribute("data-runtime");
    renderIso();
    renderSyscall();
  });

  document.getElementById("fig-matrix").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-filter]");
    if (!btn) return;
    filterId = btn.getAttribute("data-filter");
    setSelected(document.querySelectorAll("[data-filter]"), "data-filter", filterId);
    renderProducts(filterId);
  });
})();
