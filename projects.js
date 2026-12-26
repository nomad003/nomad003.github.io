(function () {
  var USER = "nomad003";
  var DATA_URL = "data/github-repos.json";
  var OVERRIDES_URL = "data/github-repos-overrides.json";
  var API_URL = "https://api.github.com/users/" + USER + "/repos?per_page=100&type=owner&sort=updated";
  var CACHE_KEY = "nomad003.github-repos.v1";
  var CACHE_MS = 60 * 60 * 1000;
  var list = document.getElementById("proj-list");
  if (!list) return;

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeHref(value) {
    var href = String(value == null ? "" : value).trim();
    if (!href) return "";
    if (href === "./" || href.charAt(0) === "#" || href.indexOf("./") === 0) return href;
    if (/^https?:\/\//i.test(href)) return href;
    if (href.charAt(0) === "/" && href.charAt(1) !== "/") return href;
    return "";
  }

  function hostLabel(url) {
    try {
      var host = new URL(url).hostname || "";
      return host.indexOf("www.") === 0 ? host.slice(4) : host;
    } catch (e) {
      return "";
    }
  }

  function includeRepo(repo) {
    return repo && repo.name && !repo.fork && !repo.archived && !repo.private && !repo.disabled;
  }

  function applyOverride(item, override) {
    if (!override) return item;
    var merged = {};
    var key;
    for (key in item) {
      if (Object.prototype.hasOwnProperty.call(item, key)) merged[key] = item[key];
    }
    ["name", "description", "href", "tag", "tagHref", "pin"].forEach(function (field) {
      if (override[field] != null && override[field] !== "") merged[field] = override[field];
    });
    return merged;
  }

  function toProject(repo, overrides) {
    var name = String(repo.name);
    var htmlUrl = safeHref(repo.html_url) || ("https://github.com/" + USER + "/" + name);
    var homepage = safeHref(repo.homepage);
    var item = {
      repo: name,
      name: name,
      description: String(repo.description || "").trim(),
      href: htmlUrl,
      tag: homepage ? hostLabel(homepage) || "GitHub" : "GitHub",
      tagHref: homepage || htmlUrl,
      stars: Number(repo.stargazers_count || 0),
      pushedAt: repo.pushed_at || "",
      pin: ""
    };
    return applyOverride(item, overrides && overrides[name]);
  }

  function pinRank(item) {
    if (item.pin === "start") return 0;
    if (item.pin === "end") return 2;
    return 1;
  }

  function sortProjects(items) {
    return items.slice().sort(function (a, b) {
      var pin = pinRank(a) - pinRank(b);
      if (pin) return pin;
      var tb = Date.parse(b.pushedAt || "") || 0;
      var ta = Date.parse(a.pushedAt || "") || 0;
      if (tb !== ta) return tb - ta;
      var stars = (b.stars || 0) - (a.stars || 0);
      if (stars) return stars;
      return String(a.repo || "").localeCompare(String(b.repo || ""));
    });
  }

  function buildProjects(repos, overrides) {
    var projects = [];
    for (var i = 0; i < repos.length; i++) {
      if (includeRepo(repos[i])) projects.push(toProject(repos[i], overrides || {}));
    }
    return sortProjects(projects);
  }

  function render(projects) {
    if (!projects || !projects.length) return false;
    var html = "";
    for (var i = 0; i < projects.length; i++) {
      var item = projects[i] || {};
      var name = esc(item.name || item.repo || "");
      var desc = esc(item.description || "");
      var tag = esc(item.tag || "GitHub");
      var href = safeHref(item.href);
      var tagHref = safeHref(item.tagHref);
      var nameRel = href.indexOf("http") === 0 ? ' rel="noreferrer"' : "";
      var tagRel = tagHref.indexOf("http") === 0 ? ' rel="noreferrer"' : "";
      html += '<div class="proj-row">';
      html += href
        ? '<a class="proj-name"' + nameRel + ' href="' + esc(href) + '">' + name + "</a>"
        : '<span class="proj-name">' + name + "</span>";
      html += '<span class="proj-desc">' + desc + "</span>";
      html += tagHref
        ? '<a class="proj-tag"' + tagRel + ' href="' + esc(tagHref) + '">' + tag + "</a>"
        : '<span class="proj-tag">' + tag + "</span>";
      html += "</div>";
    }
    list.innerHTML = html;
    return true;
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var cached = JSON.parse(raw);
      if (!cached || !cached.projects || !cached.projects.length) return null;
      return cached;
    } catch (e) {
      return null;
    }
  }

  function writeCache(projects) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), projects: projects }));
    } catch (e) {}
  }

  function fetchJson(url) {
    return fetch(url, { credentials: "omit" }).then(function (res) {
      if (!res.ok) throw new Error("bad status");
      return res.json();
    });
  }

  function loadOverrides() {
    return fetchJson(OVERRIDES_URL).catch(function () {
      return {};
    });
  }

  function cacheIsFresh(cached) {
    return cached && Date.now() - Number(cached.at || 0) < CACHE_MS;
  }

  function refreshFromGitHub() {
    return loadOverrides().then(function (overrides) {
      return fetch(API_URL, {
        credentials: "omit",
        headers: { Accept: "application/vnd.github+json" }
      }).then(function (res) {
        if (!res.ok) throw new Error("github api");
        return res.json();
      }).then(function (repos) {
        if (!Array.isArray(repos)) return;
        var projects = buildProjects(repos, overrides);
        if (!projects.length) return;
        writeCache(projects);
        render(projects);
      });
    }).catch(function () {});
  }

  fetchJson(DATA_URL)
    .then(function (data) {
      var syncedAt = data && data.syncedAt ? Date.parse(data.syncedAt) || 0 : 0;
      if (data && data.projects) render(data.projects);
      var cached = readCache();
      if (cacheIsFresh(cached)) {
        if (!syncedAt || Number(cached.at || 0) >= syncedAt) render(cached.projects);
        return;
      }
      return refreshFromGitHub();
    })
    .catch(function () {
      var cached = readCache();
      if (cached) render(cached.projects);
      if (cacheIsFresh(cached)) return;
      return refreshFromGitHub();
    });
})();
