#!/usr/bin/env python3
"""ページで使っている字だけを入れた、軽い書体を作る。字を足したら、もう一度動かす。

    /usr/bin/python3 tools/make_fonts.py <元の書体のフォルダ>

元の書体: side-projects の products/hiroineko/fonts/(Zen Kaku Gothic New 400・700 と DotGothic16。どちらも SIL OFL 1.1)。
要る物: fonttools。圧縮は python の brotli か、brotli コマンド(Homebrew)のどちらか。
"""
import glob, os, re, subprocess, sys, types

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
try:
    import brotli  # noqa: F401
except ImportError:   # brotli コマンドで代わりをする
    m = types.ModuleType("brotli"); m.MODE_FONT = 2; m.MODE_GENERIC = 0; m.MODE_TEXT = 1; m.error = RuntimeError
    m.compress = lambda d, mode=0, quality=11, lgwin=22, lgblock=0: subprocess.run(["brotli", "-c", "-q", "11"], input=d, stdout=subprocess.PIPE, check=True).stdout
    m.decompress = lambda d: subprocess.run(["brotli", "-d", "-c"], input=d, stdout=subprocess.PIPE, check=True).stdout
    sys.modules["brotli"] = m
from fontTools import subset
from fontTools.ttLib import TTFont

src = sys.argv[1]
text = ""
for f in glob.glob(ROOT + "/**/*.html", recursive=True) + glob.glob(ROOT + "/js/*.js"):
    t = open(f, encoding="utf-8").read()
    text += re.sub(r"<!--.*?-->|/\*(?!COATS|END).*?\*/", "", t, flags=re.S)
chars = {c for c in text if c.isprintable()} | {chr(c) for c in range(0x20, 0x7f)}
JOBS = [("ZenKakuGothicNew-Regular", chars), ("ZenKakuGothicNew-Bold", chars),
        ("DotGothic16-Regular", {chr(c) for c in range(0x20, 0x7f)} | set("日目のうち"))]
for name, cs in JOBS:
    font = TTFont(os.path.join(src, name + ".woff2"))
    have = set(font.getBestCmap())
    miss = sorted(c for c in cs if ord(c) not in have and not c.isspace())
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["kern", "palt", "tnum", "lnum"]; opt.name_IDs = ["*"]; opt.notdef_outline = True
    s = subset.Subsetter(opt); s.populate(unicodes=[ord(c) for c in cs if ord(c) in have]); s.subset(font)
    out = os.path.join(ROOT, "fonts", name + "-lp.woff2"); subset.save_font(font, out, opt)
    print("%s: %d字 %dKB%s" % (os.path.basename(out), len(font.getBestCmap()), round(os.path.getsize(out) / 1024), " / 書体に無い字: " + "".join(miss) if miss else ""))
