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

  var today = document.getElementById("today");
  if (today) {
    var d = new Date();
    var weeks = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    today.textContent = (d.getMonth() + 1) + "月" + d.getDate() + "日 " + weeks[d.getDay()];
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
    var html = '<ul class="notes">';
    for (var i = 0; i < items.length; i++) {
      var item = items[i] || {};
      var title = esc(item.title || "");
      var note = item.note ? '<p class="note-n">' + esc(item.note) + "</p>" : "";
      var kind = item.kind ? '<span class="note-k">' + esc(item.kind) + "</span>" : "";
      var inner = kind + '<span class="note-t">' + title + "</span>" + note;
      if (item.href) {
        var extra = /^https?:/i.test(item.href) ? ' rel="noreferrer"' : "";
        html += '<li><a class="note" href="' + esc(item.href) + '"' + extra + ">" + inner + "</a></li>";
      } else {
        html += '<li><div class="note">' + inner + "</div></li>";
      }
    }
    html += "</ul>";
    return html;
  }

  function renderLearning(filter) {
    var grid = document.getElementById("learn-grid");
    var data = window.LEARNING;
    if (!grid || !data || !data.length) return;
    var topic = filter || "all";
    grid.classList.toggle("is-filtered", topic !== "all");
    var html = "";
    for (var i = 0; i < data.length; i++) {
      var col = data[i];
      if (topic !== "all" && col.id !== topic) continue;
      html += '<article class="note-col" id="learn-' + esc(col.id) + '">';
      html += '<header class="note-h"><h3>' + esc(col.title) + "</h3><span>" + esc(col.en || "") + "</span></header>";
      if (col.blurb) html += '<p class="note-blurb">' + esc(col.blurb) + "</p>";
      html += renderNotes(col);
      html += "</article>";
    }
    grid.innerHTML = html;
  }

  var filters = document.getElementById("learn-filters");
  if (filters) {
    filters.addEventListener("click", function (event) {
      var button = event.target.closest("[data-topic]");
      if (!button) return;
      var topic = button.getAttribute("data-topic");
      var tabs = filters.querySelectorAll("[data-topic]");
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i] === button;
        tabs[i].classList.toggle("on", on);
        tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      }
      renderLearning(topic);
    });
  }

  renderLearning("all");

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".top-nav a"));
  var sections = navLinks.map(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) !== "#") return null;
    return document.querySelector(href);
  }).filter(Boolean);

  function spy() {
    if (!sections.length) return;
    var line = 96;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= line) current = sections[i];
    }
    navLinks.forEach(function (a) {
      var on = current && a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("on", on);
    });
  }

  if (sections.length) {
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("hashchange", spy);
  }
})();
