#!/usr/bin/env python3
"""알바노동랩 정적 사이트 검증 스크립트.

검사 항목
  1. 필수 파일(.nojekyll, ads.txt, robots.txt, sitemap.xml, 404.html) 존재 및 내용
  2. 모든 HTML <head>의 AdSense 스크립트(404 제외), title/description/canonical/viewport
  3. id 중복, label for, 앵커(#) 대상 존재
  4. 내부 링크·CSS·JS·이미지 상대경로 해석 및 파일 존재
  5. '/'로 시작하는 절대경로 및 파일 없는 링크 금지
  6. UI 스크립트가 참조하는 id가 해당 페이지에 존재
  7. 빠른 선택 버튼(data-q 등)의 대상 id 존재
  8. index.html에서 모든 페이지 도달 가능, sitemap URL과 실제 파일 일치
  9. 가이드 본문 3,500자 이상, h1 1개, lang=ko

실행: python3 scripts/verify.py
"""
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://asas907595-jpg.github.io/wage-unemployment-kit"
ADS_MARK = "pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2724184968728867"
ADS_TXT = "google.com, pub-2724184968728867, DIRECT, f08c47fec0942fa0"

errors = []
checks = 0


def check(cond, message):
    global checks
    checks += 1
    if not cond:
        errors.append(message)


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.tags = []
        self.links = []          # (tag, attr, value)
        self.head_text = []
        self.in_head = False
        self.in_article_body = False
        self.article_chars = 0
        self.h1 = 0
        self.text_stack = []
        self.title = ""
        self.in_title = False
        self.labels_for = []
        self.data_targets = []
        self.meta = {}
        self.scripts = []
        self.canonical = None
        self.lang = None
        self.head_html = ""
        self.raw_head = False

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        self.tags.append(tag)
        if tag == "html":
            self.lang = d.get("lang")
        if "id" in d:
            self.ids.append(d["id"])
        if tag == "head":
            self.in_head = True
        if tag == "body":
            self.in_head = False
        if tag == "title":
            self.in_title = True
        if tag == "meta":
            if d.get("name"):
                self.meta[d["name"].lower()] = d.get("content", "")
            if d.get("property"):
                self.meta[d["property"].lower()] = d.get("content", "")
        if tag == "link":
            if d.get("rel") == "canonical":
                self.canonical = d.get("href")
            if d.get("href"):
                self.links.append((tag, "href", d["href"]))
        if tag == "script" and d.get("src"):
            self.scripts.append(d["src"])
            self.links.append((tag, "src", d["src"]))
        if tag in ("a", "area") and d.get("href"):
            self.links.append((tag, "href", d["href"]))
        if tag in ("img", "source") and d.get("src"):
            self.links.append((tag, "src", d["src"]))
        if tag == "label" and d.get("for"):
            self.labels_for.append(d["for"])
        for key in ("data-q", "data-w", "data-u", "data-i", "data-o"):
            if key in d:
                self.data_targets.append(d[key])
        if tag == "h1":
            self.h1 += 1
        if tag == "div" and "article-body" in (d.get("class") or "").split():
            self.in_article_body = True
            self.text_stack.append("article")
        elif self.in_article_body and tag not in ("br", "img", "hr", "input"):
            self.text_stack.append("x")

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if tag == "title":
            self.in_title = False
        if self.text_stack and tag not in ("br", "img", "hr", "input"):
            self.text_stack.pop()
            if not any(t == "article" for t in self.text_stack):
                self.in_article_body = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_article_body:
            self.article_chars += len(re.sub(r"\s", "", data))


def load_pages():
    pages = {}
    for path in sorted(ROOT.rglob("*.html")):
        rel = path.relative_to(ROOT).as_posix()
        text = path.read_text(encoding="utf-8")
        parser = Page()
        parser.feed(text)
        m = re.search(r'<article class="article-body">(.*?)</article>', text, re.S)
        if m:
            plain = re.sub(r"<[^>]+>", "", m.group(1))
            parser.article_chars = len(re.sub(r"\s", "", plain))
        pages[rel] = parser
    return pages


def resolve(rel_page, href):
    """상대 링크를 루트 기준 경로로 변환. 외부/앵커/mailto는 None."""
    if href.startswith(("mailto:", "tel:", "http://", "https://", "//", "javascript:", "data:")):
        return None
    if href.startswith("#"):
        return "#" + href[1:]
    clean = href.split("#", 1)[0].split("?", 1)[0]
    if not clean:
        return None
    base = (ROOT / rel_page).parent
    target = (base / clean).resolve()
    try:
        rel = target.relative_to(ROOT.resolve()).as_posix()
    except ValueError:
        return "OUTSIDE"
    if clean.endswith("/"):
        rel = rel + "/index.html"
    return rel


def main():
    # 1. 필수 파일
    for name in [".nojekyll", "ads.txt", "robots.txt", "sitemap.xml", "404.html", "index.html"]:
        check((ROOT / name).exists(), f"필수 파일 누락: {name}")
    check((ROOT / "ads.txt").read_text(encoding="utf-8").strip() == ADS_TXT, "ads.txt 내용 불일치")
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    check("Sitemap:" in robots and BASE + "/sitemap.xml" in robots, "robots.txt Sitemap 누락")

    # sitemap
    tree = ET.parse(ROOT / "sitemap.xml")
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [el.text.strip() for el in tree.getroot().findall("s:url/s:loc", ns)]
    check(len(locs) >= 15, f"sitemap URL이 15개 미만: {len(locs)}")
    for loc in locs:
        check(loc.startswith(BASE), f"sitemap URL 기준 불일치: {loc}")
        rel = loc[len(BASE):].lstrip("/")
        target = ROOT / (rel or "index.html")
        if rel == "" or rel.endswith("/"):
            target = ROOT / rel / "index.html"
        check(target.exists(), f"sitemap URL에 해당하는 파일 없음: {loc}")

    pages = load_pages()
    check(len(pages) >= 16, f"HTML 페이지가 16개 미만: {len(pages)}")

    # 2~7 페이지별 검사
    for rel, page in pages.items():
        prefix = f"[{rel}] "
        check(page.lang == "ko", prefix + "html lang=ko 아님")
        check(page.h1 == 1, prefix + f"h1 개수 {page.h1}")
        check(bool(page.title.strip()), prefix + "title 없음")
        check(page.meta.get("viewport") is not None, prefix + "viewport 없음")
        if rel != "404.html":
            check(len(page.meta.get("description", "")) >= 60, prefix + "description 부족")
            check(page.canonical is not None, prefix + "canonical 없음")
            if page.canonical:
                check(page.canonical.startswith(BASE), prefix + "canonical 기준 URL 불일치")

        # id 중복
        dupes = {i for i in page.ids if page.ids.count(i) > 1}
        check(not dupes, prefix + f"id 중복: {sorted(dupes)}")

        # AdSense (404 제외)
        head_html = (ROOT / rel).read_text(encoding="utf-8").split("</head>")[0]
        if rel != "404.html":
            check(ADS_MARK in head_html, prefix + "AdSense 스크립트 누락")
            check("<script async" in head_html, prefix + "AdSense async 아님")

        # label for / 앵커 / data 대상
        idset = set(page.ids)
        for f in page.labels_for:
            check(f in idset, prefix + f"label for 대상 없음: {f}")
        for tag, attr, href in page.links:
            if href.startswith("#") and len(href) > 1 and href[1:] not in idset:
                check(False, prefix + f"앵커 대상 없음: {href}")
        for t in page.data_targets:
            check(t in idset, prefix + f"data-* 버튼 대상 없음: {t}")

        # 내부 링크 존재 + 상대경로
        for tag, attr, href in page.links:
            if href.startswith("/"):
                check(False, prefix + f"절대경로 링크: {href}")
                continue
            target = resolve(rel, href)
            if target is None or target.startswith("#"):
                continue
            check(target != "OUTSIDE", prefix + f"워크스페이스 밖 링크: {href}")
            if tag == "a" and not href.split("#")[0].endswith((".html", "/")) and "." in href.split("#")[0].split("/")[-1]:
                check(False, prefix + f"HTML 아닌 내부 링크: {href}")
            if target and target != "OUTSIDE" and not target.startswith("#"):
                tpath = ROOT / target
                check(tpath.exists(), prefix + f"링크 대상 파일 없음: {href} -> {target}")
                if tpath.is_dir():
                    check((tpath / "index.html").exists(), prefix + f"디렉터리 index 없음: {href}")

        # UI 스크립트 참조 id
        for s in page.scripts:
            if "/ui-" not in s and not s.endswith("common.js"):
                continue
            spath = (ROOT / rel).parent / s
            if not spath.exists():
                continue
            code = spath.read_text(encoding="utf-8")
            refs = set(re.findall(r"(?:el|setText|show|bind|getVal|val)\(\s*'([^']+)'", code))
            for rid in sorted(refs):
                check(rid in idset, prefix + f"{s} 참조 id가 페이지에 없음: {rid}")

    # 8. 도달성
    start = "index.html"
    seen = {start}
    queue = [start]
    while queue:
        cur = queue.pop()
        page = pages.get(cur)
        if not page:
            continue
        for tag, attr, href in page.links:
            if tag != "a":
                continue
            target = resolve(cur, href)
            if not target or target.startswith("#") or target == "OUTSIDE":
                continue
            if target in pages and target not in seen:
                seen.add(target)
                queue.append(target)
    for rel in pages:
        if rel == "404.html":
            continue
        check(rel in seen, f"index에서 도달할 수 없는 페이지: {rel}")
    sitemap_paths = set()
    for loc in locs:
        p = loc[len(BASE):].lstrip("/")
        sitemap_paths.add(p if p and not p.endswith("/") else p + "index.html")
    for rel in pages:
        if rel == "404.html":
            continue
        check(rel in sitemap_paths, f"sitemap에 없는 페이지: {rel}")

    # 9. 가이드 분량
    guide_files = sorted((ROOT / "guides").glob("*.html"))
    guide_articles = [g for g in guide_files if g.name != "index.html"]
    check(len(guide_articles) >= 6, f"가이드가 6편 미만: {len(guide_articles)}")
    for g in guide_articles:
        rel = g.relative_to(ROOT).as_posix()
        chars = pages[rel].article_chars
        check(chars >= 3500, f"[{rel}] 본문 분량 부족: {chars}자")

    # 10. 잔여 표시/오탈자
    for path in ROOT.rglob("*"):
        if path.suffix not in (".html", ".js", ".css", ".md", ".txt", ".xml"):
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        rel = path.relative_to(ROOT).as_posix()
        check("TODO" not in text and "FIXME" not in text, f"[{rel}] TODO/FIXME 잔여")
        for bad in ("总额", "计算", "임금总额"):
            check(bad not in text, f"[{rel}] 오탈자/한자 혼입: {bad}")

    print(f"검사 {checks}건 · 오류 {len(errors)}건")
    for e in errors:
        print("  ✗ " + e)
    if errors:
        sys.exit(1)
    print("모든 정적 검증 통과")


if __name__ == "__main__":
    main()
