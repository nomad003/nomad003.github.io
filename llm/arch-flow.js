(function () {
  var TOKENS = ["The", "cat", "sat", "on"];
  var T = TOKENS.length;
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
      name: "GPT-2 Small",
      short: "GPT-2 S",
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
      name: "GPT-2 XL",
      short: "GPT-2 XL",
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
      short: "GPT-3",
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
      short: "LLaMA 2",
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
    }
  ];

  var STEPS = [
    { id: "tok", title: "分词" },
    { id: "embed", title: "词嵌入" },
    { id: "pos", title: "位置" },
    { id: "stream", title: "残差主干" },
    { id: "ln1", title: "Pre-Norm" },
    { id: "qkv", title: "Q / K / V" },
    { id: "rope", title: "RoPE" },
    { id: "attn", title: "因果注意力" },
    { id: "wo", title: "Concat · W_O" },
    { id: "res1", title: "残差 h₁" },
    { id: "ln2", title: "Pre-Norm ②" },
    { id: "mlp", title: "MLP" },
    { id: "res2", title: "残差 h₂" },
    { id: "head", title: "LM Head" },
    { id: "softmax", title: "下一个词" }
  ];

  var state = {
    modelId: "gpt2s",
    step: 0,
    play: false,
    timer: null,
    attnRow: 3,
    hoverCell: null
  };

  function model() {
    for (var i = 0; i < MODELS.length; i++) if (MODELS[i].id === state.modelId) return MODELS[i];
    return MODELS[0];
  }

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function val(seed, i, j) {
    return hash(seed * 19.13 + i * 7.1 + j * 3.7) * 2 - 1;
  }

  function color(v, masked) {
    if (masked) return "";
    var t = (v + 1) / 2;
    var a = 0.18 + t * 0.78;
    return "rgba(91,99,211," + a.toFixed(3) + ")";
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
        var style = masked ? "" : ' style="background:' + color(typeof v === "number" && opt.attn ? v * 2 - 1 : v, false) + '"';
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

  function attention(m) {
    var Q = [], K = [], V = [];
    var i, j;
    for (i = 0; i < T; i++) {
      Q.push(toyVec(11, i));
      K.push(toyVec(23, i));
      V.push(toyVec(37, i));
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

  function kvCols(m) {
    var ratio = m.nKV / m.nQ;
    return Math.max(2, Math.round(VIS * ratio));
  }

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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

  function highway(label, seed) {
    return '<div class="highway"><div class="highway-label"><span>残差主干 Residual Stream</span><span>' + label + "</span></div>" +
      matGrid(T, VIS, seed, { rowLabs: TOKENS }) +
      '<p class="skip-note">形状始终是 \\([T \\times d]\\)。旁路把旧向量原样加回去，梯度可以沿主干直接回传。</p></div>';
  }

  function stageWrap(id, kicker, title, body) {
    var idx = -1;
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) idx = i;
    var cls = "stage";
    if (idx === state.step) cls += " is-active";
    else cls += " is-dim";
    return '<section class="' + cls + '" id="stage-' + id + '" data-step="' + idx + '"><div class="stage-h"><h2>' + title +
      '</h2><p class="stage-k">' + kicker + "</p></div>" + body + "</section>";
  }

  function renderCanvas() {
    var m = model();
    var attn = attention(m);
    var kCols = kvCols(m);
    var html = "";

    html += stageWrap("tok", "01 输入", "分词：文本变成编号", tokenChips(m) +
      '<p class="stage-note">模型看不见字母，只看见词表里的整数。后面所有矩阵的行，都按这四个位置对齐。</p>');

    var vocab = '<div class="embed-lookup"><div class="vocab-col" aria-hidden="true">';
    for (var r = 0; r < 16; r++) vocab += '<div class="vrow' + (r === 2 || r === 6 || r === 9 || r === 13 ? " hit" : "") + '"></div>';
    vocab += "</div><div>" + matBlock("X = W_E[ids]", "[4 × " + m.d + "]", T, VIS, 3, { rowLabs: TOKENS }) +
      '<p class="stage-note">\\(W_E \\in \\mathbb{R}^{' + fmt(m.V) + " \\times " + m.d + "}\\)。每个 ID 取出一行，得到 \\(X\\)。图上只画出前 " + VIS + " 列。</p></div></div>";
    html += stageWrap("embed", "02 表示", "Embedding lookup", vocab);

    if (m.pos === "learned") {
      html += stageWrap("pos", "03 位置", "加上可学习绝对位置",
        '<div class="add-row">' + matBlock("W_E[ids]", "[4 × d]", T, VIS, 3, { rowLabs: TOKENS }) +
        '<span class="op">+</span>' + matBlock("W_P[0:4]", "[4 × d]", T, VIS, 5, { rowLabs: ["p0", "p1", "p2", "p3"] }) +
        '<span class="op">=</span>' + matBlock("x⁰", "[4 × d]", T, VIS, 8, { rowLabs: TOKENS }) + "</div>" +
        '<p class="stage-note">\\(x^0_t = W_E[\\mathrm{id}_t] + W_P[t]\\)。位置表长度等于上下文上限 ' + fmt(m.ctx) + "。</p>");
    } else {
      html += stageWrap("pos", "03 位置", "不加绝对位置表",
        matBlock("x⁰ = W_E[ids]", "[4 × " + m.d + "]", T, VIS, 3, { rowLabs: TOKENS }) +
        '<p class="stage-note">LLaMA 把位置放进注意力：稍后对 Q、K 做 RoPE。这里没有 \\(W_P\\)。</p>');
    }

    html += stageWrap("stream", "04 主干", "残差主干贯穿 × " + m.L + " 层",
      highway("x⁰  [4 × " + m.d + "]", 8) +
      '<p class="stage-note">每一层只往主干上加两项：注意力写出的增量，以及 MLP 写出的增量。层数 L=' + m.L + "。</p>");

    html += '<div class="block-frame">';
    html += '<p class="stage-k" style="margin:0 0 8px">一层 Decoder Block · 重复 ' + m.L + " 次</p>";

    var lnName = m.norm;
    html += stageWrap("ln1", "05 归一化", "Pre-Norm ① · " + lnName,
      '<div class="add-row">' + matBlock("x", "[4 × d]", T, VIS, 8, { rowLabs: TOKENS }) +
      '<span class="op">→</span>' + matBlock(lnName + "(x)", "[4 × d]", T, VIS, 9, { rowLabs: TOKENS }) + "</div>" +
      '<p class="stage-note">' + (m.norm === "LayerNorm"
        ? "LayerNorm：减均值、除标准差，再乘 \\(\\gamma\\)、加 \\(\\beta\\)。"
        : "RMSNorm：不减均值，只除 RMS，再乘 \\(\\gamma\\)。无 bias。") +
      " Pre-LN 把归一化放在子层前面，深层更稳。</p>");

    html += stageWrap("qkv", "06 投影", "Q / K / V 投影",
      '<div class="qkv-row">' +
      matBlock("Q = x W_Q", "[4 × " + (m.nQ * m.dHead) + "]", T, VIS, 12, { rowLabs: TOKENS }) +
      matBlock("K = x W_K", "[4 × " + (m.nKV * m.dHead) + "]", T, kCols, 14, { rowLabs: TOKENS }) +
      matBlock("V = x W_V", "[4 × " + (m.nKV * m.dHead) + "]", T, kCols, 16, { rowLabs: TOKENS }) +
      "</div><p class=\"stage-note\">Q 有 " + m.nQ + " 头，K/V 有 " + m.nKV + " 头。宽度按 \\(n_{kv}/n_q\\) 画：" +
      (m.nKV === m.nQ ? "三者同宽（MHA）。" : "K、V 明显变窄（" + m.attn + "），KV Cache 也按这个比例缩小。") +
      (m.bias ? " GPT 系列投影带 bias。" : " LLaMA 投影无 bias。") + "</p>");

    if (m.pos === "RoPE") {
      var q0 = toyVec(12, 3);
      var qr = rope(q0, 3, m.ropeTheta);
      html += stageWrap("rope", "07 旋转", "RoPE 作用在 Q 与 K",
        '<div class="rope-pair"><div class="rope-card"><b>位置 t=3 的一对分量</b><span>旋转前 (' +
        q0[0].toFixed(2) + ", " + q0[1].toFixed(2) + ")</span><br><span>旋转后 (" +
        qr[0].toFixed(2) + ", " + qr[1].toFixed(2) + ")</span></div>" +
        '<div class="rope-card"><b>公式</b><span>\\(\\theta=' + fmt(m.ropeTheta) + "\\)</span><br><span>二维平面按位置转角</span></div></div>" +
        '<p class="stage-note">\\(\\mathrm{RoPE}(q,t)\\) 只转 Q 和 K，不转 V。相对位置 \\(t-s\\) 会进入 \\(q_t^\\top k_s\\)。</p>');
    } else {
      html += stageWrap("rope", "07 旋转", "本模型不做 RoPE",
        '<p class="stage-note">GPT-2 / GPT-3 已在嵌入阶段写入绝对位置，Q、K 不再旋转。</p>');
    }

    var w = attn.weights;
    html += stageWrap("attn", "08 注意力", "因果自注意力矩阵乘",
      '<div class="attn-flow">' +
      '<div class="attn-line">' +
      matBlock("Q", "[4 × d_h]", T, 8, 12, { rowLabs: TOKENS }) +
      '<span class="op">×</span>' +
      matBlock("Kᵀ", "[d_h × 4]", 8, T, 14, { colLabs: TOKENS }) +
      '<span class="op">→</span>' +
      matBlock("A = softmax(QKᵀ/√d_h + M)", "[4 × 4]", T, T, 0, {
        attn: true, showNum: true, values: w, rowLabs: TOKENS, colLabs: TOKENS,
        mask: function (r, c) { return attn.scores[r][c] === -Infinity; },
        hot: function (r) { return r === state.attnRow; }
      }) +
      "</div><div class=\"attn-line\">" +
      matBlock("A", "[4 × 4]", T, T, 0, {
        attn: true, showNum: true, values: w, rowLabs: TOKENS, colLabs: TOKENS,
        mask: function (r, c) { return attn.scores[r][c] === -Infinity; },
        hot: function (r) { return r === state.attnRow; }
      }) +
      '<span class="op">×</span>' +
      matBlock("V", "[4 × d_h]", T, 8, 16, { rowLabs: TOKENS }) +
      '<span class="op">→</span>' +
      matBlock("头输出", "[4 × d_h]", T, 8, 18, { rowLabs: TOKENS }) +
      "</div></div>" +
      '<p class="attn-readout" id="attn-readout"></p>' +
      '<p class="stage-note">上三角（以及 GPT-3 局部窗外）先写成 \\(-\\infty\\)，Softmax 后变成 0。点一行，看这个 token 把权重分给哪些过去位置。' +
      (m.sparse ? " 当前按局部窗宽 2 示意 GPT-3 的带状稀疏层；相邻层仍是稠密因果注意力。" : "") +
      " 多头各自算完后在特征维拼接。</p>");

    html += stageWrap("wo", "09 写出", "Concat 与 W_O",
      '<div class="add-row">' + matBlock("Concat(heads)", "[4 × d]", T, VIS, 18, { rowLabs: TOKENS }) +
      '<span class="op">× W_O →</span>' + matBlock("AttnOut", "[4 × d]", T, VIS, 19, { rowLabs: TOKENS }) +
      "</div>");

    html += stageWrap("res1", "10 残差", "h₁ = x + AttnOut",
      '<div class="add-row">' + matBlock("x", "[4 × d]", T, VIS, 8, { rowLabs: TOKENS }) +
      '<span class="op">+</span>' + matBlock("AttnOut", "[4 × d]", T, VIS, 19, { rowLabs: TOKENS }) +
      '<span class="op">=</span></div>' + highway("h₁", 21));

    html += stageWrap("ln2", "11 归一化", "Pre-Norm ② · " + lnName,
      matBlock(lnName + "(h₁)", "[4 × d]", T, VIS, 22, { rowLabs: TOKENS }));

    if (m.mlp === "SwiGLU") {
      html += stageWrap("mlp", "12 前馈", "SwiGLU：双支路再收缩",
        '<div class="mlp-row">' +
        matBlock("W_gate", "[4 × " + m.dFF + "]", T, 18, 24, { rowLabs: TOKENS }) +
        matBlock("W_up", "[4 × " + m.dFF + "]", T, 18, 26, { rowLabs: TOKENS }) +
        "</div><div class=\"flow-line\">SiLU(W_gate) ⊙ W_up → 宽中间态</div>" +
        matBlock("hidden ⊙", "[4 × " + fmt(m.dFF) + "]", T, 18, 28, { rowLabs: TOKENS }) +
        '<div class="flow-line">× W_down → 回到 d</div>' +
        matBlock("MLPOut", "[4 × d]", T, VIS, 30, { rowLabs: TOKENS }) +
        '<p class="stage-note">\\(\\mathrm{SwiGLU}(x)=(\\mathrm{SiLU}(xW_g)\\odot xW_u)W_d\\)。中间宽度 ' + fmt(m.dFF) + "，比 4d 的记号更贴 LLaMA 实现。</p>");
    } else {
      html += stageWrap("mlp", "12 前馈", "MLP：d → 4d → d，GELU",
        '<div class="mlp-row">' +
        matBlock("x W_1", "[4 × " + fmt(m.dFF) + "]", T, 18, 24, { rowLabs: TOKENS }) +
        '<span class="op">GELU</span>' +
        matBlock("GELU(·)", "[4 × 4d]", T, 18, 26, { rowLabs: TOKENS }) +
        '<span class="op">× W_2</span>' +
        matBlock("MLPOut", "[4 × d]", T, VIS, 30, { rowLabs: TOKENS }) +
        "</div><p class=\"stage-note\">先扩到 \\(4d=" + fmt(m.dFF) + "\\)，GELU 后再投回 \\(d\\)。</p>");
    }

    html += stageWrap("res2", "13 残差", "h₂ = h₁ + MLPOut",
      '<div class="add-row">' + matBlock("h₁", "[4 × d]", T, VIS, 21, { rowLabs: TOKENS }) +
      '<span class="op">+</span>' + matBlock("MLPOut", "[4 × d]", T, VIS, 30, { rowLabs: TOKENS }) +
      '<span class="op">=</span></div>' + highway("h₂  交给下一层或输出头", 32));

    html += "</div>";

    var headTitle = m.tied ? "Final Norm → LM Head（与 W_E 绑权）" : "Final Norm → 独立 W_LM";
    html += stageWrap("head", "14 输出", headTitle,
      matBlock(m.norm + "(hᴸ)", "[4 × d]", T, VIS, 33, { rowLabs: TOKENS }) +
      '<div class="flow-line">最后一行（"on"）乘 ' + (m.tied ? "W_Eᵀ" : "W_LM") + " 得到词表 logits</div>" +
      matBlock(m.tied ? "W_Eᵀ" : "W_LM", "[" + m.d + " × " + fmt(m.V) + "]", 8, 16, 35, {}) +
      (m.tied
        ? '<div class="tie-link">Weight Tying：输出矩阵就是嵌入矩阵的转置，参数共用</div>'
        : '<div class="tie-link">Untied：W_LM 与 W_E 分开训练</div>'));

    var bars = '<div class="prob-bars">';
    for (var i = 0; i < NEXT.length; i++) {
      bars += '<div class="prob-row"><span>"' + NEXT[i].t + '"</span><span class="bar"><i style="width:' +
        Math.round(NEXT[i].p * 100) + '%"></i></span><span class="p">' + NEXT[i].p.toFixed(2) + "</span></div>";
    }
    bars += "</div>";
    html += stageWrap("softmax", "15 预测", "Softmax：下一个词分布",
      '<p class="stage-note">只取最后一行 logits，\\(p=\\mathrm{softmax}(z)\\)。示意分布，用来看「on 后面更常接什么」。</p>' + bars);

    document.getElementById("arch-canvas").innerHTML = html;
    bindAttn();
    bindStages();
    updateAttnReadout(attn);
    renderMath(document.getElementById("arch-canvas"));
  }

  function bindStages() {
    var stages = document.querySelectorAll(".stage");
    for (var i = 0; i < stages.length; i++) {
      stages[i].addEventListener("click", function (ev) {
        if (ev.target.closest(".mat.attn")) return;
        var idx = Number(this.getAttribute("data-step"));
        if (isFinite(idx)) setStep(idx, false);
      });
    }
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
    if (ev.type === "click" && state.step !== 7) {
      setStep(7, false);
      return;
    }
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

  function inspectCopy(m, step) {
    var id = STEPS[step].id;
    var d = m.d, L = m.L;
    var map = {
      tok: {
        inT: "字符串 \"The cat sat on\"",
        outT: "ids ∈ ℕ⁴",
        f: "\\(\\mathrm{id}_t = \\mathrm{Tokenizer}(s)_t\\)",
        what: "按词表切成 token，再换成整数。本页固定 4 个英文词，方便把每一行对上名字。",
        why: "神经网络只对数字做矩阵乘。词表大小 V 决定嵌入表有多高。",
        diff: "GPT-2/3 用约 50257 的 BPE；LLaMA 2 用 32000；LLaMA 3 扩到 128256。"
      },
      embed: {
        inT: "ids [4]",
        outT: "X [4 × " + d + "]",
        f: "\\(X_t = W_E[\\mathrm{id}_t],\\quad W_E\\in\\mathbb{R}^{V\\times d}\\)",
        what: "每个编号取出嵌入表的一行。四行叠起来就是输入矩阵。",
        why: "离散符号先变成可加减的向量，语义相近的词在训练后会靠近。",
        diff: "V 与 d 随模型变；取行这件事本身三家相同。"
      },
      pos: m.pos === "learned" ? {
        inT: "X [4 × d]",
        outT: "x⁰ [4 × d]",
        f: "\\(x^0_t = X_t + W_P[t]\\)",
        what: "把位置 t 的一行加到词向量上，让相同的词在不同位置不再完全一样。",
        why: "自注意力本身对顺序不敏感，必须另给位置信号。",
        diff: "GPT-2 上下文 1024，GPT-3 为 2048。LLaMA 不用这张表。"
      } : {
        inT: "X [4 × d]",
        outT: "x⁰ = X",
        f: "\\(x^0 = W_E[\\mathrm{ids}]\\)",
        what: "LLaMA 在嵌入后不加绝对位置向量。",
        why: "位置改由 RoPE 写进 Q、K 的夹角，外推到更长上下文更自然。",
        diff: "LLaMA 2 的 RoPE 底数常用 10000；LLaMA 3 提到 500000。"
      },
      stream: {
        inT: "x⁰ [4 × d]",
        outT: "每层仍是 [4 × d]",
        f: "\\(h_1=x+\\mathrm{Attn}(\\mathrm{Norm}(x)),\\; h_2=h_1+\\mathrm{MLP}(\\mathrm{Norm}(h_1))\\)",
        what: "残差主干是一条宽度为 d 的信息公路。子层只学习「往上加什么」。",
        why: "加法让梯度有直通路，深层不容易梯度消失；旧信息也不必被每一层重写。",
        diff: "三家都用残差。差别在 Norm、注意力和 MLP 的内部。"
      },
      ln1: {
        inT: "x [4 × d]",
        outT: "Norm(x) [4 × d]",
        f: m.norm === "LayerNorm"
          ? "\\(\\mathrm{LN}(x)=\\gamma\\odot\\frac{x-\\mu}{\\sqrt{\\sigma^2+\\varepsilon}}+\\beta\\)"
          : "\\(\\mathrm{RMS}(x)=\\gamma\\odot\\frac{x}{\\sqrt{\\frac1d\\|x\\|_2^2+\\varepsilon}}\\)",
        what: "先把每个 token 的向量尺度稳住，再送进注意力。",
        why: "Pre-Norm 让残差主干保持近似恒等，深层 Transformer 更好训。",
        diff: "GPT-2/3 用 LayerNorm（含 β）；LLaMA 用 RMSNorm，且无 bias。"
      },
      qkv: {
        inT: "Norm(x) [4 × d]",
        outT: "Q [4 × " + (m.nQ * m.dHead) + "], K/V [4 × " + (m.nKV * m.dHead) + "]",
        f: "\\(Q=xW_Q,\\; K=xW_K,\\; V=xW_V\\)",
        what: "同一条隐藏向量投出三套角色：查询、键、值。",
        why: "Q 问「我要找什么」，K 回答「我有什么」，V 是被加权求和的内容。",
        diff: m.nKV === m.nQ
          ? "当前是 MHA，Q/K/V 头数相同。"
          : "当前是 " + m.attn + "。K/V 头更少，图上矩阵更窄，Cache 更小。"
      },
      rope: m.pos === "RoPE" ? {
        inT: "Q, K",
        outT: "旋转后的 Q, K",
        f: "\\(\\begin{pmatrix}q'_{2i}\\\\q'_{2i+1}\\end{pmatrix}=R(t,\\theta_i)\\begin{pmatrix}q_{2i}\\\\q_{2i+1}\\end{pmatrix}\\)",
        what: "把每对分量看成平面向量，按位置 t 旋转。",
        why: "内积只依赖相对位置，不必再学一张绝对位置表。",
        diff: "只出现在 LLaMA。θ 在 LLaMA 3 为 500000。"
      } : {
        inT: "Q, K",
        outT: "原样进入打分",
        f: "\\(\\mathrm{score}_{ij}=q_i^\\top k_j/\\sqrt{d_h}\\)",
        what: "GPT 系列跳过这一步。",
        why: "位置已经加在 x⁰ 里。",
        diff: "与 LLaMA 的 RoPE 相对。"
      },
      attn: {
        inT: "Q [4 × d_h], Kᵀ [d_h × 4], V [4 × d_h]",
        outT: "头输出 [4 × d_h]，多头拼回 [4 × d]",
        f: "\\(A=\\mathrm{softmax}(QK^\\top/\\sqrt{d_h}+M),\\; O=AV\\)",
        what: "每个 token 用自己的 Q 去对所有可见 K 打分，再按权重混合 V。",
        why: "因果掩码保证生成时看不见未来。除以 √d_h 防止点积过大、Softmax 过尖。",
        diff: m.sparse
          ? "GPT-3 在稠密层与局部带状稀疏层之间交替。"
          : (m.nKV === m.nQ ? "稠密因果 MHA。" : "GQA：多组 Q 共享同一组 K/V。")
      },
      wo: {
        inT: "Concat heads [4 × d]",
        outT: "AttnOut [4 × d]",
        f: "\\(\\mathrm{AttnOut}=\\mathrm{Concat}(O_1,\\ldots,O_H)W_O\\)",
        what: "各头看到的子空间拼回去，再混合一次。",
        why: "多头让不同关系可以并行出现；W_O 把它们写回残差宽度。",
        diff: "头数 H 与 d_head 随模型变，公式相同。"
      },
      res1: {
        inT: "x 与 AttnOut，皆 [4 × d]",
        outT: "h₁ [4 × d]",
        f: "\\(h_1 = x + \\mathrm{AttnOut}\\)",
        what: "注意力的结果加回主干，而不是替换主干。",
        why: "即使 AttnOut 接近 0，h₁ 仍保留 x。反向时 ∂L/∂x 含有直通项。",
        diff: "三家相同。"
      },
      ln2: {
        inT: "h₁ [4 × d]",
        outT: "Norm(h₁) [4 × d]",
        f: "第二次 Pre-Norm，公式与第一次相同",
        what: "MLP 之前再稳一次尺度。",
        why: "两个子层各自吃归一化后的输入，残差仍走未归一化的主干。",
        diff: m.norm
      },
      mlp: m.mlp === "SwiGLU" ? {
        inT: "Norm(h₁) [4 × d]",
        outT: "MLPOut [4 × d]",
        f: "\\(\\mathrm{SwiGLU}(x)=(\\mathrm{SiLU}(xW_g)\\odot xW_u)W_d\\)",
        what: "一条支路做门控，一条支路提供内容，逐元素相乘后再投回 d。",
        why: "门控让网络按位置决定哪些中间特征放行。",
        diff: "LLaMA 用 SwiGLU，中间宽 " + fmt(m.dFF) + "。"
      } : {
        inT: "Norm(h₁) [4 × d]",
        outT: "MLPOut [4 × d]",
        f: "\\(\\mathrm{MLP}(x)=\\mathrm{GELU}(xW_1+b_1)W_2+b_2\\)",
        what: "先扩到 4d，非线性，再缩回 d。每个 token 独立做，不混合序列。",
        why: "注意力负责交流，MLP 负责在每个位置上做特征变换。",
        diff: "GPT-2/3 用 GELU 与 4d；有 bias。"
      },
      res2: {
        inT: "h₁ 与 MLPOut",
        outT: "h₂ [4 × d]",
        f: "\\(h_2 = h_1 + \\mathrm{MLPOut}\\)",
        what: "第二次残差相加，得到这一层的输出，交给下一层。",
        why: "与第一次残差同一理由：主干不断，增量可学。",
        diff: "重复 L=" + L + " 次。"
      },
      head: {
        inT: "hᴸ [4 × d]",
        outT: "logits [4 × V]",
        f: m.tied ? "\\(z = \\mathrm{Norm}(h^L) W_E^\\top\\)" : "\\(z = \\mathrm{Norm}(h^L) W_{LM}\\)",
        what: "最后一次归一化后，把隐藏向量投到词表每一项上。",
        why: "每个词表项得到一个分数，表示「下一个 token 是它」的未归一化证据。",
        diff: m.tied ? "GPT-2/3 绑权，输出头就是嵌入表转置。" : "LLaMA 不绑权，W_LM 独立。"
      },
      softmax: {
        inT: "最后一行 logits [V]",
        outT: "下一个词概率",
        f: "\\(p(v)=\\frac{e^{z_v}}{\\sum_{v'}e^{z_{v'}}}\\)",
        what: "只拿位置 \"on\" 的那一行做 Softmax，得到下一个词分布。",
        why: "训练时对真实下一个词做交叉熵；推理时从该分布采样或取最大。",
        diff: "词表大小改变分布的支撑集，机制相同。"
      }
    };
    return map[id];
  }

  function renderInspect() {
    var m = model();
    var step = STEPS[state.step];
    var c = inspectCopy(m, state.step);
    var html = "<h2>" + (state.step + 1) + " / " + STEPS.length + " · " + step.title + "</h2>";
    html += "<h3>输入张量</h3><p><code>" + c.inT + "</code></p>";
    html += "<h3>输出张量</h3><p><code>" + c.outT + "</code></p>";
    html += "<h3>核心公式</h3><div class=\"formula\">" + c.f + "</div>";
    html += "<h3>这一步在干什么</h3><p>" + c.what + "</p>";
    html += "<h3>为什么这样设计</h3><p>" + c.why + "</p>";
    html += "<h3>GPT-2 / GPT-3 / LLaMA 差异</h3><p>" + c.diff + "</p>";
    var box = document.getElementById("arch-inspect");
    box.innerHTML = html;
    renderMath(box);
  }

  function renderModels() {
    var html = "";
    for (var i = 0; i < MODELS.length; i++) {
      var m = MODELS[i];
      html += '<button class="model-chip" type="button" role="tab" data-id="' + m.id + '" aria-selected="' +
        (m.id === state.modelId ? "true" : "false") + '">' + m.short + "</button>";
    }
    document.getElementById("model-switch").innerHTML = html;
    var m = model();
    document.getElementById("model-spec").textContent =
      m.name + " · " + m.params + " · L=" + m.L + " · d=" + m.d + " · " + m.nQ + "Q/" + m.nKV +
      "KV · d_head=" + m.dHead + " · d_ff=" + m.dFF + " · V=" + fmt(m.V) + " · ctx=" + fmt(m.ctx) +
      " · " + m.norm + " · " + m.pos + " · " + m.attn + " · " + m.mlp +
      (m.tied ? " · Weight Tying" : " · Untied") + (m.bias ? "" : " · no bias");
  }

  function renderPills() {
    var html = "";
    for (var i = 0; i < STEPS.length; i++) {
      html += '<li><button type="button" data-i="' + i + '" class="' + (i === state.step ? "on" : "") + '">' +
        (i + 1) + " " + STEPS[i].title + "</button></li>";
    }
    document.getElementById("step-pills").innerHTML = html;
    document.getElementById("step-now").textContent = "当前：" + STEPS[state.step].title;
    document.getElementById("btn-prev").disabled = state.step === 0;
    document.getElementById("btn-next").disabled = state.step === STEPS.length - 1 && !state.play;
  }

  function renderTables() {
    document.getElementById("gen-table").innerHTML =
      "<thead><tr><th></th><th>GPT-2</th><th>GPT-3</th><th>LLaMA 2 / 3</th></tr></thead><tbody>" +
      "<tr><td>归一化</td><td>Pre-LN · LayerNorm</td><td>Pre-LN · LayerNorm</td><td>Pre-Norm · RMSNorm</td></tr>" +
      "<tr><td>位置</td><td>可学习绝对位置</td><td>可学习绝对位置</td><td>RoPE，嵌入后不加 W_P</td></tr>" +
      "<tr><td>注意力</td><td>稠密 MHA</td><td>稠密与局部带状稀疏交替</td><td>LLaMA 2 为 MHA；LLaMA 3 为 GQA</td></tr>" +
      "<tr><td>前馈</td><td>GELU，宽 4d</td><td>GELU，宽 4d</td><td>SwiGLU，宽见规格表</td></tr>" +
      "<tr><td>偏置 / 绑权</td><td>有 bias，Weight Tying</td><td>有 bias，Weight Tying</td><td>无 bias，输出头不绑权</td></tr>" +
      "<tr><td>上下文</td><td>1024</td><td>2048</td><td>4096 / 8192</td></tr>" +
      "</tbody>";

    var maxB = 0;
    var seq = 4096;
    var rows = [];
    for (var i = 0; i < MODELS.length; i++) {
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

    var spec = "<thead><tr><th>模型</th><th>参数</th><th>L</th><th>d</th><th>头</th><th>d_ff</th><th>V</th><th>ctx</th><th>Norm</th><th>位置</th><th>MLP</th><th>绑权</th></tr></thead><tbody>";
    for (i = 0; i < MODELS.length; i++) {
      m = MODELS[i];
      spec += "<tr><td>" + m.name + "</td><td class=\"num\">" + m.params + "</td><td class=\"num\">" + m.L +
        "</td><td class=\"num\">" + m.d + "</td><td>" + m.nQ + "Q/" + m.nKV + "KV</td><td class=\"num\">" +
        fmt(m.dFF) + "</td><td class=\"num\">" + fmt(m.V) + "</td><td class=\"num\">" + fmt(m.ctx) +
        "</td><td>" + m.norm + "</td><td>" + m.pos + (m.ropeTheta ? " θ=" + fmt(m.ropeTheta) : "") +
        "</td><td>" + m.mlp + "</td><td>" + (m.tied ? "是" : "否") + "</td></tr>";
    }
    spec += "</tbody>";
    document.getElementById("spec-table").innerHTML = spec;
    renderMath(document.getElementById("kv"));
    renderMath(document.getElementById("specs"));
  }

  function focusStep() {
    var el = document.getElementById("stage-" + STEPS[state.step].id);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function setStep(i, scroll) {
    state.step = Math.max(0, Math.min(STEPS.length - 1, i));
    renderCanvas();
    renderInspect();
    renderPills();
    if (scroll) focusStep();
  }

  function setModel(id) {
    state.modelId = id;
    renderModels();
    renderCanvas();
    renderInspect();
    renderTables();
  }

  function stopPlay() {
    state.play = false;
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
    var btn = document.getElementById("btn-play");
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "自动播放";
  }

  function startPlay() {
    state.play = true;
    var btn = document.getElementById("btn-play");
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "暂停";
    state.timer = setInterval(function () {
      if (state.step >= STEPS.length - 1) {
        stopPlay();
        return;
      }
      setStep(state.step + 1, true);
    }, 2200);
  }

  function bind() {
    document.getElementById("model-switch").addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-id]");
      if (btn) setModel(btn.getAttribute("data-id"));
    });
    document.getElementById("step-pills").addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-i]");
      if (btn) setStep(Number(btn.getAttribute("data-i")), true);
    });
    document.getElementById("btn-prev").addEventListener("click", function () {
      stopPlay();
      setStep(state.step - 1, true);
    });
    document.getElementById("btn-next").addEventListener("click", function () {
      stopPlay();
      setStep(state.step + 1, true);
    });
    document.getElementById("btn-play").addEventListener("click", function () {
      if (state.play) stopPlay();
      else startPlay();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowRight") {
        stopPlay();
        setStep(state.step + 1, true);
      } else if (ev.key === "ArrowLeft") {
        stopPlay();
        setStep(state.step - 1, true);
      }
    });
  }

  function init() {
    renderModels();
    renderPills();
    renderCanvas();
    renderInspect();
    renderTables();
    bind();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
