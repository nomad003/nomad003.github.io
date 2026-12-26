#!/usr/bin/env python3
"""Refresh data/github-repos.json and the homepage project fallback from GitHub."""

from __future__ import annotations

import argparse
import html
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
USER = "nomad003"
API = f"https://api.github.com/users/{USER}/repos?per_page=100&type=owner&sort=updated"
DATA_PATH = ROOT / "data" / "github-repos.json"
OVERRIDES_PATH = ROOT / "data" / "github-repos-overrides.json"
INDEX_PATH = ROOT / "index.html"
START = "<!-- proj-list:start -->"
END = "<!-- proj-list:end -->"


def load_json(path: Path, default):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def request_json(url: str):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "nomad003.github.io-sync",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        link = resp.headers.get("Link", "")
    return payload, link


def next_link(link_header: str) -> str | None:
    for part in link_header.split(","):
        section = part.strip()
        if 'rel="next"' not in section:
            continue
        start = section.find("<")
        end = section.find(">")
        if start != -1 and end != -1:
            return section[start + 1 : end]
    return None


def fetch_repos() -> list[dict]:
    url = API
    repos: list[dict] = []
    while url:
        payload, link = request_json(url)
        if not isinstance(payload, list):
            raise RuntimeError("GitHub repos response was not a list")
        repos.extend(payload)
        url = next_link(link)
    return repos


def host_label(url: str) -> str:
    host = urlparse(url).hostname or ""
    if host.startswith("www."):
        host = host[4:]
    return host


def safe_http_url(value: str | None) -> str:
    if not value:
        return ""
    text = str(value).strip()
    if text.startswith("https://") or text.startswith("http://"):
        return text
    return ""


def include_repo(repo: dict) -> bool:
    if not isinstance(repo, dict):
        return False
    if repo.get("fork") or repo.get("archived") or repo.get("private") or repo.get("disabled"):
        return False
    name = repo.get("name")
    return isinstance(name, str) and bool(name.strip())


def apply_override(item: dict, override: dict | None) -> dict:
    if not override:
        return item
    merged = dict(item)
    for key in ("name", "description", "href", "tag", "tagHref", "pin"):
        if key in override and override[key] not in (None, ""):
            merged[key] = override[key]
    return merged


def to_project(repo: dict, overrides: dict) -> dict:
    name = repo["name"]
    html_url = safe_http_url(repo.get("html_url")) or f"https://github.com/{USER}/{name}"
    homepage = safe_http_url(repo.get("homepage"))
    item = {
        "repo": name,
        "name": name,
        "description": (repo.get("description") or "").strip(),
        "href": html_url,
        "tag": host_label(homepage) if homepage else "GitHub",
        "tagHref": homepage or html_url,
        "stars": int(repo.get("stargazers_count") or 0),
        "pushedAt": repo.get("pushed_at") or "",
    }
    return apply_override(item, overrides.get(name))


def pin_rank(item: dict) -> int:
    pin = item.get("pin")
    if pin == "start":
        return 0
    if pin == "end":
        return 2
    return 1


def sort_projects(items: list[dict]) -> list[dict]:
    decorated = []
    for item in items:
        pushed = item.get("pushedAt") or ""
        try:
            ts = datetime.fromisoformat(pushed.replace("Z", "+00:00")).timestamp()
        except ValueError:
            ts = 0.0
        decorated.append((pin_rank(item), -ts, -int(item.get("stars") or 0), item.get("repo") or "", item))
    decorated.sort()
    cleaned = []
    for *_, item in decorated:
        row = {
            "repo": item["repo"],
            "name": item["name"],
            "description": item.get("description") or "",
            "href": item["href"],
            "tag": item.get("tag") or "GitHub",
            "tagHref": item.get("tagHref") or item["href"],
            "stars": int(item.get("stars") or 0),
            "pushedAt": item.get("pushedAt") or "",
        }
        cleaned.append(row)
    return cleaned


def build_projects(repos: list[dict], overrides: dict) -> list[dict]:
    projects = [to_project(repo, overrides) for repo in repos if include_repo(repo)]
    return sort_projects(projects)


def render_row(item: dict) -> str:
    name = html.escape(item.get("name") or item.get("repo") or "")
    desc = html.escape(item.get("description") or "")
    tag = html.escape(item.get("tag") or "GitHub")
    href = item.get("href") or ""
    tag_href = item.get("tagHref") or ""
    if href:
        rel = ' rel="noreferrer"' if href.startswith("http") else ""
        name_html = f'<a class="proj-name"{rel} href="{html.escape(href, quote=True)}">{name}</a>'
    else:
        name_html = f'<span class="proj-name">{name}</span>'
    if tag_href:
        rel = ' rel="noreferrer"' if tag_href.startswith("http") else ""
        tag_html = f'<a class="proj-tag"{rel} href="{html.escape(tag_href, quote=True)}">{tag}</a>'
    else:
        tag_html = f'<span class="proj-tag">{tag}</span>'
    return (
        '        <div class="proj-row">\n'
        f"          {name_html}\n"
        f'          <span class="proj-desc">{desc}</span>\n'
        f"          {tag_html}\n"
        "        </div>"
    )


def render_list(projects: list[dict]) -> str:
    return "\n".join(render_row(item) for item in projects)


def update_index(projects: list[dict]) -> bool:
    text = INDEX_PATH.read_text(encoding="utf-8")
    start = text.find(START)
    end = text.find(END)
    if start == -1 or end == -1 or end < start:
        raise RuntimeError("index.html is missing project list markers")
    inner = "\n" + render_list(projects) + "\n        "
    next_text = text[: start + len(START)] + inner + text[end:]
    if next_text == text:
        return False
    INDEX_PATH.write_text(next_text, encoding="utf-8")
    return True


def write_data(projects: list[dict]) -> bool:
    previous = load_json(DATA_PATH, {})
    previous_projects = previous.get("projects") if isinstance(previous, dict) else None
    if previous_projects == projects and DATA_PATH.exists():
        return False
    payload = {
        "user": USER,
        "source": API.split("?")[0],
        "syncedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "projects": projects,
    }
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--from-file", help="Read GitHub repos JSON from a local file instead of the API")
    args = parser.parse_args()

    overrides = load_json(OVERRIDES_PATH, {})
    if not isinstance(overrides, dict):
        raise SystemExit("overrides file must be a JSON object")

    try:
        if args.from_file:
            repos = json.loads(Path(args.from_file).read_text(encoding="utf-8"))
        else:
            repos = fetch_repos()
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, RuntimeError) as exc:
        print(f"sync failed, keeping existing project data: {exc}", file=sys.stderr)
        return 1

    if not isinstance(repos, list):
        print("sync failed, GitHub payload was not a list", file=sys.stderr)
        return 1

    projects = build_projects(repos, overrides)
    if not projects:
        print("sync produced an empty project list; keeping existing data", file=sys.stderr)
        return 1

    data_changed = write_data(projects)
    html_changed = update_index(projects)
    print(f"synced {len(projects)} repositories; data_changed={data_changed} html_changed={html_changed}")
    for item in projects:
        print(f"- {item['name']}: {item['description']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
