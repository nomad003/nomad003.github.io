(function () {
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  var key = "theme";

  function stored() {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function system() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    if (btn) {
      var toDark = theme !== "dark";
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", toDark ? "切换到深色" : "切换到浅色");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#101012" : "#F7F6F3");
  }

  var params = new URLSearchParams(location.search);
  var query = params.get("theme");
  var saved = stored();
  var initial = query === "light" || query === "dark"
    ? query
    : saved === "light" || saved === "dark"
      ? saved
      : system();
  apply(initial);

  var media = window.matchMedia("(prefers-color-scheme: dark)");
  if (media.addEventListener) {
    media.addEventListener("change", function () {
      if (query === "light" || query === "dark") return;
      var value = stored();
      if (value !== "light" && value !== "dark") apply(system());
    });
  }

  if (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key, next);
      } catch (e) {}
      apply(next);
    });
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderNotes(topic) {
    var items = topic.items || [];
    if (!items.length) {
      return '<p class="empty">持续整理中</p>';
    }
    var html = '<div class="note-chips">';
    for (var i = 0; i < items.length; i++) {
      var item = items[i] || {};
      var title = esc(item.title || "");
      if (item.href) {
        var extra = /^https?:/i.test(item.href) ? ' rel="noreferrer"' : "";
        html += '<a class="note-chip" href="' + esc(item.href) + '"' + extra + ">" + title + "</a>";
      } else {
        html += '<span class="note-chip">' + title + "</span>";
      }
    }
    html += "</div>";
    return html;
  }

  function renderLearning() {
    var grid = document.getElementById("learn-grid");
    var data = window.LEARNING;
    if (!grid || !data || !data.length) return;
    var html = "";
    for (var i = 0; i < data.length; i++) {
      var col = data[i];
      var href = esc(col.href || "#");
      html += '<article class="note-col" id="learn-' + esc(col.id) + '">';
      html += '<header class="note-h">';
      html += '<h3><a href="' + href + '">' + esc(col.title) + " →</a></h3>";
      if (col.count) html += '<span class="count">' + esc(col.count) + "</span>";
      html += "</header>";
      if (col.blurb) html += '<p class="note-blurb">' + esc(col.blurb) + "</p>";
      html += renderNotes(col);
      html += "</article>";
    }
    grid.innerHTML = html;
  }

  renderLearning();
})();
