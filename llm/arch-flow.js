(function () {
  var TOKENS = ["The", "cat", "sat", "on"];
  var T = TOKENS.length;
  var B = 1;
  var VIS = 12;
  var NEXT = [
    { t: "the", p: 0.41 },
    { t: "a", p: 0.18 },
    { t: "my", p: 0.11 },
    { t: "his", p: 0.08 },
    { t: "the floor", p: 0.06 },
    { t: "other", p: 0.16 }
  ];

  var MODELS = [
    {
      id: "gpt2s",
      name: "GPT-2 Small 124M",
      short: "GPT-2 Small 124M",
      family: "gpt2",
      params: "124M",
      L: 12, d: 768, nQ: 12, nKV: 12, dHead: 64, dFF: 3072,
      V: 50257, ctx: 1024,
      norm: "LayerNorm", pos: "learned", attn: "MHA 稠密",
      mlp: "GELU 4d", tied: true, bias: true, sparse: false,
      ropeTheta: null, ids: [464, 3797, 3332, 319], idNote: "GPT-2 BPE 编号"
    },
    {
      id: "gpt2xl",
      name: "GPT-2 XL 1.5B",
      short: "GPT-2 XL 1.5B",
      family: "gpt2",
      params: "1.5B",
      L: 48, d: 1600, nQ: 25, nKV: 25, dHead: 64, dFF: 6400,
      V: 50257, ctx: 1024,
      norm: "LayerNorm", pos: "learned", attn: "MHA 稠密",
      mlp: "GELU 4d", tied: true, bias: true, sparse: false,
      ropeTheta: null, ids: [464, 3797, 3332, 319], idNote: "GPT-2 BPE 编号"
    },
    {
      id: "gpt3",
      name: "GPT-3 175B",
      short: "GPT-3 175B",
      family: "gpt3",
      params: "175B",
      L: 96, d: 12288, nQ: 96, nKV: 96, dHead: 128, dFF: 49152,
      V: 50257, ctx: 2048,
      norm: "LayerNorm", pos: "learned", attn: "稠密 / 局部带状交替",
      mlp: "GELU 4d", tied: true, bias: true, sparse: true,
      ropeTheta: null, ids: [464, 3797, 3332, 319], idNote: "GPT-3 沿用约 50k BPE"
    },
    {
      id: "llama2",
      name: "LLaMA 2 7B",
      short: "LLaMA 2 7B",
      family: "llama",
      params: "7B",
      L: 32, d: 4096, nQ: 32, nKV: 32, dHead: 128, dFF: 11008,
      V: 32000, ctx: 4096,
      norm: "RMSNorm", pos: "RoPE", attn: "MHA 稠密",
      mlp: "SwiGLU", tied: false, bias: false, sparse: false,
      ropeTheta: 10000, ids: [450, 6635, 3290, 373], idNote: "示意编号，LLaMA 2 用 SentencePiece"
    },
    {
      id: "llama3-8b",
      name: "LLaMA 3 8B",
      short: "LLaMA 3 8B",
      family: "llama",
      params: "8B",
      L: 32, d: 4096, nQ: 32, nKV: 8, dHead: 128, dFF: 14336,
      V: 128256, ctx: 8192,
      norm: "RMSNorm", pos: "RoPE", attn: "GQA 4:1",
      mlp: "SwiGLU", tied: false, bias: false, sparse: false,
      ropeTheta: 500000, ids: [791, 8415, 7731, 389], idNote: "示意编号，LLaMA 3 词表 128256"
    },
    {
      id: "llama3-70b",
      name: "LLaMA 3 70B",
      short: "LLaMA 3 70B",
      family: "llama",
      params: "70B",
      L: 80, d: 8192, nQ: 64, nKV: 8, dHead: 128, dFF: 28672,
      V: 128256, ctx: 8192,
      norm: "RMSNorm", pos: "RoPE", attn: "GQA 8:1",
      mlp: "SwiGLU", tied: false, bias: false, sparse: false,
      ropeTheta: 500000, ids: [791, 8415, 7731, 389], idNote: "示意编号，LLaMA 3 词表 128256"
    },
    {
      id: "qwen25-7b",
      name: "Qwen2.5-7B",
      short: "Qwen2.5-7B",
      family: "qwen",
      series: "qwen25",
      params: "7B",
      L: 28, d: 3584, nQ: 28, nKV: 4, dHead: 128, dFF: 18944,
      V: 152064, ctx: 32768, ctxYarn: 131072,
      norm: "RMSNorm", pos: "RoPE", attn: "GQA 7:1",
      mlp: "SwiGLU", tied: false, bias: false, qkvBias: true, qkNorm: false, sparse: false,
      ropeTheta: 1000000, ids: [785, 8251, 7531, 389], idNote: "示意编号，Qwen2.5 词表 152064"
    },
    {
      id: "qwen3-8b",
      name: "Qwen3-8B",
      short: "Qwen3-8B",
      family: "qwen",
      series: "qwen3",
      params: "8B",
      L: 36, d: 4096, nQ: 32, nKV: 8, dHead: 128, dFF: 12288,
      V: 151936, ctx: 32768, ctxYarn: 131072,
      norm: "RMSNorm", pos: "RoPE", attn: "GQA 4:1",
      mlp: "SwiGLU", tied: false, bias: false, qkvBias: false, qkNorm: true, sparse: false,
      ropeTheta: 1000000, ids: [785, 8251, 7531, 389], idNote: "示意编号，Qwen3 词表 151936"
    }
  ];

  var FAMILIES = [
    { id: "gpt2", label: "GPT-2" },
    { id: "gpt3", label: "GPT-3" },
    { id: "llama", label: "LLaMA" },
    { id: "qwen", label: "千问 / Qwen" }
  ];

  var MODULES = [
    { id: "embed", title: "输入与嵌入", idx: "1" },
    { id: "attn", title: "自注意力子层", idx: "2a" },
    { id: "ffn", title: "前馈网络子层", idx: "2b" },
    { id: "residual", title: "残差连接与主干流", idx: "3" },
    { id: "output", title: "输出与预测", idx: "4" }
  ];

  var state = {
    modelId: "gpt2s",
    moduleId: "embed",
    attnRow: 3
  };

  function model() {
    for (var i = 0; i < MODELS.length; i++) if (MODELS[i].id === state.modelId) return MODELS[i];
    return MODELS[0];
  }

  function moduleIndex() {
    for (var i = 0; i < MODULES.length; i++) if (MODULES[i].id === state.moduleId) return i;
    return 0;
  }

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function val(seed, i, j) {
    return hash(seed * 19.13 + i * 7.1 + j * 3.7) * 2 - 1;
  }

  function color(v) {
    var t = (v + 1) / 2;
    var a = 0.18 + t * 0.78;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    return dark
      ? "rgba(224,123,79," + a.toFixed(3) + ")"
      : "rgba(196,90,45," + a.toFixed(3) + ")";
  }

  function shapeBTD(d) {
    return "[" + B + ", " + T + ", " + d + "]";
  }

  function matGrid(rows, cols, seed, opt) {
    opt = opt || {};
    var rowLabs = opt.rowLabs || [];
    var colLabs = opt.colLabs || [];
    var html = '<div class="mat' + (opt.attn ? " attn" : "") + '" style="grid-template-columns: auto repeat(' + cols + ', auto)">';
    html += '<div class="corner"></div>';
    for (var c = 0; c < cols; c++) html += '<div class="ch">' + (colLabs[c] != null ? colLabs[c] : "") + "</div>";
    for (var r = 0; r < rows; r++) {
      html += '<div class="rh">' + (rowLabs[r] != null ? rowLabs[r] : "") + "</div>";
      for (c = 0; c < cols; c++) {
        var masked = opt.mask && opt.mask(r, c);
        var v = opt.values ? opt.values[r][c] : val(seed, r, c);
        var cls = "cell" + (masked ? " masked" : "");
        if (opt.hot && opt.hot(r, c)) cls += " hot";
        if (opt.lastRow && r === rows - 1) cls += " last-row";
        var style = masked ? "" : ' style="background:' + color(typeof v === "number" && opt.attn ? v * 2 - 1 : v) + '"';
        var label = "";
        if (opt.attn) label = masked ? "−∞" : (opt.showNum ? Number(v).toFixed(2) : "");
        var extra = opt.attn ? ' data-r="' + r + '" data-c="' + c + '"' : "";
        html += '<div class="' + cls + '"' + style + extra + ">" + label + "</div>";
      }
    }
    html += "</div>";
    return html;
  }

  function matBlock(title, shape, rows, cols, seed, opt) {
    return '<div class="mat-block"><div class="mat-cap"><b>' + title + "</b><span>" + shape + "</span></div>" +
      matGrid(rows, cols, seed, opt) + "</div>";
  }

  function toyVec(seed, i) {
    var v = [];
    for (var j = 0; j < 8; j++) v.push(val(seed, i, j));
    return v;
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function softmax(xs) {
    var m = -Infinity;
    var i;
    for (i = 0; i < xs.length; i++) if (xs[i] > m) m = xs[i];
    var e = [];
    var z = 0;
    for (i = 0; i < xs.length; i++) {
      e[i] = xs[i] === -Infinity ? 0 : Math.exp(xs[i] - m);
      z += e[i];
    }
    for (i = 0; i < xs.length; i++) e[i] = z ? e[i] / z : 0;
    return e;
  }

  function rope(vec, pos, theta) {
    var out = vec.slice();
    var base = theta || 10000;
    for (var i = 0; i < vec.length; i += 2) {
      var freq = 1 / Math.pow(base, i / vec.length);
      var ang = pos * freq;
      var c = Math.cos(ang), s = Math.sin(ang);
      out[i] = vec[i] * c - vec[i + 1] * s;
      out[i + 1] = vec[i] * s + vec[i + 1] * c;
    }
    return out;
  }

  function rmsNorm(vec) {
    var s = 0;
    var i;
    for (i = 0; i < vec.length; i++) s += vec[i] * vec[i];
    var rms = Math.sqrt(s / vec.length + 1e-6);
    var out = [];
    for (i = 0; i < vec.length; i++) out.push(vec[i] / rms);
    return out;
  }

  function attention(m) {
    var Q = [], K = [], V = [];
    var i, j;
    for (i = 0; i < T; i++) {
      Q.push(toyVec(11, i));
      K.push(toyVec(23, i));
      V.push(toyVec(37, i));
    }
    if (m.qkNorm) {
      for (i = 0; i < T; i++) {
        Q[i] = rmsNorm(Q[i]);
        K[i] = rmsNorm(K[i]);
      }
    }
    if (m.pos === "RoPE") {
      for (i = 0; i < T; i++) {
        Q[i] = rope(Q[i], i, m.ropeTheta);
        K[i] = rope(K[i], i, m.ropeTheta);
      }
    }
    var scale = Math.sqrt(8);
    var scores = [];
    var weights = [];
    for (i = 0; i < T; i++) {
      scores[i] = [];
      for (j = 0; j < T; j++) {
        var s = dot(Q[i], K[j]) / scale;
        if (j > i) s = -Infinity;
        if (m.sparse && i - j > 1) s = -Infinity;
        scores[i][j] = s;
      }
      weights[i] = softmax(scores[i]);
    }
    return { Q: Q, K: K, V: V, scores: scores, weights: weights };
  }

  function kvCols(m) {
    var ratio = m.nKV / m.nQ;
    return Math.max(2, Math.round(VIS * ratio));
  }

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function ctxLabel(m) {
    if (m.ctxYarn) return fmt(m.ctx) + " · YaRN " + fmt(m.ctxYarn);
    return fmt(m.ctx);
  }

  function qkvBiasNote(m) {
    if (m.qkvBias) return "Qwen2.5 的 \\(W_Q, W_K, W_V\\) 带 bias，\\(W_O\\) 无 bias。";
    if (m.qkNorm) return "Qwen3 去掉 QKV bias，改在每个头上做 QK-Norm。";
    if (m.bias) return " GPT 系列投影带 bias。";
    return " LLaMA 投影无 bias。";
  }

  function familyDiffLead(m) {
    if (m.family === "qwen") return m.series === "qwen3" ? "Qwen3" : "Qwen2.5";
    if (m.family === "llama") return "LLaMA";
    if (m.family === "gpt3") return "GPT-3";
    return "GPT-2";
  }

  function kvBytes(m, seq) {
    return 2 * m.L * m.nKV * m.dHead * seq * 2;
  }

  function renderMath(el) {
    if (!window.renderMathInElement || !el) return;
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false
    });
  }

  function badges(list) {
    var html = '<div class="badge-row">';
    for (var i = 0; i < list.length; i++) html += '<span class="badge">' + list[i] + "</span>";
    html += "</div>";
    return html;
  }

  function macroCard(id, idx, title, shape, badgeList) {
    var on = state.moduleId === id ? " is-on" : "";
    return '<button class="macro-card' + on + '" type="button" data-mod="' + id + '" aria-pressed="' +
      (state.moduleId === id ? "true" : "false") + '">' +
      '<span class="idx">' + idx + "</span><h3>" + title + "</h3>" +
      '<p class="macro-shape">' + shape + "</p>" +
      badges(badgeList) + "</button>";
  }

  function renderMacro() {
    var m = model();
    var posBadge = m.pos === "RoPE" ? "RoPE" : "绝对位置";
    var html = "";
    html += macroCard(
      "embed", "1", "输入与嵌入",
      "ids [" + B + ", " + T + "] → " + shapeBTD(m.d),
      [m.norm, posBadge, m.pos === "learned" ? "+ Pos Emb" : "无 Pos Emb", "V=" + fmt(m.V)]
    );
    html += '<div class="macro-arrow" aria-hidden="true">↓</div>';
    html += '<div class="block-frame">';
    html += '<div class="block-head"><strong>× ' + m.L + " 层 Transformer Block</strong><span>" + shapeBTD(m.d) + "</span></div>";
    html += '<div class="block-body"><div class="block-subs">';
    html += macroCard(
      "attn", "2a", "自注意力子层",
      shapeBTD(m.d),
      [m.norm, m.attn, m.pos === "RoPE" ? "RoPE θ=" + fmt(m.ropeTheta) : "无 RoPE"]
        .concat(m.qkvBias ? ["QKV Bias"] : [])
        .concat(m.qkNorm ? ["QK-Norm"] : [])
        .concat(m.sparse ? ["局部稀疏"] : [])
    );
    html += macroCard(
      "ffn", "2b", "前馈网络子层",
      shapeBTD(m.d),
      [m.norm, m.mlp, "d_ff=" + fmt(m.dFF)]
    );
    html += "</div>";
    html += '<button class="residual-rail' + (state.moduleId === "residual" ? " is-on" : "") +
      '" type="button" data-mod="residual" aria-pressed="' + (state.moduleId === "residual" ? "true" : "false") +
      '" aria-label="残差主干 Residual Stream">' +
      '<span class="rail-label">残差<br>主干</span>' +
      '<span class="rail-track" aria-hidden="true"></span></button>';
    html += "</div></div>";
    html += '<div class="macro-arrow" aria-hidden="true">↓</div>';
    html += macroCard(
      "residual", "3", "残差连接与主干流",
      shapeBTD(m.d) + " 全程不变",
      ["y = x + F(x)", "Residual Stream", "× " + m.L]
    );
    html += '<div class="macro-arrow" aria-hidden="true">↓</div>';
    html += macroCard(
      "output", "4", "输出与预测",
      shapeBTD(m.d) + " → [" + B + ", " + T + ", " + fmt(m.V) + "]",
      [m.norm, m.tied ? "Weight Tying" : "独立 LM Head", "Softmax"]
    );
    document.getElementById("macro-overview").innerHTML = html;
  }

  function tokenChips(m) {
    var html = '<div class="tok-row">';
    for (var i = 0; i < T; i++) {
      html += '<div class="tok-chip" data-i="' + i + '"><b>"' + TOKENS[i] + '"</b><span>t=' + i + "</span></div>";
    }
    html += '</div><div class="flow-line">查词表 → Token ID</div><div class="id-row">';
    for (i = 0; i < T; i++) {
      html += '<div class="id-chip"><b>' + m.ids[i] + "</b><span>" + m.idNote + "</span></div>";
    }
    html += "</div>";
    return html;
  }

  function substep(title, body) {
    return '<section class="substep"><h4>' + title + "</h4>" + body + "</section>";
  }

  function vizEmbed(m) {
    var html = substep("Token IDs", tokenChips(m));
    var vocab = '<div class="embed-lookup"><div class="vocab-col" aria-hidden="true">';
    for (var r = 0; r < 16; r++) vocab += '<div class="vrow' + (r === 2 || r === 6 || r === 9 || r === 13 ? " hit" : "") + '"></div>';
    vocab += "</div><div>" + matBlock("W_E 按 ID 取行", "[" + fmt(m.V) + " × " + m.d + "]", T, VIS, 3, { rowLabs: TOKENS }) +
      '<p class="stage-note">\\(W_E \\in \\mathbb{R}^{' + fmt(m.V) + " \\times " + m.d + "}\\)。每个 ID 取出一行，得到 Token Emb。图上只画出前 " + VIS + " 列。</p></div></div>";
    html += substep("W_E 查表 → Token Emb", vocab);
    if (m.pos === "learned") {
      html += substep("加上可学习绝对位置",
        '<div class="add-row">' + matBlock("Token Emb", "[4 × d]", T, VIS, 3, { rowLabs: TOKENS }) +
        '<span class="op">+</span>' + matBlock("Pos Emb", "[4 × d]", T, VIS, 5, { rowLabs: ["p0", "p1", "p2", "p3"] }) +
        '<span class="op">=</span>' + matBlock("x⁰", "[4 × d]", T, VIS, 8, { rowLabs: TOKENS }) + "</div>" +
        '<p class="stage-note">\\(x^0_t = W_E[\\mathrm{id}_t] + W_P[t]\\)。位置表长度等于上下文上限 ' + fmt(m.ctx) + "。</p>");
    } else {
      html += substep((m.family === "qwen" ? "Qwen" : "LLaMA") + " 跳过 Pos Emb",
        matBlock("x⁰ = Token Emb", "[4 × " + m.d + "]", T, VIS, 3, { rowLabs: TOKENS }) +
        '<p class="stage-note">' + (m.family === "qwen" ? "Qwen" : "LLaMA") +
        " 把位置放进注意力：稍后对 Q、K 做 RoPE。这里没有 \\(W_P\\)。" +
        (m.ctxYarn ? " 训练上下文 " + fmt(m.ctx) + "，YaRN 可外推到 " + fmt(m.ctxYarn) + "。" : "") +
        "</p>");
    }
    return html;
  }

  function vizAttn(m) {
    var attn = attention(m);
    var kCols = kvCols(m);
    var html = "";
    html += substep("Pre-Norm · " + m.norm,
      '<div class="add-row">' + matBlock("x", "[4 × d]", T, VIS, 8, { rowLabs: TOKENS }) +
      '<span class="op">→</span>' + matBlock(m.norm + "(x)", "[4 × d]", T, VIS, 9, { rowLabs: TOKENS }) + "</div>" +
      '<p class="stage-note">' + (m.norm === "LayerNorm"
        ? "LayerNorm：减均值、除标准差，再乘 \\(\\gamma\\)、加 \\(\\beta\\)。"
        : "RMSNorm：不减均值，只除 RMS，再乘 \\(\\gamma\\)。无 bias。") + "</p>");

    html += substep("Q / K / V 投影" + (m.nKV === m.nQ ? "" : " · " + m.attn) + (m.qkvBias ? " · QKV Bias" : ""),
      '<div class="qkv-row">' +
      matBlock(m.qkvBias ? "Q = x W_Q + b_Q" : "Q = x W_Q", "[4 × " + (m.nQ * m.dHead) + "]", T, VIS, 12, { rowLabs: TOKENS }) +
      matBlock(m.qkvBias ? "K = x W_K + b_K" : "K = x W_K", "[4 × " + (m.nKV * m.dHead) + "]", T, kCols, 14, { rowLabs: TOKENS }) +
      matBlock(m.qkvBias ? "V = x W_V + b_V" : "V = x W_V", "[4 × " + (m.nKV * m.dHead) + "]", T, kCols, 16, { rowLabs: TOKENS }) +
      "</div><p class=\"stage-note\">Q 有 " + m.nQ + " 头，K/V 有 " + m.nKV + " 头。" +
      (m.nKV === m.nQ ? "三者同宽（MHA）。" : "K、V 明显变窄（" + m.attn + "），KV Cache 也按这个比例缩小。") +
      qkvBiasNote(m) + "</p>");

    if (m.qkNorm) {
      html += substep("QK-Norm · 每个头上的 RMSNorm",
        '<div class="qkv-row">' +
        matBlock("Q", "[4 × d_h]", T, 8, 12, { rowLabs: TOKENS }) +
        '<span class="op">RMSNorm →</span>' +
        matBlock("Q̂", "[4 × d_h]", T, 8, 13, { rowLabs: TOKENS }) +
        matBlock("K", "[4 × d_h]", T, 8, 14, { rowLabs: TOKENS }) +
        '<span class="op">RMSNorm →</span>' +
        matBlock("K̂", "[4 × d_h]", T, 8, 15, { rowLabs: TOKENS }) +
        "</div><p class=\"stage-note\">Qwen3 在每个头的 \\(d_h=" + m.dHead +
        "\\) 维上对 Q、K 做 RMSNorm，再进入 RoPE 与点积。V 不归一化。这样点积幅度被压住，训练更稳，也不再需要 QKV bias。</p>");
    }

    if (m.pos === "RoPE") {
      var q0 = toyVec(12, 3);
      var qr = rope(q0, 3, m.ropeTheta);
      html += substep("RoPE 作用在 Q 与 K",
        '<div class="rope-pair"><div class="rope-card"><b>位置 t=3 的一对分量</b><span>旋转前 (' +
        q0[0].toFixed(2) + ", " + q0[1].toFixed(2) + ")</span><br><span>旋转后 (" +
        qr[0].toFixed(2) + ", " + qr[1].toFixed(2) + ")</span></div>" +
        '<div class="rope-card"><b>公式</b><span>\\(\\theta=' + fmt(m.ropeTheta) + "\\)</span><br><span>二维平面按位置转角</span></div></div>" +
        '<p class="stage-note">\\(\\mathrm{RoPE}(q,t)\\) 只转 Q 和 K，不转 V。相对位置 \\(t-s\\) 会进入 \\(q_t^\\top k_s\\)。</p>');
    } else {
      html += substep("本模型不做 RoPE",
        '<p class="stage-note">GPT-2 / GPT-3 已在嵌入阶段写入绝对位置，Q、K 不再旋转。</p>');
    }

    var w = attn.weights;
    html += substep("Q × Kᵀ → 4×4 因果掩码权重",
      '<div class="attn-flow"><div class="attn-line">' +
      matBlock("Q", "[4 × d_h]", T, 8, 12, { rowLabs: TOKENS }) +
      '<span class="op">×</span>' +
      matBlock("Kᵀ", "[d_h × 4]", 8, T, 14, { colLabs: TOKENS }) +
      '<span class="op">→</span>' +
      matBlock("A = softmax(QKᵀ/√d_h + M)", "[4 × 4]", T, T, 0, {
        attn: true, showNum: true, values: w, rowLabs: TOKENS, colLabs: TOKENS,
        mask: function (r, c) { return attn.scores[r][c] === -Infinity; },
        hot: function (r) { return r === state.attnRow; }
      }) +
      "</div></div>" +
      '<p class="attn-readout" id="attn-readout"></p>' +
      '<p class="stage-note">上三角先写成 \\(-\\infty\\)，Softmax 后变成 0。悬停或点击一行，看这个 token 把权重分给哪些过去位置。' +
      (m.sparse ? " 当前按局部窗宽 2 示意 GPT-3 的带状稀疏层。" : "") + "</p>");

    html += substep("A × V → 头输出",
      '<div class="attn-line">' +
      matBlock("A", "[4 × 4]", T, T, 0, {
        attn: true, showNum: true, values: w, rowLabs: TOKENS, colLabs: TOKENS,
        mask: function (r, c) { return attn.scores[r][c] === -Infinity; },
        hot: function (r) { return r === state.attnRow; }
      }) +
      '<span class="op">×</span>' +
      matBlock("V", "[4 × d_h]", T, 8, 16, { rowLabs: TOKENS }) +
      '<span class="op">→</span>' +
      matBlock("头输出", "[4 × d_h]", T, 8, 18, { rowLabs: TOKENS }) +
      "</div>");

    html += substep("拼头 × W_O",
      '<div class="add-row">' + matBlock("Concat(heads)", "[4 × d]", T, VIS, 18, { rowLabs: TOKENS }) +
      '<span class="op">× W_O →</span>' + matBlock("AttnOut", "[4 × d]", T, VIS, 19, { rowLabs: TOKENS }) +
      "</div><p class=\"stage-note\">多头各自算完后在特征维拼接，再经 \\(W_O\\) 写回残差宽度。" +
      (m.qkvBias ? " Qwen2.5 的 \\(W_O\\) 不加 bias。" : "") +
      (m.qkNorm ? " Qwen3 的 \\(W_O\\) 同样无 bias。" : "") + "</p>");
    return html;
  }

  function vizResidual(m) {
    return substep("逐元素相加：X + F(X) = H",
      '<div class="add-row">' + matBlock("X", "[4 × d]", T, VIS, 8, { rowLabs: TOKENS }) +
      '<span class="op">+</span>' + matBlock("F(X)", "[4 × d]", T, VIS, 19, { rowLabs: TOKENS }) +
      '<span class="op">=</span>' + matBlock("H", "[4 × d]", T, VIS, 21, { rowLabs: TOKENS }) + "</div>" +
      '<div class="highway" style="margin-top:12px"><div class="highway-label"><span>残差主干 Residual Stream</span><span>' +
      shapeBTD(m.d) + "</span></div>" +
      matGrid(T, VIS, 21, { rowLabs: TOKENS }) +
      '<p class="skip-note">形状始终是 \\([B, T, d]\\)。旁路把旧向量原样加回去。</p></div>' +
      '<div class="grad-card">前向：信息可以沿主干直通，子层只学习增量 \\(F(x)\\)。反向：\\(\\partial L/\\partial x = \\partial L/\\partial y \\cdot (1 + \\partial F/\\partial x)\\)，其中的 \\(1\\) 就是梯度高速公路。</div>');
  }

  function vizFFN(m) {
    var html = substep("Pre-Norm · " + m.norm,
      matBlock(m.norm + "(h₁)", "[4 × d]", T, VIS, 22, { rowLabs: TOKENS }));
    html += '<div class="ffn-scale" aria-hidden="true">' +
      '<div class="ffn-col"><div class="ffn-bar" style="height:36px"></div><span>d</span></div>' +
      '<span class="op">→</span>' +
      '<div class="ffn-col"><div class="ffn-bar" style="height:' + (m.mlp === "SwiGLU" ? "78" : "72") + 'px"></div><span>' +
      (m.mlp === "SwiGLU" ? "宽中间态" : "4d") + "</span></div>" +
      '<span class="op">→</span>' +
      '<div class="ffn-col"><div class="ffn-bar" style="height:36px"></div><span>d</span></div></div>';
    if (m.mlp === "SwiGLU") {
      html += substep("SwiGLU：双支路再收缩",
        '<div class="mlp-row">' +
        matBlock("SiLU(x W_gate)", "[4 × " + fmt(m.dFF) + "]", T, 18, 24, { rowLabs: TOKENS }) +
        matBlock("x W_up", "[4 × " + fmt(m.dFF) + "]", T, 18, 26, { rowLabs: TOKENS }) +
        "</div><div class=\"flow-line\">SiLU(W_gate) ⊙ W_up → 宽中间态</div>" +
        matBlock("hidden ⊙", "[4 × " + fmt(m.dFF) + "]", T, 18, 28, { rowLabs: TOKENS }) +
        '<div class="flow-line">× W_down → 回到 d</div>' +
        matBlock("MLPOut", "[4 × d]", T, VIS, 30, { rowLabs: TOKENS }) +
        '<p class="stage-note">\\(\\mathrm{SwiGLU}(x)=(\\mathrm{SiLU}(xW_g)\\odot xW_u)W_d\\)。中间宽度 ' + fmt(m.dFF) + "。</p>");
    } else {
      html += substep("MLP：d → 4d → d，GELU",
        '<div class="mlp-row">' +
        matBlock("[4 × d]", "[4 × " + m.d + "]", T, VIS, 22, { rowLabs: TOKENS }) +
        '<span class="op">× W_1</span>' +
        matBlock("x W_1", "[4 × " + fmt(m.dFF) + "]", T, 18, 24, { rowLabs: TOKENS }) +
        '<span class="op">GELU</span>' +
        matBlock("GELU(·)", "[4 × 4d]", T, 18, 26, { rowLabs: TOKENS }) +
        '<span class="op">× W_2</span>' +
        matBlock("MLPOut", "[4 × d]", T, VIS, 30, { rowLabs: TOKENS }) +
        "</div><p class=\"stage-note\">先扩到 \\(4d=" + fmt(m.dFF) + "\\)，GELU 后再投回 \\(d\\)。每个 token 独立做，不混合序列。</p>");
    }
    return html;
  }

  function vizOutput(m) {
    var html = substep("Final Norm · " + m.norm,
      matBlock(m.norm + "(hᴸ)", "[4 × d]", T, VIS, 33, { rowLabs: TOKENS }));
    html += substep("LM Head → Logits",
      '<div class="add-row">' +
      matBlock("H_final", "[4 × d]", T, VIS, 33, { rowLabs: TOKENS, lastRow: true }) +
      '<span class="op">×</span>' +
      matBlock(m.tied ? "W_Eᵀ" : "W_LM", "[" + m.d + " × " + fmt(m.V) + "]", 8, 16, 35, {}) +
      '<span class="op">=</span>' +
      matBlock("Logits", "[4 × V]", T, 16, 36, { rowLabs: TOKENS, lastRow: true }) +
      "</div>" +
      '<p class="stage-note">最后一行（"on"）高亮。推理时只用这一行去预测下一个词。</p>' +
      (m.tied
        ? '<div class="tie-link">Weight Tying：输出矩阵就是嵌入矩阵的转置，参数共用</div>'
        : '<div class="tie-link">独立 LM Head：W_LM 与 W_E 分开训练</div>'));
    var bars = '<div class="prob-bars">';
    for (var i = 0; i < NEXT.length; i++) {
      bars += '<div class="prob-row"><span>"' + NEXT[i].t + '"</span><span class="bar"><i style="width:' +
        Math.round(NEXT[i].p * 100) + '%"></i></span><span class="p">' + NEXT[i].p.toFixed(2) + "</span></div>";
    }
    bars += "</div>";
    html += substep("Softmax：下一个词分布",
      '<p class="stage-note">只取最后一行 logits，\\(p=\\mathrm{softmax}(z)\\)。示意分布，用来看「on 后面更常接什么」。</p>' + bars);
    return html;
  }

  function inspectCopy(m) {
    var d = m.d, L = m.L;
    var map = {
      embed: {
        inT: "字符串 \"The cat sat on\" → ids [" + B + ", " + T + "]",
        outT: "x⁰ " + shapeBTD(d),
        f: m.pos === "learned"
          ? "\\(x^0_t = W_E[\\mathrm{id}_t] + W_P[t]\\)"
          : "\\(x^0 = W_E[\\mathrm{ids}]\\)，位置留给 RoPE",
        what: "按词表把四个词换成编号，再取出嵌入行。GPT-2/3 还要加上绝对位置；LLaMA 与 Qwen 在这一步不加位置表。",
        why: "神经网络只对数字做矩阵乘。位置信号让相同的词在不同位置不再完全一样。",
        diff: m.pos === "learned"
          ? "GPT-2/3 用可学习绝对位置。GPT-2 上下文 1024，GPT-3 为 2048。"
          : (m.family === "qwen"
            ? "Qwen 嵌入后不加 W_P。RoPE 底数 θ=1,000,000，训练上下文 32768，YaRN 可到 128K。"
            : "LLaMA 嵌入后不加 W_P。LLaMA 2 的 RoPE 底数常用 10000；LLaMA 3 提到 500000。")
      },
      attn: {
        inT: "x " + shapeBTD(d),
        outT: "AttnOut " + shapeBTD(d) + "，随后 h₁ = x + AttnOut",
        f: m.qkNorm
          ? "\\(\\hat Q=\\mathrm{RMSNorm}(Q),\\; \\hat K=\\mathrm{RMSNorm}(K),\\; A=\\mathrm{softmax}(\\hat Q\\hat K^\\top/\\sqrt{d_h}+M)\\)"
          : (m.qkvBias
            ? "\\(Q=xW_Q+b_Q,\\; K=xW_K+b_K,\\; V=xW_V+b_V,\\; A=\\mathrm{softmax}(QK^\\top/\\sqrt{d_h}+M)\\)"
            : "\\(A=\\mathrm{softmax}(QK^\\top/\\sqrt{d_h}+M),\\; O=AV\\)"),
        what: m.qkNorm
          ? "先 Pre-RMSNorm，再投出 Q/K/V。Qwen3 对每个头的 Q、K 做 RMSNorm，然后 RoPE，再打分、混合 V。"
          : "先 Pre-Norm，再投出 Q/K/V。每个 token 用自己的 Q 去对可见 K 打分，按权重混合 V，多头拼回后写回主干。",
        why: "因果掩码保证生成时看不见未来。除以 √d_h 防止点积过大、Softmax 过尖。",
        diff: m.sparse
          ? "GPT-3 在稠密层与局部带状稀疏层之间交替。归一化仍是 LayerNorm。"
          : (m.qkvBias
            ? "Qwen2.5 是 GQA 7:1（28Q/4KV），QKV 带 bias，W_O 无 bias，RoPE θ=1,000,000。"
            : (m.qkNorm
              ? "Qwen3 是 GQA 4:1（32Q/8KV），无 QKV bias，用每头 QK-Norm，RoPE θ=1,000,000。"
              : (m.nKV === m.nQ
                ? (m.family === "llama" ? "LLaMA 2 仍是稠密 MHA，但用 RMSNorm 与 RoPE。" : "稠密因果 MHA，LayerNorm。")
                : "当前是 " + m.attn + "。K/V 头更少，图上矩阵更窄，Cache 更小。")))
      },
      ffn: m.mlp === "SwiGLU" ? {
        inT: "h₁ " + shapeBTD(d),
        outT: "MLPOut " + shapeBTD(d) + "，随后 h₂ = h₁ + MLPOut",
        f: "\\(\\mathrm{SwiGLU}(x)=(\\mathrm{SiLU}(xW_g)\\odot xW_u)W_d\\)",
        what: "一条支路做门控，一条支路提供内容，逐元素相乘后再投回 d。每个位置独立变换。",
        why: "注意力负责交流，前馈负责在每个位置上做特征变换。门控让网络决定哪些中间特征放行。",
        diff: familyDiffLead(m) + " 用 SwiGLU，中间宽 " + fmt(m.dFF) + "，无 bias。"
      } : {
        inT: "h₁ " + shapeBTD(d),
        outT: "MLPOut " + shapeBTD(d) + "，随后 h₂ = h₁ + MLPOut",
        f: "\\(\\mathrm{MLP}(x)=\\mathrm{GELU}(xW_1+b_1)W_2+b_2\\)",
        what: "先扩到 4d，GELU 非线性，再缩回 d。每个 token 独立做，不混合序列。",
        why: "注意力负责交流，MLP 负责在每个位置上做特征变换。",
        diff: "GPT-2/3 用 GELU 与 4d=" + fmt(m.dFF) + "，有 bias。"
      },
      residual: {
        inT: "x 与 F(x)，皆 " + shapeBTD(d),
        outT: "y = x + F(x)，形状仍是 " + shapeBTD(d),
        f: "\\(y = x + F(x),\\quad \\partial L/\\partial x = \\partial L/\\partial y\\,(1+\\partial F/\\partial x)\\)",
        what: "子层结果加回主干，而不是替换主干。一层里做两次：注意力一次，前馈一次。",
        why: "加法让梯度有直通路，深层不容易梯度消失；旧信息也不必被每一层重写。",
        diff: "各家都用残差。差别在 Norm、注意力和 MLP 的内部。本模型重复 L=" + L + " 次。"
      },
      output: {
        inT: "hᴸ " + shapeBTD(d),
        outT: "logits [" + B + ", " + T + ", " + fmt(m.V) + "]，再对最后一行 Softmax",
        f: m.tied ? "\\(z = \\mathrm{Norm}(h^L) W_E^\\top,\\; p=\\mathrm{softmax}(z)\\)" : "\\(z = \\mathrm{Norm}(h^L) W_{LM},\\; p=\\mathrm{softmax}(z)\\)",
        what: "最后一次归一化后，把隐藏向量投到词表每一项上。只拿位置 \"on\" 的那一行做 Softmax。",
        why: "每个词表项得到一个分数，表示「下一个 token 是它」的证据。训练时对真实下一个词做交叉熵。",
        diff: m.tied ? "GPT-2/3 绑权，输出头就是嵌入表转置。" : familyDiffLead(m) + " 不绑权，W_LM 独立。"
      }
    };
    return map[state.moduleId];
  }

  function renderDrill() {
    var m = model();
    var idx = moduleIndex();
    var mod = MODULES[idx];
    var viz = "";
    if (mod.id === "embed") viz = vizEmbed(m);
    else if (mod.id === "attn") viz = vizAttn(m);
    else if (mod.id === "ffn") viz = vizFFN(m);
    else if (mod.id === "residual") viz = vizResidual(m);
    else viz = vizOutput(m);

    var c = inspectCopy(m);
    var html = '<div class="drill-head"><div><h3>' + mod.idx + " · " + mod.title + "</h3>" +
      '<p class="macro-shape">' + m.name + " · " + shapeBTD(m.d) + "</p></div></div>";
    html += viz;
    html += '<div class="inspect">';
    html += "<h3>输入张量</h3><p><code>" + c.inT + "</code></p>";
    html += "<h3>输出张量</h3><p><code>" + c.outT + "</code></p>";
    html += "<h3>核心公式</h3><div class=\"formula\">" + c.f + "</div>";
    html += "<h3>这一步在干什么</h3><p>" + c.what + "</p>";
    html += "<h3>为什么这样设计</h3><p>" + c.why + "</p>";
    html += "<h3>GPT-2 / GPT-3 / LLaMA / Qwen 差异</h3><p>" + c.diff + "</p>";
    html += "</div>";
    html += '<div class="drill-nav">' +
      '<button class="btn" id="btn-prev-mod" type="button"' + (idx === 0 ? " disabled" : "") + ">上一模块</button>" +
      '<button class="btn primary" id="btn-next-mod" type="button"' + (idx === MODULES.length - 1 ? " disabled" : "") + ">下一模块</button>" +
      "</div>";

    var box = document.getElementById("drill-panel");
    box.innerHTML = html;
    document.getElementById("drill-title").textContent = mod.title;
    bindAttn();
    bindDrillNav();
    if (mod.id === "attn") updateAttnReadout(attention(m));
    renderMath(box);
  }

  function bindAttn() {
    var cells = document.querySelectorAll(".mat.attn .cell");
    for (var i = 0; i < cells.length; i++) {
      cells[i].addEventListener("mouseenter", onAttn);
      cells[i].addEventListener("click", onAttn);
    }
  }

  function onAttn(ev) {
    var r = Number(ev.currentTarget.getAttribute("data-r"));
    if (!isFinite(r)) return;
    state.attnRow = r;
    var attn = attention(model());
    var cells = document.querySelectorAll(".mat.attn .cell");
    for (var i = 0; i < cells.length; i++) {
      var rr = Number(cells[i].getAttribute("data-r"));
      cells[i].classList.toggle("hot", rr === r);
    }
    updateAttnReadout(attn);
  }

  function updateAttnReadout(attn) {
    var el = document.getElementById("attn-readout");
    if (!el) return;
    var r = state.attnRow;
    var parts = [];
    for (var c = 0; c <= r; c++) {
      if (attn.scores[r][c] === -Infinity) continue;
      parts.push('"' + TOKENS[c] + '" ' + attn.weights[r][c].toFixed(2));
    }
    el.textContent = '"' + TOKENS[r] + '" 这一行只能看见自己和左边：' + parts.join(" · ") +
      "。右边未来位置保持 −∞ → 0。";
  }

  function bindDrillNav() {
    var prev = document.getElementById("btn-prev-mod");
    var next = document.getElementById("btn-next-mod");
    if (prev) prev.addEventListener("click", function () { setModule(MODULES[moduleIndex() - 1].id, true); });
    if (next) next.addEventListener("click", function () { setModule(MODULES[moduleIndex() + 1].id, true); });
  }

  function renderModels() {
    var html = "";
    for (var f = 0; f < FAMILIES.length; f++) {
      var fam = FAMILIES[f];
      html += '<div class="model-group" role="group" aria-label="' + fam.label + '">';
      html += '<span class="model-fam">' + fam.label + "</span>";
      for (var i = 0; i < MODELS.length; i++) {
        var item = MODELS[i];
        if (item.family !== fam.id) continue;
        html += '<button class="model-chip" type="button" role="tab" data-id="' + item.id + '" aria-selected="' +
          (item.id === state.modelId ? "true" : "false") + '">' + item.short + "</button>";
      }
      html += "</div>";
    }
    document.getElementById("model-switch").innerHTML = html;
    var m = model();
    document.getElementById("model-spec").textContent =
      m.name + " · L=" + m.L + " · d=" + m.d + " · " + m.nQ + "Q/" + m.nKV +
      "KV · d_head=" + m.dHead + " · d_ff=" + m.dFF + " · V=" + fmt(m.V) + " · ctx=" + ctxLabel(m) +
      " · " + m.norm + " · " + m.pos + (m.ropeTheta ? " θ=" + fmt(m.ropeTheta) : "") +
      " · " + m.attn + " · " + m.mlp +
      (m.tied ? " · Weight Tying" : " · Untied") +
      (m.qkvBias ? " · QKV Bias" : "") +
      (m.qkNorm ? " · QK-Norm" : "") +
      (m.bias ? "" : (m.qkvBias ? " · W_O no bias" : " · no bias"));
  }

  function renderTables() {
    document.getElementById("gen-table").innerHTML =
      "<thead><tr><th></th><th>GPT-2</th><th>GPT-3</th><th>LLaMA 2 / 3</th><th>Qwen2.5</th><th>Qwen3</th></tr></thead><tbody>" +
      "<tr><td>归一化</td><td>Pre-LN · LayerNorm</td><td>Pre-LN · LayerNorm</td><td>Pre-Norm · RMSNorm</td><td>Pre-RMSNorm</td><td>Pre-RMSNorm</td></tr>" +
      "<tr><td>位置</td><td>可学习绝对位置</td><td>可学习绝对位置</td><td>RoPE，嵌入后不加 W_P</td><td>RoPE θ=1,000,000</td><td>RoPE θ=1,000,000</td></tr>" +
      "<tr><td>注意力</td><td>稠密 MHA</td><td>稠密与局部带状稀疏交替</td><td>LLaMA 2 为 MHA；LLaMA 3 为 GQA</td><td>GQA 7:1 · QKV Bias</td><td>GQA 4:1 · QK-Norm</td></tr>" +
      "<tr><td>前馈</td><td>GELU，宽 4d</td><td>GELU，宽 4d</td><td>SwiGLU，宽见规格表</td><td>SwiGLU，d_ff=18944</td><td>SwiGLU，d_ff=12288</td></tr>" +
      "<tr><td>偏置 / 绑权</td><td>有 bias，Weight Tying</td><td>有 bias，Weight Tying</td><td>无 bias，输出头不绑权</td><td>QKV 有 bias，W_O 无；不绑权</td><td>无 QKV bias，QK-Norm；不绑权</td></tr>" +
      "<tr><td>上下文</td><td>1024</td><td>2048</td><td>4096 / 8192</td><td>32768 · YaRN 128K</td><td>32768 · YaRN 128K</td></tr>" +
      "</tbody>";

    var maxB = 0;
    var seq = 4096;
    var rows = [];
    var i;
    for (i = 0; i < MODELS.length; i++) {
      var b = kvBytes(MODELS[i], Math.min(seq, MODELS[i].ctx));
      rows.push(b);
      if (b > maxB) maxB = b;
    }
    var kv = "";
    for (i = 0; i < MODELS.length; i++) {
      var m = MODELS[i];
      var useSeq = Math.min(seq, m.ctx);
      var bytes = kvBytes(m, useSeq);
      var mb = bytes / (1024 * 1024);
      kv += '<div class="kv-row"><div><div class="name">' + m.short + '</div><div class="meta">' +
        m.nQ + "Q / " + m.nKV + "KV · seq=" + useSeq + '</div></div><div class="kv-track"><i style="width:' +
        Math.max(4, Math.round(bytes / maxB * 100)) + '%"></i></div><div class="bytes">' +
        (mb >= 1024 ? (mb / 1024).toFixed(2) + " GB" : mb.toFixed(1) + " MB") + "</div></div>";
    }
    document.getElementById("kv-board").innerHTML = kv;

    var spec = "<thead><tr><th>模型</th><th>参数</th><th>L</th><th>d</th><th>头</th><th>d_ff</th><th>V</th><th>ctx</th><th>Norm</th><th>位置</th><th>MLP</th><th>绑权</th><th>注意力细节</th></tr></thead><tbody>";
    for (i = 0; i < MODELS.length; i++) {
      m = MODELS[i];
      spec += "<tr><td>" + m.name + "</td><td class=\"num\">" + m.params + "</td><td class=\"num\">" + m.L +
        "</td><td class=\"num\">" + m.d + "</td><td>" + m.nQ + "Q/" + m.nKV + "KV</td><td class=\"num\">" +
        fmt(m.dFF) + "</td><td class=\"num\">" + fmt(m.V) + "</td><td class=\"num\">" + ctxLabel(m) +
        "</td><td>" + m.norm + "</td><td>" + m.pos + (m.ropeTheta ? " θ=" + fmt(m.ropeTheta) : "") +
        "</td><td>" + m.mlp + "</td><td>" + (m.tied ? "是" : "否") + "</td><td>" +
        (m.qkvBias ? "QKV Bias" : (m.qkNorm ? "QK-Norm" : (m.bias ? "有" : "无"))) + "</td></tr>";
    }
    spec += "</tbody>";
    document.getElementById("spec-table").innerHTML = spec;
    renderMath(document.getElementById("kv"));
    renderMath(document.getElementById("specs"));
  }

  function setModule(id, scrollDrill) {
    if (!id) return;
    state.moduleId = id;
    renderMacro();
    renderDrill();
    if (scrollDrill && window.matchMedia("(max-width: 1040px)").matches) {
      var pane = document.querySelector(".drill-pane");
      if (pane && pane.scrollIntoView) pane.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setModel(id) {
    state.modelId = id;
    renderModels();
    renderMacro();
    renderDrill();
    renderTables();
  }

  function bind() {
    document.getElementById("model-switch").addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-id]");
      if (btn) setModel(btn.getAttribute("data-id"));
    });
    document.getElementById("macro-overview").addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-mod]");
      if (btn) setModule(btn.getAttribute("data-mod"), true);
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowRight") {
        var n = MODULES[moduleIndex() + 1];
        if (n) setModule(n.id, false);
      } else if (ev.key === "ArrowLeft") {
        var p = MODULES[moduleIndex() - 1];
        if (p) setModule(p.id, false);
      }
    });
  }

  function init() {
    renderModels();
    renderMacro();
    renderDrill();
    renderTables();
    bind();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
