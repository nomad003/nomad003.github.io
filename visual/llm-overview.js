(function () {
  var TOC = [
    {
      id: "token",
      title: "01 分词与输入表示",
      items: [
        { id: "fig-tok", title: "文本到张量" }
      ]
    },
    {
      id: "arch",
      title: "02 Transformer 架构",
      items: [
        { id: "fig-dec", title: "残差流全景" },
        { id: "fig-evo", title: "KV 压缩与稀疏 MoE" }
      ]
    },
    {
      id: "infer",
      title: "03 推理全流程",
      items: [
        { id: "fig-pd", title: "Prefill vs Decode" },
        { id: "fig-kv", title: "KV 分页与采样" }
      ]
    },
    {
      id: "train",
      title: "04 预训练与后训练",
      items: [
        { id: "fig-stage", title: "三阶段能力跃迁" },
        { id: "fig-rl", title: "PPO / DPO / GRPO" }
      ]
    }
  ];

  var TOK = {
    text: {
      title: "原始文本",
      tag: "输入",
      shape: "字符串，尚未进入模型",
      body: "用户或语料里的汉字、英文、数字和空白。模型不直接读字符，下一步必须先切成词表里的编号。",
      note: "同一句话，中文和英文切出来的 token 数通常不同，后面的序列长度 T 也跟着变。"
    },
    bpe: {
      title: "Byte-level BPE Tokenizer",
      tag: "子词切分",
      shape: "Token IDs  [B, T]",
      body: "先落到 UTF-8 字节，再按 BPE 合并表把常见片段收成子词。输出是整数编号，形状是 batch × 序列长度。",
      note: "词表越大，常见词越容易整段命中，Embedding 表也越大。生僻字和损坏字节走 byte fallback，不会直接变成未知符。"
    },
    emb: {
      title: "Embedding Table Lookup",
      tag: "查表",
      shape: "[B, T]  →  [B, T, d]",
      body: "每个 Token ID 取出一行长度为 d 的向量。这一步没有注意力，只是把离散编号换成连续表示。",
      note: "参数量约等于 V × d。词表从 32k 扩到 128k，表会变大，同样文本的 T 往往会变短。"
    },
    pos: {
      title: "位置编码注入",
      tag: "顺序信息",
      shape: "绝对位置：输入端 [B, T, d]；RoPE：每层 Q/K",
      body: "自注意力本身不区分先后。位置编码把「第几个位置」写进表示，因果掩码再挡住未来 token。",
      note: "绝对位置编码把位置向量加在 Embedding 上。RoPE 不改输入残差，而是在每层把 Q 和 K 按位置旋转。"
    }
  };

  var DEC = {
    x: {
      title: "Residual Stream x",
      tag: "主干",
      shape: "[B, T, d]",
      body: "每一层都从这条残差流读入，算完再加回去。注意力和前馈网络改的是增量，不是另起一条表示。",
      note: "反向传播时梯度也沿残差捷径走，深层网络才训得动。"
    },
    n1: {
      title: "Pre-RMSNorm",
      tag: "注意力前",
      shape: "[B, T, d]  →  [B, T, d]",
      body: "先按均方根把每个 token 的向量尺度拉齐，再送进 Attention。归一化放在子层前面，残差加在后面。",
      note: "RMSNorm 不算均值，只除以均方根再乘可学习增益。"
    },
    attn: {
      title: "Masked Attention",
      tag: "Q / K / V + RoPE + QK-Norm",
      shape: "Q,K,V 来自 x；输出仍是 [B, T, d]",
      body: "每个位置用自己的 Q 去对可见位置的 K 打分，再加权汇总 V。因果掩码挡住未来。RoPE 旋转 Q/K；部分模型再对 Q/K 做 QK-Norm。",
      note: "这一步让 token 互相看见。KV Cache 存的就是这里算过的 K 和 V。"
    },
    add1: {
      title: "+ x",
      tag: "残差相加",
      shape: "[B, T, d]",
      body: "Attention 的输出加回进入本层之前的 x，残差流继续往下走。",
      note: "没有这条加法，深层堆叠时信息和梯度都更容易衰减。"
    },
    n2: {
      title: "Pre-RMSNorm",
      tag: "前馈前",
      shape: "[B, T, d]",
      body: "第二次归一化，准备进入 FFN 或 MoE。每个位置独立处理，不再看其他 token。",
      note: "和注意力前的 RMSNorm 是两套参数。"
    },
    ffn: {
      title: "SwiGLU FFN / MoE",
      tag: "逐位置变换",
      shape: "d  →  中间宽度  →  d",
      body: "Dense 模型用 SwiGLU：一路门控、一路值，相乘后再投回 d。MoE 先由 Router 选出 Top-K 专家，只激活其中少数 FFN。",
      note: "参数量可以靠专家数做大，每个 token 实际算力仍由 Top-K 决定。"
    },
    add2: {
      title: "+ x",
      tag: "残差相加",
      shape: "[B, T, d]",
      body: "FFN / MoE 的输出再次加回残差流，一层结束。",
      note: "下一层读到的是更新后的 x。"
    },
    layers: {
      title: "× N Layers",
      tag: "堆叠",
      shape: "同一套残差流重复 N 次",
      body: "上面的 Attention 块和 FFN 块按层重复。浅层更偏局部搭配，深层更偏任务相关的组合。",
      note: "层数增加时，KV Cache 也按层各存一份。"
    },
    nfinal: {
      title: "Final RMSNorm",
      tag: "输出前",
      shape: "[B, T, d]",
      body: "最后一层之后再做一次 RMSNorm，把残差流交给 LM Head。",
      note: "有的实现把这步算进输出头前面的固定位置。"
    },
    head: {
      title: "LM Head",
      tag: "投到词表",
      shape: "[B, T, d]  →  [B, T, V]",
      body: "用线性层把每个位置的 d 维向量投到词表大小 V，得到每个候选 token 的未归一化分数。",
      note: "许多模型让 LM Head 与输入 Embedding 共享权重。"
    },
    logits: {
      title: "Logits",
      tag: "采样入口",
      shape: "[B, T, V]",
      body: "训练时对目标 token 做交叉熵。推理时通常只取最后一个位置的 Logits，再经温度和 Top-k / Top-p 采样。",
      note: "V 是词表大小，不是隐藏维度 d。"
    }
  };

  var EVO = {
    mha: {
      title: "MHA",
      tag: "每头一份 KV",
      shape: "KV heads = Q heads",
      body: "每个 Query 头都有自己的 Key 和 Value。表达力完整，KV Cache 也按头数线性涨。",
      note: "GPT-2 / GPT-3 走这条。长上下文时，Cache 体积往往先顶满显存。"
    },
    gqa: {
      title: "GQA",
      tag: "分组共享 KV",
      shape: "KV heads < Q heads",
      body: "多个 Query 头共用一组 Key / Value。LLaMA 2 70B、LLaMA 3、Qwen2 一类模型用它缩小 Cache。",
      note: "MQA 是 GQA 的极端：全部 Query 头共用一份 KV。"
    },
    mla: {
      title: "MLA",
      tag: "低秩压缩 KV",
      shape: "Cache 存压缩潜变量",
      body: "把 KV 压进更低维的潜变量再缓存，用的时候再展开。DeepSeek-V2 / V3 用它继续砍 Cache。",
      note: "压缩换的是额外投影和实现复杂度，不是把注意力本身删掉。"
    },
    dense: {
      title: "Dense SwiGLU",
      tag: "每个 token 走同一套 FFN",
      shape: "全部中间宽度都参与计算",
      body: "每个位置都经过同一组升维、门控和降维。实现直接，算力和参数绑在一起涨。",
      note: "LLaMA、Qwen 的稠密型号走这条。"
    },
    moe: {
      title: "Sparse MoE",
      tag: "Router + Top-K Experts",
      shape: "每 token 只激活 K 个专家",
      body: "Router 给专家打分，选出 Top-K。总参数量可以很大，单 token 计算量接近 K 个专家 FFN。",
      note: "要处理负载不均和专家并行的 all-to-all。路由不稳时，少数专家会被打满。"
    }
  };

  var PD = {
    prefill: {
      title: "Prefill",
      tag: "Compute-bound · TTFT",
      shape: "一次吃进整段 Prompt，形状约 [B, T_prompt, d]",
      body: "整段提示词并行做矩阵乘，各层一次性写出 KV Cache，并产出第一个生成 token。用户感到的首字延迟主要落在这里。",
      note: "序列越长，Prefill 的注意力计算越重。它更吃算力，不太像 Decode 那样被历史 Cache 的搬运卡住。"
    },
    decode: {
      title: "Decode",
      tag: "Memory-Bandwidth-bound · TPOT / ITL",
      shape: "每步新 token 的 Q 约 [B, 1, d]，却要读全量历史 KV",
      body: "自回归每步只算 1 个新位置。Q 很短，但每层都要从 HBM 搬出到目前为止的全部 K/V。步间间隔就是 TPOT / ITL。",
      note: "生成 200 个 token，通常是 1 次 Prefill 加约 199 次 Decode。Cache 越大，Decode 越容易卡在带宽上。"
    }
  };

  var KV = {
    contig: {
      title: "连续显存预分配",
      tag: "内部碎片",
      shape: "按最大长度预留一整段 KV",
      body: "请求一开始就按上限把连续显存划走。实际生成远短于上限时，尾部空着，别的请求也用不了。",
      note: "实现简单，并发一高，浪费的是整段预留，不是几个字节的对齐。"
    },
    paged: {
      title: "PagedAttention",
      tag: "逻辑块 → 物理块",
      shape: "Block Table 把逻辑页映射到非连续物理 KV Block",
      body: "序列按固定长度切成逻辑块，物理块可以散落在显存各处。需要时再分配，用完回收。",
      note: "相同前缀可以指向同一批物理块，这就是 Prefix Caching 能共享的原因。"
    },
    logits: {
      title: "Logits",
      tag: "采样第 1 步",
      shape: "最后一个位置 [V]",
      body: "LM Head 给出词表上每个候选的分数。此时还不是概率。",
      note: "Decode 每步只对当前最后一个位置做这件事。"
    },
    temp: {
      title: "Temperature",
      tag: "采样第 2 步",
      shape: "logits / T",
      body: "温度大于 1 把分布抹平，小于 1 把高峰削尖。T 接近 0 时接近贪心。",
      note: "温度不改排序，只改相对差距。"
    },
    topp: {
      title: "Top-k / Top-p",
      tag: "采样第 3 步",
      shape: "截断候选集",
      body: "Top-k 只留分数最高的 k 个。Top-p 按概率从高到低累加，留到质量和超过 p。两者可以叠用。",
      note: "截断是为了挡住长尾里的低质量 token。"
    },
    sample: {
      title: "Sample Next Token",
      tag: "采样第 4 步",
      shape: "抽出 1 个 Token ID，写回序列",
      body: "在剩余分布上抽样，得到下一个编号，再进入下一步 Decode。",
      note: "抽到的 token 会成为下一步的输入，并追加进 KV Cache。"
    }
  };

  var STAGE = {
    pre: {
      title: "Pre-training",
      tag: "基座模型 Base",
      shape: "海量语料 · Next-Token Prediction",
      body: "数据是网页、书籍、代码等未标注文本。目标是给定前文预测下一个 token，损失是交叉熵。产出只会续写的基座。",
      note: "算力通常占全流程绝大部分。常见失败是事实记混、不会停、把问题继续写长。"
    },
    sft: {
      title: "SFT",
      tag: "指令微调",
      shape: "指令 → 回答 示范对",
      body: "用写好的对话或解题示范继续做语言模型训练。损失仍是 next-token，只是分布换成「按指令作答」。",
      note: "算力远小于预训练。失败模式是格式学会了，示范里的错误和口癖也被模仿进去。"
    },
    rl: {
      title: "Preference / Reasoning RL",
      tag: "对齐与长思考",
      shape: "偏好对，或可验证对错",
      body: "偏好对齐比较两种答法；推理强化学习用规则或测试给终点奖励。目标从「像示范」变成「提高被选中或被核对通过的概率」。",
      note: "算力看采样次数。失败模式包括奖励黑客、长度膨胀，以及只会套固定思考套话。"
    }
  };

  var RL = {
    ppo: {
      title: "PPO-RLHF",
      tag: "4 个模型",
      shape: "Policy + Reference + Reward Model + Critic",
      body: "策略生成回答，奖励模型打分，Critic 估价值，参考模型提供 KL 约束。PPO 截断限制每步更新幅度。",
      note: "显存和调度最重：采样、打分、价值估计要同时在场。奖励模型也可能被钻空子。"
    },
    dpo: {
      title: "DPO",
      tag: "Policy + Reference",
      shape: "(chosen, rejected) 偏好对",
      body: "不单独训练奖励模型和 Critic。直接在成对偏好上做闭式优化，让 chosen 相对 rejected 更可能出现，同时拉住参考模型。",
      note: "实现比 PPO 短。上限受偏好对质量和覆盖面限制，没有在线探索。"
    },
    grpo: {
      title: "GRPO",
      tag: "组内相对优势",
      shape: "同一 Prompt 采样 G 条回答",
      body: "一组回答用规则或可验证奖励打分，再按组内均值和标准差归一化，得到相对优势。不训练独立 Critic。",
      note: "适合数学、代码这类能自动核对的任务。一组里如果全对或全错，相对信号会变弱。"
    }
  };

  var tokId = "bpe";
  var peId = "rope";
  var decId = "attn";
  var evoId = "gqa";
  var pdId = "prefill";
  var kvId = "paged";
  var stageId = "sft";
  var rlId = "grpo";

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
    var title = "01 分词与输入表示";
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
    var current = "token";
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

  function tokInspect() {
    if (tokId !== "pos") return TOK[tokId];
    if (peId === "abs") {
      return {
        title: "绝对位置编码",
        tag: "加在输入端",
        shape: "x = Emb(id) + PE(pos)    [B, T, d]",
        body: "位置向量与词向量相加后进入第一层。GPT-2 用可学习绝对位置；原始 Transformer 用正弦位置。",
        note: "实现直接。超出训练长度时，没见过的位置编号不好外推。"
      };
    }
    return {
      title: "RoPE",
      tag: "每层旋转 Q/K",
      shape: "输入端不加位置向量；Attention 内旋转 Q 与 K",
      body: "残差流仍是 Embedding 查出的向量。每一层把 Q、K 按位置做二维旋转，点积里自然带上相对位置。",
      note: "LLaMA、Qwen 走这条。位置信息不占用输入端的一次加法，但每层 Attention 都要做旋转。"
    };
  }

  function renderTok() {
    var on = function (id) { return tokId === id; };
    var dim = function (id) { return tokId !== id; };
    var live = function (ids) { return ids.indexOf(tokId) !== -1; };
    var svg = '<svg viewBox="0 0 920 430" role="img" aria-label="文本到张量流向图">';
    svg += defs("m-tok");
    svg += node("text", 20, 28, 190, 78, "var(--z-text)", "原始文本", "汉字 / 英文 / 字节", on("text"), dim("text"));
    svg += edge("M210 67 L248 67", "m-tok", live(["text", "bpe"]), !live(["text", "bpe"]));
    svg += node("bpe", 252, 28, 210, 78, "var(--z-tok)", "Byte-level BPE", "子词切分 + Token IDs", on("bpe"), dim("bpe"));
    svg += edge("M462 67 L500 67", "m-tok", live(["bpe", "emb"]), !live(["bpe", "emb"]));
    svg += node("emb", 504, 28, 196, 78, "var(--z-emb)", "Embedding Lookup", "[B, T] → [B, T, d]", on("emb"), dim("emb"));
    svg += edge("M700 67 L738 67", "m-tok", live(["emb", "pos"]), !live(["emb", "pos"]));
    svg += node("pos", 742, 28, 158, 78, "var(--z-pos)", "位置编码注入", peId === "rope" ? "RoPE 在 Q/K" : "绝对位置相加", on("pos"), dim("pos"));

    svg += '<rect x="20" y="128" width="880" height="92" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += label(36, 150, "示意切分，编号只表示流程，不对应某一家词表", "start");
    var chips = [
      { t: "Prefill", id: "tok-a" },
      { t: "写入", id: "tok-b" },
      { t: "KV", id: "tok-c" },
      { t: "Cache", id: "tok-d" }
    ];
    for (var i = 0; i < chips.length; i++) {
      var cx = 40 + i * 150;
      svg += '<rect x="' + cx + '" y="164" width="132" height="40" rx="8" fill="var(--z-tok)" stroke="var(--node-stroke)"></rect>';
      svg += '<text x="' + (cx + 66) + '" y="189" text-anchor="middle" font-size="13" font-weight="650">' + esc(chips[i].t) + "</text>";
    }
    svg += label(700, 189, "Token IDs  [B, T]", "start");

    if (peId === "abs") {
      svg += '<rect class="wall-amber" x="20" y="240" width="880" height="168" rx="12"></rect>';
      svg += '<text x="40" y="268" font-size="13" font-weight="700">绝对位置编码 · 加在输入端</text>';
      svg += node("emb", 48, 292, 200, 88, "var(--z-emb)", "Token Embedding", "[B, T, d]", on("emb") || on("pos"), false);
      svg += label(268, 340, "+", "middle");
      svg += node("pos", 292, 292, 200, 88, "var(--z-pos)", "Position Embedding", "PE(0) … PE(T-1)", on("pos"), dim("pos"));
      svg += edge("M492 336 L540 336", "m-tok", on("pos") || on("emb"), false);
      svg += node("pos", 544, 292, 320, 88, "var(--z-text)", "送入第 1 层残差流", "x 已带位置  [B, T, d]", on("pos"), dim("pos"));
    } else {
      svg += '<rect class="wall-amber" x="20" y="240" width="880" height="168" rx="12"></rect>';
      svg += '<text x="40" y="268" font-size="13" font-weight="700">RoPE · 在每层 Attention 的 Q/K 上旋转</text>';
      svg += node("emb", 48, 292, 200, 88, "var(--z-emb)", "Token Embedding", "输入端不加 PE", on("emb"), false);
      svg += edge("M248 336 L292 336", "m-tok", on("pos") || on("emb"), false);
      svg += node("pos", 296, 292, 250, 88, "var(--z-attn)", "每层 Q / K 旋转", "按位置角 θ 旋转二维对", on("pos"), dim("pos"));
      svg += edge("M546 336 L590 336", "m-tok", on("pos"), false);
      svg += node("pos", 594, 292, 270, 88, "var(--z-pos)", "相对位置进入点积", "V 通常不旋转", on("pos"), dim("pos"));
    }
    svg += "</svg>";
    $("svg-tok").innerHTML = svg;
    inspect($("insp-tok"), tokInspect());
    setSelected(document.querySelectorAll("[data-pe]"), "data-pe", peId);
  }

  function renderDec() {
    var on = function (id) { return decId === id; };
    var dim = function (id) { return decId !== id; };
    var live = function (ids) { return ids.indexOf(decId) !== -1; };
    var skip1 = live(["x", "n1", "attn", "add1"]);
    var skip2 = live(["add1", "n2", "ffn", "add2"]);
    var svg = '<svg viewBox="0 0 900 720" role="img" aria-label="Decoder-Only 残差流全景图">';
    svg += defs("m-dec");
    svg += node("x", 70, 18, 760, 52, "var(--z-res)", "输入残差流 x", "[B, T, d]  来自 Embedding 与位置编码", on("x"), dim("x"));
    svg += edge("M450 70 L450 98", "m-dec", live(["x", "n1"]), !live(["x", "n1"]));

    svg += '<rect x="54" y="102" width="792" height="168" rx="14" fill="var(--z-attn)" opacity="0.28"></rect>';
    svg += '<text x="70" y="124" font-size="12" font-weight="700">Attention 子层</text>';
    svg += node("n1", 70, 140, 200, 72, "var(--z-norm)", "Pre-RMSNorm", "注意力前", on("n1"), dim("n1"));
    svg += edge("M270 176 L304 176", "m-dec", live(["n1", "attn"]), !live(["n1", "attn"]));
    svg += node("attn", 308, 132, 292, 88, "var(--z-attn)", "Masked Attention", "Q/K/V + RoPE + QK-Norm", on("attn"), dim("attn"));
    svg += edge("M600 176 L634 176", "m-dec", live(["attn", "add1"]), !live(["attn", "add1"]));
    svg += node("add1", 638, 140, 188, 72, "var(--z-res)", "+ x", "残差相加", on("add1"), dim("add1"));
    svg += '<path class="stream' + (skip1 ? " is-on" : " is-dim") + '" d="M70 176 C36 176, 36 248, 70 248 L732 248 L732 212" marker-end="url(#m-dec)"></path>';
    svg += label(400, 242, "Residual Stream 捷径");

    svg += edge("M450 270 L450 298", "m-dec", live(["add1", "n2"]), !live(["add1", "n2"]));
    svg += '<rect x="54" y="302" width="792" height="168" rx="14" fill="var(--z-ffn)" opacity="0.28"></rect>';
    svg += '<text x="70" y="324" font-size="12" font-weight="700">FFN / MoE 子层</text>';
    svg += node("n2", 70, 340, 200, 72, "var(--z-norm)", "Pre-RMSNorm", "前馈前", on("n2"), dim("n2"));
    svg += edge("M270 376 L304 376", "m-dec", live(["n2", "ffn"]), !live(["n2", "ffn"]));
    svg += node("ffn", 308, 332, 292, 88, "var(--z-ffn)", "SwiGLU FFN / MoE", "逐位置，或 Router + Top-K", on("ffn"), dim("ffn"));
    svg += edge("M600 376 L634 376", "m-dec", live(["ffn", "add2"]), !live(["ffn", "add2"]));
    svg += node("add2", 638, 340, 188, 72, "var(--z-res)", "+ x", "残差相加", on("add2"), dim("add2"));
    svg += '<path class="stream' + (skip2 ? " is-on" : " is-dim") + '" d="M70 376 C36 376, 36 448, 70 448 L732 448 L732 412" marker-end="url(#m-dec)"></path>';
    svg += label(400, 442, "Residual Stream 捷径");

    svg += edge("M450 470 L450 498", "m-dec", live(["add2", "layers"]), !live(["add2", "layers"]));
    svg += node("layers", 70, 502, 760, 52, "var(--z-head)", "× N Layers", "同一套 Attention 块 + FFN 块重复", on("layers"), dim("layers"));
    svg += edge("M450 554 L450 582", "m-dec", live(["layers", "nfinal"]), !live(["layers", "nfinal"]));
    svg += node("nfinal", 70, 586, 230, 64, "var(--z-norm)", "Final RMSNorm", "[B, T, d]", on("nfinal"), dim("nfinal"));
    svg += edge("M300 618 L334 618", "m-dec", live(["nfinal", "head"]), !live(["nfinal", "head"]));
    svg += node("head", 338, 586, 230, 64, "var(--z-attn)", "LM Head", "d → V", on("head"), dim("head"));
    svg += edge("M568 618 L602 618", "m-dec", live(["head", "logits"]), !live(["head", "logits"]));
    svg += node("logits", 606, 586, 224, 64, "var(--z-text)", "Logits", "[B, T, V]", on("logits"), dim("logits"));
    svg += label(450, 686, "点任一块，高亮它在残差流上的读写路径");
    svg += "</svg>";
    $("svg-dec").innerHTML = svg;
    inspect($("insp-dec"), DEC[decId]);
  }

  function evoCol(id, x, y, w, h, title, rows, on) {
    var html = '<g class="col node' + (on ? " is-on" : "") + '" data-id="' + id + '" tabindex="0" role="button" aria-pressed="' + (on ? "true" : "false") + '">';
    html += '<rect class="frame hit" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14" fill="var(--surface)"></rect>';
    html += '<text x="' + (x + w / 2) + '" y="' + (y + 28) + '" text-anchor="middle" font-size="14" font-weight="700">' + esc(title) + "</text>";
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      html += '<rect x="' + (x + 16) + '" y="' + (y + row.dy) + '" width="' + (w - 32) + '" height="' + row.h + '" rx="8" fill="' + row.fill + '" stroke="var(--node-stroke)"></rect>';
      html += '<text x="' + (x + w / 2) + '" y="' + (y + row.dy + row.h / 2 + (row.sub ? -2 : 5)) + '" text-anchor="middle" font-size="12" font-weight="650">' + esc(row.title) + "</text>";
      if (row.sub) html += '<text class="muted" x="' + (x + w / 2) + '" y="' + (y + row.dy + row.h / 2 + 14) + '" text-anchor="middle" font-size="10">' + esc(row.sub) + "</text>";
    }
    html += "</g>";
    return html;
  }

  function renderEvo() {
    var svg = '<svg viewBox="0 0 960 540" role="img" aria-label="KV 压缩与稀疏 MoE 对比">';
    svg += '<text x="24" y="28" font-size="13" font-weight="700">Attention KV 结构</text>';
    svg += evoCol("mha", 16, 44, 200, 250, "MHA", [
      { dy: 48, h: 52, fill: "var(--z-attn)", title: "Q heads", sub: "每头独立" },
      { dy: 112, h: 52, fill: "var(--z-cache)", title: "K / V heads", sub: "与 Q 头数相同" },
      { dy: 176, h: 52, fill: "var(--z-res)", title: "KV Cache", sub: "体积最大" }
    ], evoId === "mha");
    svg += evoCol("gqa", 228, 44, 200, 250, "GQA", [
      { dy: 48, h: 52, fill: "var(--z-attn)", title: "Q heads", sub: "仍然很多" },
      { dy: 112, h: 52, fill: "var(--z-cache)", title: "共享 KV 组", sub: "多 Q 头共用" },
      { dy: 176, h: 52, fill: "var(--z-res)", title: "KV Cache", sub: "按组缩小" }
    ], evoId === "gqa");
    svg += evoCol("mla", 440, 44, 200, 250, "MLA", [
      { dy: 48, h: 52, fill: "var(--z-attn)", title: "压缩投影", sub: "写入潜变量" },
      { dy: 112, h: 52, fill: "var(--z-cache)", title: "低秩 Cache", sub: "不存完整 KV" },
      { dy: 176, h: 52, fill: "var(--z-res)", title: "用时展开", sub: "再参与注意力" }
    ], evoId === "mla");

    svg += '<text x="668" y="28" font-size="13" font-weight="700">FFN 结构</text>';
    svg += evoCol("dense", 656, 44, 140, 250, "Dense", [
      { dy: 48, h: 52, fill: "var(--z-ffn)", title: "SwiGLU", sub: "全宽计算" },
      { dy: 112, h: 52, fill: "var(--z-norm)", title: "每 token", sub: "同一套权重" },
      { dy: 176, h: 52, fill: "var(--z-res)", title: "参数 = 算力", sub: "一起涨" }
    ], evoId === "dense");
    svg += evoCol("moe", 808, 44, 136, 250, "MoE", [
      { dy: 48, h: 52, fill: "var(--z-ffn)", title: "Router", sub: "给专家打分" },
      { dy: 112, h: 52, fill: "var(--z-attn)", title: "Top-K", sub: "只跑少数专家" },
      { dy: 176, h: 52, fill: "var(--z-res)", title: "参数稀疏", sub: "算力看 K" }
    ], evoId === "moe");

    svg += '<rect x="16" y="316" width="928" height="204" rx="14" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="36" y="346" font-size="13" font-weight="700">对照时看这两件事</text>';
    svg += label(36, 374, "KV 结构改的是「历史要存多少、怎么读」。MHA 最完整，GQA 共享，MLA 再压缩。", "start");
    svg += label(36, 400, "FFN 结构改的是「每个 token 激活多少参数」。Dense 全走，MoE 按 Router 选 Top-K。", "start");
    svg += label(36, 426, "这两处都不改变 Decoder-Only 残差流的外形，只换子层内部的存取和计算。", "start");
    svg += label(36, 452, "点上方任一列，检查器给出该路线的张量含义和工程代价。", "start");
    svg += label(36, 478, "逐矩阵的维度推导不在本图展开，见架构与矩阵数据流。", "start");
    svg += "</svg>";
    $("svg-evo").innerHTML = svg;
    inspect($("insp-evo"), EVO[evoId]);
  }

  function renderPd() {
    var preOn = pdId === "prefill";
    var decOn = pdId === "decode";
    var svg = '<svg viewBox="0 0 940 500" role="img" aria-label="Prefill 与 Decode 双阶段瓶颈对比">';
    svg += defs("m-pd");
    svg += '<g class="node' + (preOn ? " is-on" : "") + '" data-id="prefill" tabindex="0" role="button" aria-pressed="' + (preOn ? "true" : "false") + '">';
    svg += '<rect class="hit" x="16" y="16" width="444" height="468" rx="14" fill="var(--surface)"></rect>';
    svg += '<text x="36" y="46" font-size="16" font-weight="700">Prefill 阶段</text>';
    svg += label(36, 68, "整段 Prompt 并行  ·  Compute-bound  ·  TTFT", "start");
    svg += '<rect x="40" y="88" width="396" height="64" rx="10" fill="var(--z-prefill)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="238" y="116" text-anchor="middle" font-size="13" font-weight="650">Prompt tokens  [B, T_p]</text>';
    svg += '<text class="muted" x="238" y="136" text-anchor="middle" font-size="11">一次送进全部位置</text>';
    svg += edge("M238 152 L238 180", "m-pd", preOn, !preOn);
    svg += '<rect x="40" y="184" width="396" height="72" rx="10" fill="var(--z-attn)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="238" y="214" text-anchor="middle" font-size="13" font-weight="650">各层并行矩阵乘</text>';
    svg += '<text class="muted" x="238" y="234" text-anchor="middle" font-size="11">Attention + FFN，位置之间可并行</text>';
    svg += edge("M238 256 L238 284", "m-pd", preOn, !preOn);
    svg += '<rect x="40" y="288" width="188" height="80" rx="10" fill="var(--z-cache)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="134" y="322" text-anchor="middle" font-size="13" font-weight="650">写入 KV Cache</text>';
    svg += '<text class="muted" x="134" y="342" text-anchor="middle" font-size="11">各层一次性写完</text>';
    svg += '<rect x="248" y="288" width="188" height="80" rx="10" fill="var(--z-text)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="342" y="322" text-anchor="middle" font-size="13" font-weight="650">首个生成 token</text>';
    svg += '<text class="muted" x="342" y="342" text-anchor="middle" font-size="11">决定 TTFT</text>';
    svg += '<rect x="40" y="388" width="396" height="72" rx="10" fill="var(--z-norm)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="238" y="418" text-anchor="middle" font-size="13" font-weight="650">瓶颈在算力</text>';
    svg += '<text class="muted" x="238" y="438" text-anchor="middle" font-size="11">长 Prompt 把矩阵乘做大</text>';
    svg += "</g>";

    svg += '<g class="node' + (decOn ? " is-on" : "") + '" data-id="decode" tabindex="0" role="button" aria-pressed="' + (decOn ? "true" : "false") + '">';
    svg += '<rect class="hit" x="480" y="16" width="444" height="468" rx="14" fill="var(--surface)"></rect>';
    svg += '<text x="500" y="46" font-size="16" font-weight="700">Decode 阶段</text>';
    svg += label(500, 68, "每步 1 个新 token  ·  Bandwidth-bound  ·  TPOT", "start");
    svg += '<rect x="504" y="88" width="396" height="64" rx="10" fill="var(--z-decode)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="702" y="116" text-anchor="middle" font-size="13" font-weight="650">上一步 token  [B, 1]</text>';
    svg += '<text class="muted" x="702" y="136" text-anchor="middle" font-size="11">只为新位置算 Q</text>';
    svg += edge("M702 152 L702 180", "m-pd", decOn, !decOn);
    svg += '<rect x="504" y="184" width="396" height="72" rx="10" fill="var(--z-attn)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="702" y="214" text-anchor="middle" font-size="13" font-weight="650">Q 对全量历史 KV</text>';
    svg += '<text class="muted" x="702" y="234" text-anchor="middle" font-size="11">计算短，读 Cache 长</text>';
    svg += edge("M702 256 L702 284", "m-pd", decOn, !decOn);
    svg += '<rect x="504" y="288" width="188" height="80" rx="10" fill="var(--z-cache)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="598" y="322" text-anchor="middle" font-size="13" font-weight="650">从 HBM 搬 KV</text>';
    svg += '<text class="muted" x="598" y="342" text-anchor="middle" font-size="11">长度随步数涨</text>';
    svg += '<rect x="712" y="288" width="188" height="80" rx="10" fill="var(--z-text)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="806" y="322" text-anchor="middle" font-size="13" font-weight="650">采样下一个 token</text>';
    svg += '<text class="muted" x="806" y="342" text-anchor="middle" font-size="11">自回归循环</text>';
    svg += '<rect x="504" y="388" width="396" height="72" rx="10" fill="var(--z-norm)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="702" y="418" text-anchor="middle" font-size="13" font-weight="650">瓶颈在显存带宽</text>';
    svg += '<text class="muted" x="702" y="438" text-anchor="middle" font-size="11">决定 TPOT / ITL</text>';
    svg += "</g></svg>";
    $("svg-pd").innerHTML = svg;
    inspect($("insp-pd"), PD[pdId]);
  }

  function renderKv() {
    var on = function (id) { return kvId === id; };
    var dim = function (id) { return kvId !== id; };
    var sampleLive = ["logits", "temp", "topp", "sample"].indexOf(kvId) !== -1;
    var svg = '<svg viewBox="0 0 940 620" role="img" aria-label="KV Cache 分页管理与采样管线">';
    svg += defs("m-kv");
    svg += '<text x="24" y="28" font-size="13" font-weight="700">KV Cache 怎么占显存</text>';

    svg += '<g class="node' + (on("contig") ? " is-on" : "") + '" data-id="contig" tabindex="0" role="button">';
    svg += '<rect class="hit" x="16" y="44" width="444" height="230" rx="14" fill="var(--surface)"></rect>';
    svg += '<text x="36" y="72" font-size="14" font-weight="700">传统连续预分配</text>';
    svg += label(36, 92, "按最大长度一次划走", "start");
    svg += '<rect x="40" y="112" width="70" height="48" rx="6" fill="var(--z-cache)" stroke="var(--node-stroke)"></rect>';
    svg += '<rect x="114" y="112" width="70" height="48" rx="6" fill="var(--z-cache)" stroke="var(--node-stroke)"></rect>';
    svg += '<rect x="188" y="112" width="70" height="48" rx="6" fill="var(--z-cache)" stroke="var(--node-stroke)"></rect>';
    svg += '<rect x="262" y="112" width="70" height="48" rx="6" fill="var(--z-norm)" stroke="var(--node-stroke)"></rect>';
    svg += '<rect x="336" y="112" width="96" height="48" rx="6" fill="var(--z-norm)" stroke="var(--node-stroke)"></rect>';
    svg += label(145, 180, "已写入 KV");
    svg += label(360, 180, "预留未用 · 内部碎片");
    svg += '<rect x="40" y="196" width="392" height="56" rx="8" fill="var(--z-prefill)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="236" y="230" text-anchor="middle" font-size="12" font-weight="650">请求 B 无法插入这段空洞</text>';
    svg += "</g>";

    svg += '<g class="node' + (on("paged") ? " is-on" : "") + '" data-id="paged" tabindex="0" role="button">';
    svg += '<rect class="hit" x="480" y="44" width="444" height="230" rx="14" fill="var(--surface)"></rect>';
    svg += '<text x="500" y="72" font-size="14" font-weight="700">PagedAttention</text>';
    svg += label(500, 92, "逻辑块 → Block Table → 非连续物理块", "start");
    svg += '<rect x="500" y="108" width="88" height="40" rx="6" fill="var(--z-page)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="544" y="133" text-anchor="middle" font-size="11" font-weight="650">逻辑块 0</text>';
    svg += '<rect x="596" y="108" width="88" height="40" rx="6" fill="var(--z-page)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="640" y="133" text-anchor="middle" font-size="11" font-weight="650">逻辑块 1</text>';
    svg += '<rect x="692" y="108" width="88" height="40" rx="6" fill="var(--z-page)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="736" y="133" text-anchor="middle" font-size="11" font-weight="650">逻辑块 2</text>';
    svg += edge("M640 148 L640 168", "m-kv", on("paged"), false);
    svg += '<rect x="560" y="172" width="160" height="36" rx="6" fill="var(--z-cache)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="640" y="195" text-anchor="middle" font-size="12" font-weight="650">Block Table</text>';
    svg += '<rect x="500" y="220" width="70" height="36" rx="6" fill="var(--z-decode)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="535" y="243" text-anchor="middle" font-size="11">物理 7</text>';
    svg += '<rect x="580" y="220" width="70" height="36" rx="6" fill="var(--z-decode)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="615" y="243" text-anchor="middle" font-size="11">物理 2</text>';
    svg += '<rect x="660" y="220" width="70" height="36" rx="6" fill="var(--z-decode)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="695" y="243" text-anchor="middle" font-size="11">物理 9</text>';
    svg += '<rect x="740" y="220" width="160" height="36" rx="6" fill="var(--z-res)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="820" y="243" text-anchor="middle" font-size="11">Prefix 可共享</text>';
    svg += "</g>";

    svg += '<line class="lane" x1="24" y1="296" x2="916" y2="296"></line>';
    svg += '<text x="24" y="324" font-size="13" font-weight="700">Sampling Pipeline</text>';
    svg += node("logits", 24, 348, 180, 78, "var(--z-sample)", "Logits", "[V] 未归一化分数", on("logits"), dim("logits") && !sampleLive);
    svg += edge("M204 387 L244 387", "m-kv", sampleLive, !sampleLive);
    svg += node("temp", 248, 348, 180, 78, "var(--z-text)", "Temperature", "logits / T", on("temp"), dim("temp") && !sampleLive);
    svg += edge("M428 387 L468 387", "m-kv", sampleLive, !sampleLive);
    svg += node("topp", 472, 348, 200, 78, "var(--z-attn)", "Top-k / Top-p", "截断候选集", on("topp"), dim("topp") && !sampleLive);
    svg += edge("M672 387 L712 387", "m-kv", sampleLive, !sampleLive);
    svg += node("sample", 716, 348, 200, 78, "var(--z-decode)", "Sample Next Token", "写回序列并 Decode", on("sample"), dim("sample") && !sampleLive);

    svg += '<rect x="24" y="452" width="892" height="144" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="44" y="480" font-size="13" font-weight="700">两段如何接上</text>';
    svg += label(44, 508, "Prefill 结束时 Cache 里已有 Prompt 的 K/V。Decode 每步只追加新位置。", "start");
    svg += label(44, 532, "PagedAttention 让追加按块发生，不必为每个请求预留最大长度的连续区间。", "start");
    svg += label(44, 556, "采样只消费当前步的 Logits。抽出的 token 成为下一步输入。", "start");
    svg += label(44, 580, "点上半的分配方式，或下半的采样步骤，检查器给出对应职责。", "start");
    svg += "</svg>";
    $("svg-kv").innerHTML = svg;
    inspect($("insp-kv"), KV[kvId]);
  }

  function renderStage() {
    var on = function (id) { return stageId === id; };
    var dim = function (id) { return stageId !== id; };
    var svg = '<svg viewBox="0 0 940 420" role="img" aria-label="预训练到后训练的三阶段能力跃迁">';
    svg += defs("m-stage");
    svg += node("pre", 24, 36, 270, 120, "var(--z-pre)", "Pre-training", "海量语料 + NTP → Base", on("pre"), dim("pre"));
    svg += edge("M294 96 L338 96", "m-stage", stageId === "pre" || stageId === "sft", false);
    svg += node("sft", 342, 36, 270, 120, "var(--z-sft)", "SFT", "指令微调 → 对话与格式", on("sft"), dim("sft"));
    svg += edge("M612 96 L656 96", "m-stage", stageId === "sft" || stageId === "rl", false);
    svg += node("rl", 660, 36, 256, 120, "var(--z-rl)", "Preference / Reasoning RL", "对齐与长思考", on("rl"), dim("rl"));

    svg += '<rect x="24" y="184" width="270" height="208" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="44" y="212" font-size="13" font-weight="700">数据</text>';
    svg += label(44, 240, "未标注文本", "start");
    svg += label(44, 264, "目标：下一个 token", "start");
    svg += label(44, 288, "产出：基座模型", "start");
    svg += label(44, 312, "失败：续写不停、事实混", "start");
    svg += label(44, 348, "算力：通常占绝大部分", "start");

    svg += '<rect x="342" y="184" width="270" height="208" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="362" y="212" font-size="13" font-weight="700">数据</text>';
    svg += label(362, 240, "指令 → 回答示范", "start");
    svg += label(362, 264, "目标：仍是 next-token", "start");
    svg += label(362, 288, "产出：会对话的助手", "start");
    svg += label(362, 312, "失败：模仿示范口癖", "start");
    svg += label(362, 348, "算力：远小于预训练", "start");

    svg += '<rect x="660" y="184" width="256" height="208" rx="12" fill="var(--surface)" stroke="var(--node-stroke)"></rect>';
    svg += '<text x="680" y="212" font-size="13" font-weight="700">数据</text>';
    svg += label(680, 240, "偏好对或可验证对错", "start");
    svg += label(680, 264, "目标：提高被选中概率", "start");
    svg += label(680, 288, "产出：对齐 / 长思考", "start");
    svg += label(680, 312, "失败：奖励黑客、套话", "start");
    svg += label(680, 348, "算力：看采样轮数", "start");
    svg += "</svg>";
    $("svg-stage").innerHTML = svg;
    inspect($("insp-stage"), STAGE[stageId]);
  }

  function rlCol(id, x, title, rows, on) {
    var html = '<g class="col node' + (on ? " is-on" : "") + '" data-id="' + id + '" tabindex="0" role="button" aria-pressed="' + (on ? "true" : "false") + '">';
    html += '<rect class="frame hit" x="' + x + '" y="16" width="292" height="500" rx="14" fill="var(--surface)"></rect>';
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

  function renderRl() {
    var svg = '<svg viewBox="0 0 940 532" role="img" aria-label="PPO-RLHF、DPO 与 GRPO 三列对比">';
    svg += rlCol("ppo", 16, "PPO-RLHF", [
      { y: 72, h: 70, fill: "var(--z-ppo)", title: "Policy", sub: "当前要更新的策略" },
      { y: 156, h: 70, fill: "var(--z-norm)", title: "Reference", sub: "KL 拉住，防止跑飞" },
      { y: 240, h: 70, fill: "var(--z-attn)", title: "Reward Model", sub: "把偏好收成标量分" },
      { y: 324, h: 70, fill: "var(--z-ffn)", title: "Critic / Value", sub: "估优势，降方差" },
      { y: 412, h: 80, fill: "var(--z-res)", title: "4 模型驻留", sub: "显存与调度最重" }
    ], rlId === "ppo");
    svg += rlCol("dpo", 324, "DPO", [
      { y: 72, h: 70, fill: "var(--z-dpo)", title: "Policy", sub: "直接吃偏好对" },
      { y: 156, h: 70, fill: "var(--z-norm)", title: "Reference", sub: "闭式目标里的对照" },
      { y: 240, h: 70, fill: "var(--z-sft)", title: "chosen / rejected", sub: "不必先训 Reward" },
      { y: 324, h: 70, fill: "var(--z-res)", title: "无 Reward / Critic", sub: "少两套模型" },
      { y: 412, h: 80, fill: "var(--z-cache)", title: "离线偏好优化", sub: "上限看数据覆盖" }
    ], rlId === "dpo");
    svg += rlCol("grpo", 632, "GRPO", [
      { y: 72, h: 70, fill: "var(--z-grpo)", title: "同一 Prompt", sub: "采样 G 条回答" },
      { y: 156, h: 70, fill: "var(--z-attn)", title: "规则 / 可验证奖励", sub: "对错可程序核对" },
      { y: 240, h: 70, fill: "var(--z-ffn)", title: "组内均值归一化", sub: "相对优势，无 Critic" },
      { y: 324, h: 70, fill: "var(--z-norm)", title: "Policy 更新", sub: "提高组内更好的轨迹" },
      { y: 412, h: 80, fill: "var(--z-res)", title: "适合数学 / 代码", sub: "全对或全错时信号弱" }
    ], rlId === "grpo");
    svg += "</svg>";
    $("svg-rl").innerHTML = svg;
    inspect($("insp-rl"), RL[rlId]);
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
  renderTok();
  renderDec();
  renderEvo();
  renderPd();
  renderKv();
  renderStage();
  renderRl();

  bindSvg($("svg-tok"), function (id) {
    tokId = id;
    renderTok();
  });
  bindSvg($("svg-dec"), function (id) {
    decId = id;
    renderDec();
  });
  bindSvg($("svg-evo"), function (id) {
    evoId = id;
    renderEvo();
  });
  bindSvg($("svg-pd"), function (id) {
    pdId = id;
    renderPd();
  });
  bindSvg($("svg-kv"), function (id) {
    kvId = id;
    renderKv();
  });
  bindSvg($("svg-stage"), function (id) {
    stageId = id;
    renderStage();
  });
  bindSvg($("svg-rl"), function (id) {
    rlId = id;
    renderRl();
  });

  document.getElementById("fig-tok").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-pe]");
    if (!btn) return;
    peId = btn.getAttribute("data-pe");
    tokId = "pos";
    renderTok();
  });
})();
