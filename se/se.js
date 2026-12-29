(function () {
  var CONF_NAME = {
    ICSE: "ICSE MIP",
    FSE: "FSE Test of Time",
    ASE: "ASE MIP",
    ISSTA: "ISSTA Impact",
    SIGSOFT: "SIGSOFT Impact"
  };
  var CONF_ORDER = { ICSE: 0, FSE: 1, ASE: 2, ISSTA: 3, SIGSOFT: 4 };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function decadeOf(year) {
    if (year <= 1989) return "1980";
    if (year < 2000) return "1990";
    if (year < 2010) return "2000";
    if (year < 2020) return "2010";
    return "2020";
  }

  function haystack(entry) {
    return [
      entry.title,
      entry.authors,
      entry.note,
      entry.venue,
      entry.y,
      entry.oy,
      entry.t,
      entry.c,
      CONF_NAME[entry.c] || "",
      entry.k
    ].join(" ").toLowerCase();
  }

  function entryHtml(entry) {
    var kind = entry.k !== "获奖"
      ? '<span class="se-badge">' + esc(entry.k) + "</span>"
      : "";
    return (
      '<article class="se-entry">' +
        '<div class="se-badges">' +
          '<span class="se-badge strong">' + esc(CONF_NAME[entry.c] || entry.c) + "</span>" +
          kind +
          '<span class="se-badge">' + esc(entry.t) + "</span>" +
        "</div>" +
        '<p class="se-title">' + esc(entry.title) + "</p>" +
        '<p class="se-authors">' + esc(entry.authors) + "</p>" +
        '<p class="se-meta">原文发表：' + esc(entry.venue) + " · " + esc(entry.oy) + "</p>" +
        '<p class="se-note">' + esc(entry.note) + "</p>" +
      "</article>"
    );
  }

  function renderArchive() {
    var root = document.getElementById("se-archive");
    var data = window.SE_PAPERS;
    if (!root || !data || !data.length) return;

    var state = {
      conf: "全部",
      decade: "全部",
      topic: "全部",
      kind: "全部",
      q: ""
    };

    function matches(entry) {
      if (state.conf !== "全部" && entry.c !== state.conf) return false;
      if (state.decade !== "全部" && decadeOf(entry.y) !== state.decade) return false;
      if (state.topic !== "全部" && entry.t !== state.topic) return false;
      if (state.kind === "仅获奖" && entry.k !== "获奖") return false;
      if (state.kind === "荣誉提名与回顾奖" && entry.k === "获奖") return false;
      var kw = state.q.trim().toLowerCase();
      if (kw && haystack(entry).indexOf(kw) === -1) return false;
      return true;
    }

    function paint() {
      var filtered = data.filter(matches).slice().sort(function (a, b) {
        return b.y - a.y || (CONF_ORDER[a.c] - CONF_ORDER[b.c]) || a.title.localeCompare(b.title);
      });
      var count = document.getElementById("se-count");
      if (count) {
        count.textContent = "当前显示 " + filtered.length + " 条，按颁奖年份从新到旧排列。全库共 " + data.length + " 条。";
      }
      if (!filtered.length) {
        root.innerHTML = '<p class="se-empty">没有符合当前筛选条件的论文。换一个会议、年代、主题或关键词试试。</p>';
        return;
      }
      var html = "";
      var currentYear = null;
      var bucket = [];
      function flush() {
        if (currentYear == null) return;
        html += '<section class="se-year">';
        html += '<h3 class="se-year-h"><span>' + currentYear + '</span><span class="se-year-n">颁奖 · ' + bucket.length + " 条</span></h3>";
        for (var i = 0; i < bucket.length; i++) html += entryHtml(bucket[i]);
        html += "</section>";
      }
      for (var i = 0; i < filtered.length; i++) {
        var entry = filtered[i];
        if (entry.y !== currentYear) {
          flush();
          currentYear = entry.y;
          bucket = [];
        }
        bucket.push(entry);
      }
      flush();
      root.innerHTML = html;
    }

    function setPressed(group, value) {
      var buttons = document.querySelectorAll('[data-filter="' + group + '"]');
      for (var i = 0; i < buttons.length; i++) {
        var on = buttons[i].getAttribute("data-value") === value;
        buttons[i].classList.toggle("is-on", on);
        buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
    }

    var filters = document.getElementById("se-filters");
    if (filters) {
      filters.addEventListener("click", function (event) {
        var btn = event.target.closest ? event.target.closest("[data-filter]") : null;
        if (!btn) return;
        var group = btn.getAttribute("data-filter");
        var value = btn.getAttribute("data-value");
        state[group] = value;
        setPressed(group, value);
        paint();
      });
    }

    var search = document.getElementById("se-search");
    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value || "";
        paint();
      });
    }

    paint();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderArchive);
  } else {
    renderArchive();
  }
})();
