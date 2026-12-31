(function () {
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function eraOf(year) {
    if (year <= 1999) return "1975";
    if (year < 2010) return "2000";
    if (year < 2020) return "2010";
    return "2020";
  }

  function haystack(entry) {
    return [
      entry.title,
      entry.authors,
      entry.venue,
      entry.category,
      entry.year,
      (entry.tags || []).join(" "),
      entry.summary,
      entry.whyItMatters,
      entry.award || ""
    ].join(" ").toLowerCase();
  }

  function tagsHtml(tags) {
    if (!tags || !tags.length) return "";
    var html = '<p class="se-tags">';
    for (var i = 0; i < tags.length; i++) {
      html += '<span class="se-tag">' + esc(tags[i]) + "</span>";
    }
    return html + "</p>";
  }

  function entryHtml(entry) {
    var award = entry.award
      ? '<span class="se-badge strong">' + esc(entry.award) + "</span>"
      : "";
    return (
      '<article class="se-entry">' +
        '<div class="se-badges">' +
          '<span class="se-badge">' + esc(entry.year) + "</span>" +
          '<span class="se-badge">' + esc(entry.venue) + "</span>" +
          '<span class="se-badge">' + esc(entry.category) + "</span>" +
          award +
        "</div>" +
        '<p class="se-title"><a href="' + esc(entry.url) + '" rel="noreferrer">' + esc(entry.title) + "</a></p>" +
        '<p class="se-authors">' + esc(entry.authors) + "</p>" +
        tagsHtml(entry.tags) +
        '<p class="se-note"><span class="se-note-k">做了什么</span>' + esc(entry.summary) + "</p>" +
        '<p class="se-why"><span class="se-note-k">为什么重要</span>' + esc(entry.whyItMatters) + "</p>" +
      "</article>"
    );
  }

  function renderArchive() {
    var root = document.getElementById("testing-archive");
    var payload = window.SE_TESTING;
    var data = payload && payload.papers;
    if (!root || !data || !data.length) return;

    var state = {
      cat: "全部",
      era: "全部",
      award: "全部",
      sort: "desc",
      q: ""
    };

    function matches(entry) {
      if (state.cat !== "全部" && entry.categoryKey !== state.cat) return false;
      if (state.era !== "全部" && eraOf(entry.year) !== state.era) return false;
      if (state.award === "仅看获奖论文" && !entry.award) return false;
      var kw = state.q.trim().toLowerCase();
      if (kw && haystack(entry).indexOf(kw) === -1) return false;
      return true;
    }

    function paint() {
      var filtered = data.filter(matches).slice().sort(function (a, b) {
        var year = state.sort === "asc" ? a.year - b.year : b.year - a.year;
        return year || a.title.localeCompare(b.title);
      });
      var count = document.getElementById("testing-count");
      var order = state.sort === "asc" ? "从旧到新" : "从新到旧";
      if (count) {
        count.textContent = "当前显示 " + filtered.length + " 篇，按发表年份" + order + "排列。全库共 " + data.length + " 篇。";
      }
      if (!filtered.length) {
        root.innerHTML = '<p class="se-empty">没有符合当前筛选条件的论文。换一个方向、年份、奖项或关键词试试。</p>';
        return;
      }
      var html = "";
      var currentYear = null;
      var bucket = [];
      function flush() {
        if (currentYear == null) return;
        html += '<section class="se-year">';
        html += '<h3 class="se-year-h"><span>' + currentYear + '</span><span class="se-year-n">' + bucket.length + " 篇</span></h3>";
        for (var i = 0; i < bucket.length; i++) html += entryHtml(bucket[i]);
        html += "</section>";
      }
      for (var i = 0; i < filtered.length; i++) {
        var entry = filtered[i];
        if (entry.year !== currentYear) {
          flush();
          currentYear = entry.year;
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

    var filters = document.getElementById("testing-filters");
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

    var search = document.getElementById("testing-search");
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
