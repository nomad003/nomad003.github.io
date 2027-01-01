(function () {
  var TOC = [
    {
      id: "why",
      title: "01 为什么需要 Rattle",
      items: [
        { id: "fig-repo", title: "三件套与 Crate 分层" }
      ]
    },
    {
      id: "lang",
      title: "02 语言、契约与证明",
      items: [
        { id: "fig-contract", title: "at_mut 与语言差异" }
      ]
    },
    {
      id: "pipe",
      title: "03 流水线与自举",
      items: [
        { id: "fig-flow", title: "五步验证流水线" },
        { id: "fig-boot", title: "三步自举闭环" },
        { id: "speed", title: "编译速度与 Skills" }
      ]
    },
    {
      id: "trust",
      title: "04 信任边界与演示",
      items: [
        { id: "fig-tcb", title: "TCB 三栏图" },
        { id: "demos", title: "官方演示案例" }
      ]
    }
  ];

  var REPO = {
    rattle: {
      title: "rattle/",
      tag: "语言本体",
      shape: "编译器 · Polonius · 标准库 · 示例",
      body: "类 Rust 语言、借用检查器、自举 O3 编译器、程序逻辑和标准库都在这里。函数契约写在 .rt 源码里，证明义务从 MIR 抬升。",
      note: "前端把源码降到 MIR 目前仍被信任。后端带语义保持的 Refinement 定理。"
    },
    antt: {
      title: "antt/",
      tag: "证明助手",
      shape: "Cartesian cubical type theory",
      body: "AnTT 实现笛卡尔立方类型论，契约和证明都写在这里。它既能检查证明，也能当程序运行，自举时用它跑微型参考编译器。",
      note: "内核会再检查 elaborator 产出的项。当前生产实现仍是 Rust，属于信任基。"
    },
    x86: {
      title: "x86-model/",
      tag: "机器与进程语义",
      shape: "x86-TSO + Linux 进程 · Lean 与 AnTT",
      body: "可执行的 x86 处理器模型，加上 Linux 用户进程接口。端到端定理停在这个模型上：装载 ELF、执行指令、处理系统调用。",
      note: "模型与真实芯片、Linux 6.18 的对齐靠测试，没有证明。Lean 版可启动四核 Linux 并跑用户态程序。"
    },
    src: {
      title: "src/*.rt",
      tag: "源码 + 契约",
      shape: "实现与 requires / ensures",
      body: "crate 的根是 src/lib.rt 或 src/main.rt。函数在这里写实现和契约。没有契约的代码也可以用 .rs，走 Rust 方言。",
      note: "Review 要读这一层。契约决定调用方必须证明什么，以及返回后保证什么。"
    },
    specs: {
      title: "specs/*.antt",
      tag: "数学定义",
      shape: "契约用到的词汇",
      body: "契约不能调用 Rattle 函数，所以数学定义放在 specs/。例如列表长度、按下标取值、按下标写回。",
      note: "Review 也要读这一层，以及契约 import 的 lemmas/。规格不能依赖 proofs/。"
    },
    proofs: {
      title: "proofs/*.antt",
      tag: "机器检查证明",
      shape: "needs.* 记录的填充",
      body: "编译器为每个函数生成待证目标记录。proofs/ 像填 struct 一样逐字段给出证明，常用 grind_qf 或 auto。",
      note: "AnTT 检查这些证明。读者不必靠阅读 proofs/ 来相信程序，但仍要确认构建通过。"
    },
    lemmas: {
      title: "lemmas/",
      tag: "可被其他 crate 引用",
      shape: "对外可 import 的证明",
      body: "只给本 crate 用的证明放 proofs/。需要被其他 crate 引用的引理放 lemmas/，契约和规格可以 import 它们。",
      note: "Review 若依赖这些引理的陈述，就要把 lemmas/ 一并读进去。"
    }
  };

  var CONTRACT = {
    total: {
      title: "#[total]",
      tag: "属性",
      shape: "不 panic，且必终止",
      code: "#[total]\npub fn at_mut(...)",
      body: "total 函数不 panic，并且在没有线程被饿死时终止。系统调用可能阻塞，所以 total 代码不做 IO。Vec 的 push、at、at_mut 都标了 #[total]。",
      note: "#[never_panics] 只排除 panic。#[unconfined] 允许退出和任意 IO，例如 println!。"
    },
    requires: {
      title: "requires",
      tag: "前置条件",
      shape: "index < length self.old",
      code: "requires { index < length self.old }",
      body: "每个已验证调用方必须在编译期证明下标落在旧列表长度之内。运行时没有对应检查。&mut self 用 self.old 表示调用前的值。",
      note: "at 读的是 &self，所以写成 index < length self.now。requires 失败时，调用方的证明过不了。"
    },
    old: {
      title: "result.old / self.old",
      tag: "借用开始",
      shape: "specs.IsAt self.old index result.old",
      code: "ensures is_element {\n  specs.IsAt self.old index result.old\n}",
      body: "可变借用刚交出去时，result.old 必须是旧列表在 index 处的元素。IsAt 是 specs/ 里的数学定义。",
      note: "&self 用 now；&mut 在调用前看 old。契约谈的是数学值，不是指针。"
    },
    writes: {
      title: "writes_back",
      tag: "借用结束回写",
      shape: "self.new ≡ specs.set self.old index result.new",
      code: "ensures writes_back {\n  self.new ≡ specs.set\n    self.old index result.new\n}",
      body: "借用结束时，向量的新值等于在旧列表的 index 处写入 result.new。调用方通过可变引用改过的内容，必须按这条等式回到 Vec。",
      note: "这就是 at_mut 的回写语义。漏写这条，调用方无法知道向量被改成了什么。"
    },
    unsafe: {
      title: "unsafe 裸指针",
      tag: "函数体",
      shape: "零运行时越界检查",
      code: "unsafe {\n  &mut *self.buffer\n    .as_ptr().add(index)\n}",
      body: "函数体直接按元素偏移取可变指针。安全性改由逻辑证明：调用方已经给出 index < length self.old。",
      note: "已验证且不含外部代码的程序没有未定义行为。unsafe 块与其他代码一起被验证。"
    },
    overflow: {
      title: "溢出 / 越界 / NaN",
      tag: "相对 Rust 的差异",
      shape: "默认生成证明义务",
      body: "加减乘、除零、移位、下标、窄化转换，以及 f32 / f64 算术得到 NaN，默认都变成待证命题。运行时不再为这些插入检查。",
      note: "需要回绕时用 wrapping_add。需要 NaN 时用 MaybeNan。Rust 方言里溢出和越界仍会 panic。"
    },
    linear: {
      title: "默认线性类型",
      tag: "相对 Rust 的差异",
      shape: "Linear by default",
      body: "值默认必须恰好被消费一次，离开作用域是错误。实现 Drop 后变成仿射，可以丢弃；实现 Copy 后可以复制。",
      note: "类型参数默认也是线性的。给自定义类型 derive(Drop) 可回到接近 Rust 的习惯。"
    },
    generics: {
      title: "泛型不必单态化",
      tag: "相对 Rust 的差异",
      shape: "类似 Swift，只验一次",
      body: "编译器可以只编译一份泛型函数，在运行时传入类型的大小和方法。也可以像 Rust 那样按类型特化，单态化只是优化。",
      note: "无论是否特化，满足约束的所有类型只验证一次。"
    },
    dialect: {
      title: "Rust 方言",
      tag: "渐进迁移",
      shape: "#![dialect(Rust)] 或 .rs",
      body: "方言里溢出和越界会 panic，浮点可以是 NaN，声明的类型都可以 Drop。可以从普通 Rust 起步，先拿到内存安全证明。",
      note: "两种方言可以互相调用。方言通常默认 #[unconfined]，方便做 IO。"
    },
    even: {
      title: "类型不变量 Even",
      tag: "ghost + Model",
      shape: "n % 2 ≡ 0，运行时零开销",
      code: "struct Even {\n  n: u8,\n  ghost even: { n % 2 ≡ 0 },\n}",
      body: "ghost 字段只存在于证明里。创建或修改 Even 必须证明偶数为真；持有 Even 的代码可以假定它。impl Model 规定契约把 Even 看成自然数。",
      note: "Vec 自己用 Owns 给出数学模型：契约把 Vec<T> 看成 List T。"
    },
    proof: {
      title: "证明像填记录",
      tag: "proofs/Lib.antt",
      shape: "needs.max-needs → grind_qf / auto",
      code: "max = record {\n  returns = λ known.\n    elim known.if-x-y.branch\n      [ inl ↦ grind_qf\n      | inr ↦ grind_qf ]\n}",
      body: "编译器生成记录类型，每个待证目标是一个字段。证明文件按分支填写。grind_qf 用等式和算术搜索；也可把 auto 设成默认策略。",
      note: "没写完的位置可以留 ?，构建会打印该处还缺什么。"
    }
  };

  var FLOW = {
    frontend: {
      title: "前端降级",
      tag: "在 TCB 内",
      shape: ".rt + 契约 → MIR",
      body: "表层语言目前没有独立形式语义。前端把源码和契约降到 MIR，后续证明都针对这份 MIR。降错了，后面验的就是另一份程序。",
      note: "前端自身的内存安全有证明，正确性仍靠信任。威胁模型记录了已知的错误降级案例。"
    },
    borrow: {
      title: "借用检查与义务生成",
      tag: "不在 TCB 内",
      shape: "Polonius + 证明草稿",
      body: "借用检查按路径跟踪出借。编译器再生成证明义务，常规部分可自动填上。这一步只产草稿。",
      note: "草稿写错会被 AnTT 内核拒绝。因此借用检查器和证明生成器不进入信任基。"
    },
    logic: {
      title: "分离逻辑 + AnTT 核验",
      tag: "AnTT 内核在 TCB 内",
      shape: "Iris / RustBelt / RefinedRust 路线",
      body: "并发分离逻辑给出 MIR 上的程序逻辑。AnTT 内核检查证明项，得到 MIR 级正确性定理。",
      note: "逻辑定义、定理陈述和标准库契约属于信任基。内核检查通过，才承认这份 MIR 满足契约。"
    },
    backend: {
      title: "已验证自举 O3 后端",
      tag: "源码有 Refinement 定理",
      shape: "MIR → x86-64 Linux ELF",
      body: "后端对标 LLVM O3，路线接近 CompCert：每一步优化都要证明保持原程序语义。输出是 x86-64 Linux 可执行文件。",
      note: "后端源码已验证。日常使用的 rattle 可执行文件静态链接 AnTT 与 musl，构建时未核对自己的证明，所以还要单独复验。"
    },
    machine: {
      title: "硬件与 OS 形式模型",
      tag: "模型在 TCB 内",
      shape: "x86-TSO + Linux 6.18 进程",
      body: "x86-model 给出可执行的处理器语义和 Linux 用户进程。端到端定理陈述的是：在该模型上运行这些字节，满足 main 的契约。",
      note: "模型与真实芯片、内核的符合程度靠测试。定理还假设没有调试器、进程不通过 /proc 改自己的内存等环境条件。"
    }
  };

  var BOOT = {
    cargo: {
      title: "Cargo 编出 AnTT",
      tag: "第 1 步",
      shape: "信任当前 Rust 实现的 AnTT",
      body: "先用 Cargo 构建 AnTT。它既能检查证明，也能运行程序。这一步把信任放在现有的 Rust 工具链和 AnTT 实现上。",
      note: "没有预编译的 rattle 二进制，整条工具链可以从源码建起来。"
    },
    mini: {
      title: "AnTT 跑微型参考编译器",
      tag: "第 2 步",
      shape: "参考前端 + 简单已验证后端",
      body: "AnTT 运行一份用 AnTT 写成的小型 Rattle 编译器，把真正编译器的源码编成第一代可执行文件。",
      note: "参考编译器的后端带验证。第一代产物用来启动后面的自举，还不是最终的 O3 编译器。"
    },
    selfhost: {
      title: "多轮自举到字节一致",
      tag: "第 3 步",
      shape: "最后两轮 O3 构建逐字节一致",
      body: "编译器反复编译自己，最后两轮 O3 构建必须逐字节相同。这样固定点不依赖某一轮的偶然输出。",
      note: "最终 rattle 可执行文件本身未验证。为避免它给自己的后端作证，后端证明还可以脱离 rattle、只用 AnTT 再核一遍。"
    }
  };

  var TCB = {
    guarantee: {
      title: "数学保证",
      tag: "假定 TCB 正确",
      shape: "无 UB · 满足 main 契约 · total 则终止",
      body: "已验证可执行文件在任意输入和任意线程调度下没有未定义行为，满足 main 的契约。若契约排除 panic，运行中就不会 panic。main 为 total 时，在无线程饿死且 Linux 应答运行时调用的前提下终止。",
      note: "total 程序不做 IO。未带证明构建的程序没有任何这类保证。"
    },
    tcb: {
      title: "信任基（TCB）",
      tag: "必须信任的部件",
      shape: "AnTT · 前端 · MIR 与库契约 · 模型 · Bazel",
      body: "要信任 AnTT 内核、elaborator 与缓存，源码到 MIR 的前端，MIR 语义与标准库契约，x86-model 与真实芯片 / Linux 6.18 的测试对齐，以及 Bazel 构建和缓存。",
      note: "借用检查器和证明生成器不在此列。驱动、rattle 可执行文件及其自举过程也在威胁模型的信任列表里。"
    },
    limit: {
      title: "明确不保证",
      tag: "定理范围之外",
      shape: "abort · 时间与侧信道 · FFI",
      body: "栈溢出、堆耗尽仍可能 abort，后端定理允许任意调用处发生栈溢出。时间、内存占用和侧信道不在声明范围内。调用外部 C 时，对方契约成为公理，相关程序只验证到 MIR。",
      note: "一条假公理会作废包括内存安全在内的全部保证。Research Preview 未做安全审计，不可用于生产。"
    }
  };

  var repoId = "rattle";
  var contractId = "writes";
  var flowId = "frontend";
  var bootId = "cargo";
  var tcbId = "tcb";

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
      (data.shape ? '<p class="shape">' + esc(data.shape) + "</p>" : "") +
      (data.code ? '<pre class="code">' + esc(data.code) + "</pre>" : "") +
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
    html += '<text x="' + (x + w / 2) + '" y="' + ty + '" text-anchor="middle" font-size="' + (title.length > 14 ? "11" : "13") + '" font-weight="650">' + esc(title) + "</text>";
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
    var title = "01 为什么需要 Rattle";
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
    var current = "why";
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

  function renderRepo() {
    var on = function (id) { return repoId === id; };
    var dim = function (id) { return repoId !== id; };
    var crateLive = ["src", "specs", "proofs", "lemmas"].indexOf(repoId) !== -1;
    var svg = '<svg viewBox="0 0 940 430" role="img" aria-label="Rattle 仓库三件套与 crate 三层分离">';
    svg += defs("m-repo");
    svg += '<text x="24" y="28" font-size="12" font-weight="700">仓库三件套</text>';
    svg += node("rattle", 24, 44, 280, 96, "var(--z-lang)", "rattle/", "语言 · Polonius · O3 编译器", on("rattle"), dim("rattle"));
    svg += node("antt", 330, 44, 280, 96, "var(--z-antt)", "antt/", "立方类型论证明助手", on("antt"), dim("antt"));
    svg += node("x86", 636, 44, 280, 96, "var(--z-x86)", "x86-model/", "x86-TSO + Linux 进程", on("x86"), dim("x86"));
    svg += edge("M470 140 L470 176", "m-repo", repoId === "antt" || crateLive, false);
    svg += label(486, 164, "契约与证明写在 AnTT", "start");
    svg += '<line class="lane" x1="24" y1="188" x2="916" y2="188"></line>';
    svg += '<text x="24" y="214" font-size="12" font-weight="700">每个 crate 的三目录分离</text>';
    svg += node("src", 24, 232, 210, 100, "var(--z-src)", "src/*.rt", "源码 + 契约", on("src"), dim("src"));
    svg += edge("M234 282 L268 282", "m-repo", repoId === "src" || repoId === "specs", false);
    svg += node("specs", 272, 232, 210, 100, "var(--z-spec)", "specs/*.antt", "数学定义", on("specs"), dim("specs"));
    svg += edge("M482 282 L516 282", "m-repo", repoId === "specs" || repoId === "proofs", false);
    svg += node("proofs", 520, 232, 210, 100, "var(--z-proof)", "proofs/*.antt", "机器检查证明", on("proofs"), dim("proofs"));
    svg += node("lemmas", 754, 232, 162, 100, "var(--z-logic)", "lemmas/", "可对外引用", on("lemmas"), dim("lemmas"));
    svg += '<rect x="24" y="352" width="892" height="56" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += label(470, 384, "Review 读 src/ 契约和 specs/；proofs/ 交给 AnTT 检查");
    svg += "</svg>";
    $("svg-repo").innerHTML = svg;
    inspect($("insp-repo"), REPO[repoId]);
  }

  function renderContract() {
    var on = function (id) { return contractId === id; };
    var dim = function (id) { return contractId !== id; };
    var svg = '<svg viewBox="0 0 940 560" role="img" aria-label="Vec at_mut 契约解剖与 Rust 对照">';
    svg += defs("m-ct");
    svg += '<text x="24" y="28" font-size="12" font-weight="700">Vec::at_mut 契约解剖</text>';
    svg += node("total", 24, 44, 430, 64, "var(--z-src)", "#[total]", "不 panic 且必终止，禁止阻塞 IO", on("total"), dim("total"));
    svg += node("requires", 24, 120, 430, 64, "var(--z-lang)", "requires", "index < length self.old", on("requires"), dim("requires"));
    svg += node("old", 24, 196, 430, 64, "var(--z-spec)", "ensures is_element", "result.old 是旧列表该下标元素", on("old"), dim("old"));
    svg += node("writes", 24, 272, 430, 72, "var(--z-antt)", "ensures writes_back", "self.new ≡ specs.set … result.new", on("writes"), dim("writes"));
    svg += node("unsafe", 24, 356, 430, 72, "var(--z-backend)", "unsafe 裸指针偏移", "调用方已证明下标合法", on("unsafe"), dim("unsafe"));
    svg += node("even", 24, 440, 208, 96, "var(--z-ok)", "Even 不变量", "ghost 字段零开销", on("even"), dim("even"));
    svg += node("proof", 246, 440, 208, 96, "var(--z-proof)", "证明写法", "填 needs.* 记录", on("proof"), dim("proof"));

    svg += '<text x="486" y="28" font-size="12" font-weight="700">相对 Rust 的语言级差异</text>';
    svg += node("overflow", 486, 44, 430, 88, "var(--z-no)", "溢出 / 除零 / 越界 / NaN", "默认生成证明义务", on("overflow"), dim("overflow"));
    svg += node("linear", 486, 148, 430, 88, "var(--z-mir)", "默认线性类型", "除非 Drop 或 Copy", on("linear"), dim("linear"));
    svg += node("generics", 486, 252, 430, 88, "var(--z-x86)", "泛型不必单态化", "类似 Swift，只验证一次", on("generics"), dim("generics"));
    svg += node("dialect", 486, 356, 430, 88, "var(--z-hw)", "Rust 方言", "#![dialect(Rust)] / .rs", on("dialect"), dim("dialect"));
    svg += '<rect x="486" y="460" width="430" height="76" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += label(701, 492, "push 用 self.old / self.new");
    svg += label(701, 514, "at 用 self.now，体内同样走 unsafe");
    svg += "</svg>";
    $("svg-contract").innerHTML = svg;
    inspect($("insp-contract"), CONTRACT[contractId]);
  }

  function renderFlow() {
    var on = function (id) { return flowId === id; };
    var dim = function (id) { return flowId !== id; };
    var order = ["frontend", "borrow", "logic", "backend", "machine"];
    var liveTo = order.indexOf(flowId);
    var svg = '<svg viewBox="0 0 940 360" role="img" aria-label="五步端到端验证流水线">';
    svg += defs("m-flow");
    svg += node("frontend", 16, 36, 168, 120, "var(--z-src)", "1 前端降级", "源码 → MIR · TCB", on("frontend"), dim("frontend"));
    svg += edge("M184 96 L208 96", "m-flow", liveTo >= 1, liveTo < 1);
    svg += node("borrow", 212, 36, 168, 120, "var(--z-borrow)", "2 借用与义务", "Polonius · 非 TCB", on("borrow"), dim("borrow"));
    svg += edge("M380 96 L404 96", "m-flow", liveTo >= 2, liveTo < 2);
    svg += node("logic", 408, 36, 168, 120, "var(--z-logic)", "3 逻辑 + AnTT", "MIR 正确性定理", on("logic"), dim("logic"));
    svg += edge("M576 96 L600 96", "m-flow", liveTo >= 3, liveTo < 3);
    svg += node("backend", 604, 36, 156, 120, "var(--z-backend)", "4 O3 后端", "Refinement → ELF", on("backend"), dim("backend"));
    svg += edge("M760 96 L784 96", "m-flow", liveTo >= 4, liveTo < 4);
    svg += node("machine", 788, 36, 136, 120, "var(--z-hw)", "5 x86-model", "字节级定理", on("machine"), dim("machine"));

    svg += '<rect x="16" y="180" width="908" height="156" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="36" y="208" font-size="13" font-weight="700">这一阶段交出什么</text>';
    svg += label(36, 236, "1 前端：MIR 程序。表层语义缺失，所以前端进入信任基。", "start");
    svg += label(36, 260, "2 借用检查：证明草稿。写错由 AnTT 拦截，自身不进入信任基。", "start");
    svg += label(36, 284, "3 逻辑核验：MIR 级定理。4 后端：语义保持后的 ELF。5 模型：机器码字节上的端到端定理。", "start");
    svg += label(36, 312, "点上方阶段，右侧检查器给出 TCB 位置。", "start");
    svg += "</svg>";
    $("svg-flow").innerHTML = svg;
    inspect($("insp-flow"), FLOW[flowId]);
  }

  function renderBoot() {
    var on = function (id) { return bootId === id; };
    var dim = function (id) { return bootId !== id; };
    var svg = '<svg viewBox="0 0 940 340" role="img" aria-label="三步自举闭环">';
    svg += defs("m-boot");
    svg += node("cargo", 24, 40, 270, 120, "var(--z-boot)", "1 Cargo 编 AnTT", "Rust 工具链构建检查器", on("cargo"), dim("cargo"));
    svg += edge("M294 100 L338 100", "m-boot", bootId === "cargo" || bootId === "mini", false);
    svg += node("mini", 342, 40, 270, 120, "var(--z-antt)", "2 微型参考编译器", "AnTT 跑出第一代 rattle", on("mini"), dim("mini"));
    svg += edge("M612 100 L656 100", "m-boot", bootId === "mini" || bootId === "selfhost", false);
    svg += node("selfhost", 660, 40, 256, 120, "var(--z-backend)", "3 多轮自举", "最后两轮 O3 字节一致", on("selfhost"), dim("selfhost"));
    svg += edge("M788 160 L788 196", "m-boot", bootId === "selfhost", false);
    svg += edge("M788 196 L160 196 L160 160", "m-boot", false, true);
    svg += '<rect x="24" y="220" width="892" height="96" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += label(470, 256, "避免循环信任：后端证明可用 AnTT 独立复验，不必只信 rattle 可执行文件");
    svg += label(470, 282, "rattle 静态链接 AnTT 与 musl，构建最终二进制时未核对自己的证明");
    svg += "</svg>";
    $("svg-boot").innerHTML = svg;
    inspect($("insp-boot"), BOOT[bootId]);
  }

  function tcbCol(id, x, title, rows, on) {
    var html = '<g class="col node' + (on ? " is-on" : "") + '" data-id="' + id + '" tabindex="0" role="button" aria-pressed="' + (on ? "true" : "false") + '">';
    html += '<rect class="frame hit" x="' + x + '" y="16" width="292" height="430" rx="14" fill="var(--surface)"></rect>';
    html += '<text x="' + (x + 146) + '" y="48" text-anchor="middle" font-size="15" font-weight="700">' + esc(title) + "</text>";
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      html += '<rect x="' + (x + 20) + '" y="' + row.y + '" width="252" height="' + row.h + '" rx="10" fill="' + row.fill + '" stroke="var(--node-stroke)"></rect>';
      html += '<text x="' + (x + 146) + '" y="' + (row.y + row.h / 2 + (row.sub ? -2 : 5)) + '" text-anchor="middle" font-size="12" font-weight="650">' + esc(row.title) + "</text>";
      if (row.sub) html += '<text class="muted" x="' + (x + 146) + '" y="' + (row.y + row.h / 2 + 16) + '" text-anchor="middle" font-size="11">' + esc(row.sub) + "</text>";
    }
    html += "</g>";
    return html;
  }

  function renderTcb() {
    var svg = '<svg viewBox="0 0 940 462" role="img" aria-label="数学保证、信任基与不保证事项">';
    svg += tcbCol("guarantee", 16, "数学保证", [
      { y: 72, h: 78, fill: "var(--z-ok)", title: "无未定义行为", sub: "任意输入与线程调度" },
      { y: 164, h: 78, fill: "var(--z-spec)", title: "满足 main 契约", sub: "含契约排除的 panic" },
      { y: 256, h: 78, fill: "var(--z-antt)", title: "#[total] 终止", sub: "不 panic，且必返回" },
      { y: 348, h: 78, fill: "var(--z-src)", title: "前提", sub: "信任基正确" }
    ], tcbId === "guarantee");
    svg += tcbCol("tcb", 324, "信任基 TCB", [
      { y: 72, h: 64, fill: "var(--z-tcb)", title: "AnTT 内核与缓存", sub: "含 elaborator" },
      { y: 148, h: 64, fill: "var(--z-src)", title: "前端 Source→MIR", sub: "表层暂无形式语义" },
      { y: 224, h: 64, fill: "var(--z-logic)", title: "MIR 语义与库契约", sub: "挡住 UAF / 双重释放" },
      { y: 300, h: 64, fill: "var(--z-hw)", title: "x86-model 对齐", sub: "测试对照芯片与 6.18" },
      { y: 376, h: 52, fill: "var(--z-proof)", title: "Bazel 构建", sub: "规则、缓存、SHA-256" }
    ], tcbId === "tcb");
    svg += tcbCol("limit", 632, "明确不保证", [
      { y: 72, h: 78, fill: "var(--z-no)", title: "栈 / 堆耗尽 abort", sub: "任意调用处可栈溢出" },
      { y: 164, h: 78, fill: "var(--z-backend)", title: "时间 / 内存 / 侧信道", sub: "无相关定理" },
      { y: 256, h: 78, fill: "var(--z-mir)", title: "FFI 外部 C", sub: "契约成公理，只到 MIR" },
      { y: 348, h: 78, fill: "var(--z-proof)", title: "未证明构建", sub: "安全代码也可坏内存" }
    ], tcbId === "limit");
    svg += "</svg>";
    $("svg-tcb").innerHTML = svg;
    inspect($("insp-tcb"), TCB[tcbId]);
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
  renderRepo();
  renderContract();
  renderFlow();
  renderBoot();
  renderTcb();

  bindSvg($("svg-repo"), function (id) {
    repoId = id;
    renderRepo();
  });
  bindSvg($("svg-contract"), function (id) {
    contractId = id;
    renderContract();
  });
  bindSvg($("svg-flow"), function (id) {
    flowId = id;
    renderFlow();
  });
  bindSvg($("svg-boot"), function (id) {
    bootId = id;
    renderBoot();
  });
  bindSvg($("svg-tcb"), function (id) {
    tcbId = id;
    renderTcb();
  });
})();
