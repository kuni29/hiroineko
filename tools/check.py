#!/usr/bin/env python3
"""出す前の点検。python3 tools/check.py (外のリンクと、店の名前・版も見る時は --net を付ける)。標準の部品だけで動く。

見る物: タグの閉じ忘れ、id の重なり、ページの中のリンク、絵とファイルの有無、絵の大きさの表記、代わりの文(alt)、
見出しの順、構造化データ、外から読む物が無いこと、重さ、日本語のページの字(CP932)、英語のページの字(ASCII)、使わない言葉。
"""
import html.parser, json, os, re, struct, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ["index.html", "en/index.html", "press/index.html", "en/press/index.html", "nade/index.html"]
SITE = "https://kuni29.github.io/hiroineko/"
VOID = set("area base br col embed hr img input link meta source track wbr".split())
bad, ext, used = [], {}, set()


def ng(p, m): bad.append("%s: %s" % (p, m))


def png_size(f):
    d = open(f, "rb").read(32)
    return struct.unpack(">II", d[16:24]) if d[:4] == b"\x89PNG" else None


class P(html.parser.HTMLParser):
    def __init__(s, page):
        super().__init__(); s.page = page; s.stack = []; s.ids = []; s.links = []; s.heads = []; s.imgs = []; s.ld = None; s.h1 = 0; s.a = None; s.vis = ""

    def handle_starttag(s, t, at):
        a = dict(at)
        if len(a) != len(at): ng(s.page, "%d行目 同じ属性が2つ <%s>" % (s.getpos()[0], t))
        if t not in VOID: s.stack.append((t, s.getpos()[0]))
        if "id" in a: s.ids.append(a["id"])
        for k in ("href", "src", "poster"):
            if a.get(k): s.links.append((t, k, a[k], a))
        if t == "img":
            if "alt" not in a: ng(s.page, "alt の無い絵 " + a.get("src", ""))
            if not a.get("width") or not a.get("height"): ng(s.page, "大きさの無い絵 " + a.get("src", ""))
            s.imgs.append(a)
            if s.a is not None: s.a += a.get("alt", "")
        if t in ("video",) and not a.get("aria-label"): ng(s.page, "名前の無い動画")
        if re.fullmatch("h[1-6]", t): s.heads.append(int(t[1]))
        if t == "a": s.a = a.get("aria-label", "")
        if t == "script" and a.get("type") == "application/ld+json": s.ld = ""

    def handle_endtag(s, t):
        if t in VOID: return
        if not s.stack or s.stack[-1][0] != t: ng(s.page, "%d行目 閉じ方が合わない </%s>(開いているのは %s)" % (s.getpos()[0], t, s.stack[-1:] or "なし"))
        while s.stack and s.stack.pop()[0] != t: pass
        if t == "a":
            if not (s.a or "").strip(): ng(s.page, "%d行目 名前の無いリンク" % s.getpos()[0])
            s.a = None
        if t == "script" and s.ld:
            d = json.loads(s.ld)
            if "aggregateRating" in s.ld: ng(s.page, "構造化データに評価の数がある")
            for k in ("name", "operatingSystem", "applicationCategory", "offers"):
                if k not in d: ng(s.page, "構造化データに %s が無い" % k)
            s.ld = None

    def handle_data(s, d):
        if s.ld is not None: s.ld += d
        if s.a is not None: s.a += d


parsed = {}
for p in PAGES:
    t = open(os.path.join(ROOT, p), encoding="utf-8").read(); q = P(p); q.feed(t); q.close(); parsed[p] = q
    if q.stack: ng(p, "閉じていないタグ %s" % q.stack)
    if len(set(q.ids)) != len(q.ids): ng(p, "id が重なっている")
    if q.heads.count(1) != 1: ng(p, "h1 が %d つ" % q.heads.count(1))
    for a, b in zip(q.heads, q.heads[1:]):
        if b > a + 1: ng(p, "見出しが h%d から h%d へ飛ぶ" % (a, b))
    if p.startswith("en/"):
        for i, l in enumerate(t.split("\n"), 1):
            if not l.isascii(): ng(p, "%d行目 ASCII でない字 %r" % (i, [c for c in l if not c.isascii()][:5]))
    else:
        for i, l in enumerate(t.split("\n"), 1):
            for c in l:
                if not c.isascii() and not c.encode("cp932", "ignore"): ng(p, "%d行目 CP932 に無い字 %r" % (i, c))
        for w in ("\u9801", "\u5074", "\u2014"):
            if w in t: ng(p, "使わない言葉 " + w)

for p, q in parsed.items():
    base = os.path.dirname(os.path.join(ROOT, p))
    for t, k, u, a in q.links:
        if u.startswith(SITE): f = os.path.join(ROOT, u[len(SITE):])
        elif re.match("https?:", u):
            if t in ("img", "script", "source", "video") or (t == "link" and a.get("rel") not in ("canonical", "alternate")): ng(p, "外から読む物 " + u)
            ext.setdefault(u, p); continue
        elif u.startswith("mailto:"): continue
        else: f = os.path.normpath(os.path.join(base, u.split("#")[0])) if u.split("#")[0] else os.path.join(ROOT, p)
        if os.path.isdir(f): f = os.path.join(f, "index.html")
        if not os.path.isfile(f): ng(p, "無いファイル " + u); continue
        used.add(os.path.relpath(f, ROOT))
        if "#" in u and u.split("#")[1] not in parsed[os.path.relpath(f, ROOT)].ids: ng(p, "行き先の無いリンク " + u)
        if t == "img" and png_size(f):
            w, h = png_size(f)
            if abs(int(a["width"]) / int(a["height"]) - w / h) > .01: ng(p, "縦横の比が違う %s 実物 %dx%d" % (u, w, h))
    for m in re.finditer(r"content=\"%s([^\"]+\.png)\"" % re.escape(SITE), open(os.path.join(ROOT, p), encoding="utf-8").read()):
        if not os.path.isfile(os.path.join(ROOT, m[1])): ng(p, "無い絵 " + m[1])
        used.add(m[1])
    # 素材の表記(画素と重さ)が実物と合うか
    for m in re.finditer(r"<span>(\d+)(?:×| x )(\d+)(?:・|, )(?:\d+(?:秒・| seconds, ))?(\d+) ?KB.*?href=\"([^\"]+)\"", open(os.path.join(ROOT, p), encoding="utf-8").read()):
        f = os.path.normpath(os.path.join(base, m[4]))
        if round(os.path.getsize(f) / 1024) != int(m[3]): ng(p, "重さの表記が違う %s 実物 %dKB" % (m[4], round(os.path.getsize(f) / 1024)))
        if png_size(f) and png_size(f) != (int(m[1]), int(m[2])): ng(p, "画素の表記が違う " + m[4])

css = open(os.path.join(ROOT, "css/site.css"), encoding="utf-8").read() + open(os.path.join(ROOT, "css/nade.css"), encoding="utf-8").read()
for u in re.findall(r"url\(\"([^\"]+)\"\)", css):
    f = os.path.normpath(os.path.join(ROOT, "css", u)); used.add(os.path.relpath(f, ROOT))
    if not os.path.isfile(f): ng("css/site.css", "無いファイル " + u)
if re.search(r"@import|https?://", css): ng("css/site.css", "外から読む物がある")
if re.search(r"fetch\(|XMLHttp|sendBeacon|localStorage|cookie\s*=|https?://", open(os.path.join(ROOT, "js/site.js"), encoding="utf-8").read()): ng("js/site.js", "通信か保存がある")
nj = open(os.path.join(ROOT, "js/nade.js"), encoding="utf-8").read()
if re.search(r"XMLHttp|sendBeacon|localStorage|sessionStorage|cookie\s*=", nj) or re.findall(r"fetch\((.{6})", nj) != ['"snd/"']: ng("js/nade.js", "通信か保存がある(読んでよいのは snd/ の音だけ)")

total = 0
for d, _, fs in os.walk(ROOT):
    if ".git" in d.split(os.sep): continue
    for f in fs:
        r = os.path.relpath(os.path.join(d, f), ROOT); n = os.path.getsize(os.path.join(ROOT, r)); total += n
        if r.endswith((".png", ".jpg", ".svg")) and n > 300 * 1024: ng(r, "300KB を超える絵 %dKB" % (n // 1024))
        if r.startswith(("img/", "press/files/", "fonts/")) and r not in used and not f.startswith("OFL"): ng(r, "どこからも使っていない")
print("ページ %d、ページの中のファイル %d、全部で %.1fMB、外のリンク %d" % (len(PAGES), len(used), total / 1048576, len(ext)))
if "--net" in sys.argv:
    for u, p in sorted(ext.items()):
        c = subprocess.run(["curl", "-sL", "-o", "/dev/null", "-m", "40", "-w", "%{http_code}", u], stdout=subprocess.PIPE).stdout.decode()
        print(c, u)
        if c != "200": ng(p, "外のリンク %s %s" % (c, u))
    # 素材のページの「App Store での名前」と「いまの版」が、店に出ている物と同じか。t= は、古い控えを返されないための印(2026-12-30。1.10 の時に直し忘れた)
    for p, c in (("press/index.html", "jp"), ("en/press/index.html", "us")):
        try:
            r = json.loads(subprocess.run(["curl", "-s", "-m", "40", "https://itunes.apple.com/lookup?id=6836693162&country=%s&t=%d" % (c, time.time())], stdout=subprocess.PIPE).stdout)["results"][0]
        except Exception:
            ng(p, "店の版が読めない(%s)" % c); continue
        t = open(os.path.join(ROOT, p), encoding="utf-8").read()
        print(c, r["version"], r["trackName"])
        if r["trackName"] not in t: ng(p, "店の名前とちがう。店は " + r["trackName"])
        if not re.search(r"<td>%s ?\(" % re.escape(r["version"]), t): ng(p, "いまの版が店とちがう。店は " + r["version"])
print("\n".join(bad) if bad else "まちがい 0")
sys.exit(1 if bad else 0)
