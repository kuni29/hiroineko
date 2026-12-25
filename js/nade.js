/* 箱の子ねこを、なでて ねむらせる。
   外とは通信しない。Cookie も保存も使わない。読むのは、このサイトの絵(kittens.png)と音(snd/)だけ。
   絵は1匹が横1列(38x34 を22こま)。こまの並びは FRAMES。絵はアプリの中の1か月の子ねこと同じ */
(function () {
  "use strict";
  var doc = document, $ = function (i) { return doc.getElementById(i); };
  var KITTENS = /*KITTENS*/[["キジ三毛",""],["黒",""],["キジトラ",""],["茶トラ",""],["白黒ハチワレ",""],["黒(くつした)",""],["キジ白ハチワレ",""],["サバトラ",""],["サビトラ",""],["キジトラ(くつした)",""],["茶白ハチワレ",""],["白",""],["白黒(白多め)",""],["キジ白(白多め)",""],["茶トラ(くつした)",""],["サビ",""],["三毛",""],["サバ白ハチワレ",""],["シャム柄",""],["茶白(白多め)",""],["サビトラ(くつした)",""],["サバトラ(くつした)",""],["サビ(くつした)",""],["サバ白(白多め)",""],["グレー",""],["パステル三毛",""],["クリームトラ",""],["グレー(くつした)",""],["クリーム白ハチワレ",""],["グレー白ハチワレ",""],["クリームトラ(くつした)",""],["パステルサビ",""],["グレー白(白多め)",""],["パステルサビトラ",""],["パステルサビ(くつした)",""],["クリーム白(白多め)",""],["パステルサビトラ(くつした)",""],["チョコ(くつした)",""],["チョコ白ハチワレ",""],["チョコ",""],["チョコ白(白多め)",""],["白黒ハチワレ","ちょびひげ"],["茶白ハチワレ","ちょびひげ"],["キジトラ","おでこにハートの模様"],["茶トラ(くつした)","おでこにハートの模様"],["黒","おでこにハートの模様"],["三毛","口もとにぶち"],["サビ","顔の左右で色がちがう"]]/*END*/;
  var FRAMES = { sit: [0, 1, 2, 3, 2, 1], blink: [4], pet: [5, 6, 7, 8, 7, 6], yawn: [9, 10, 11, 11, 10], loaf: [12, 13, 14, 13], doze: [15, 16, 17, 16], sleep: [18, 19, 20, 21, 20, 19] };
  var CW = 38, CH = 34, BOXW = 48, BOXH = 34, RIM = 21;
  var play = $("play"), cv = $("cv"), stage = $("stage"), say = $("say"), openBtn = $("open"), rubBtn = $("rub"), fin = $("fin"), who = $("who"), x = cv.getContext("2d");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var img = function (u) { var i = new Image(); i.src = u; return i; };
  var cats = img("kittens.png"), box = img("../img/kittens.png"), lamp = img("../img/lamp.png"), street = img("../img/street.png");

  /* 画面の大きさ。1ドットは整数の px */
  var s = 6, W = 0, H = 0, gx = 0, gy = 0;
  function fit() {
    var r = play.getBoundingClientRect(), q = stage.getBoundingClientRect(), foot = q.bottom - r.top;
    s = Math.max(3, Math.min(12, Math.floor(Math.min(r.width / 52, q.height / 44))));
    W = Math.ceil(r.width / s); H = Math.ceil(r.height / s); gx = Math.round(W / 2); gy = Math.floor(foot / s);
    play.style.setProperty("--dot-px", s + "px"); cv.width = W; cv.height = H; cv.style.width = W * s + "px"; cv.style.height = H * s + "px"; x.imageSmoothingEnabled = false; rain();
  }
  var drops = [], stars = [];
  function rain() {
    drops = []; stars = [];
    for (var i = 0, n = Math.round(W * gy / 95); i < n; i++) drops.push([Math.random() * W, Math.random() * gy, 26 + Math.random() * 22, i / n]);
    for (var j = 0; j < Math.round(W * gy / 210); j++) stars.push([Math.floor(Math.random() * W), Math.floor(Math.random() * gy * .55), Math.random() * 6]);
  }

  /* 音。はじめて押した時に用意する */
  var ac = null, bufs = {}, on = true, purr = null, sndBtn = $("snd");
  function audio() {
    if (!on) return;
    if (!ac) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ac = new A();
      ["mew", "purr", "gasa", "kira"].forEach(function (k) {
        fetch("snd/" + k + ".m4a").then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ac.decodeAudioData(b); }).then(function (b) { bufs[k] = b; if (k === want) { want = ""; sound(k); } }).catch(function () {});
      });
    }
    if (ac.state === "suspended") ac.resume();
  }
  var want = "";
  function sound(k, v) {
    if (!on || !ac) return;
    if (!bufs[k]) { want = k; return; }
    var a = ac.createBufferSource(), g = ac.createGain(); a.buffer = bufs[k]; g.gain.value = v || .5; a.connect(g).connect(ac.destination); a.start();
  }
  function purrTo(v) {
    if (!on || !ac || !bufs.purr) return;
    if (!purr) { var a = ac.createBufferSource(), g = ac.createGain(); a.buffer = bufs.purr; a.loop = true; a.loopStart = 1.5; a.loopEnd = 4.5; g.gain.value = 0; a.connect(g).connect(ac.destination); a.start(); purr = g; }
    purr.gain.setTargetAtTime(v, ac.currentTime, .18);
  }
  sndBtn.addEventListener("click", function () {
    on = !on; sndBtn.setAttribute("aria-pressed", String(on)); sndBtn.textContent = on ? "音を消す" : "音を出す";
    if (on) audio(); else if (ac) { if (purr) purr.gain.value = 0; ac.suspend(); }
  });
  doc.addEventListener("visibilitychange", function () { if (ac && doc.hidden) ac.suspend(); else if (ac && on) ac.resume(); });

  /* 遊びの進み */
  var step = "closed", k = 0, love = 0, t0 = 0, rubT = 0, hand = null, lastP = null, hearts = [], sinceHeart = 0, yawned = 0, asleep = 0, clear = 0, touched = false;
  var bag = [], first = true;
  function deal() {
    if (!bag.length) { for (var i = 0; i < KITTENS.length; i++) if (i !== k || first) bag.push(i); for (var j = bag.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), t = bag[j]; bag[j] = bag[r]; bag[r] = t; } }
    first = false; return bag.pop();
  }
  function set(n) { step = n; play.dataset.step = n; }
  function text(t) { if (say.textContent !== t) say.textContent = t; }
  function open() {
    if (step !== "closed") return;
    audio(); sound("gasa", .6); setTimeout(function () { sound("mew", .45); }, 420);
    set("open"); t0 = performance.now(); openBtn.hidden = true; rubBtn.hidden = false; cv.style.touchAction = "none";
    var c = KITTENS[k]; text("せいご1か月くらいの、" + c[0] + "の子です。なでてみてください。");
  }
  function rub(px, py, d) {
    if (step !== "open" || performance.now() - t0 < 600) return;
    var dx = px - gx, dy = py - (gy - BOXH + RIM);
    hand = { x: px, y: py }; if (Math.abs(dx) > 17 || dy < -22 || dy > 8 || d < .1) return;
    touched = true; rubT = .45; love = Math.min(1, love + d / 520); sinceHeart += d; purrTo(.42);
    if (sinceHeart > 34) { sinceHeart = 0; hearts.push([gx - 13 + Math.floor(Math.random() * 20), gy - 36, 0]); }
    if (love >= .52 && !yawned) { yawned = performance.now(); text("あくびを しました。ねむくなってきたようです。"); }
    else if (love > .8) text("うとうと しています。あとすこしです。");
    else if (love > .24 && love < .52) text("ごろごろ いっています。雨が 弱くなってきました。");
    else if (love < .24) text("目を 細めています。");
    if (love >= 1) end();
  }
  function end() {
    set("asleep"); asleep = performance.now(); hand = null; rubBtn.hidden = true; cv.style.touchAction = "pan-y"; text("ねむりました。"); purrTo(.16);
    setTimeout(function () { purrTo(0); sound("kira", .3); }, 1700);
    setTimeout(function () {
      if (step !== "asleep") return;
      set("done"); var c = KITTENS[k], nm = c[0] + "の子" + (c[1] ? "(" + c[1] + ")" : "");
      who.textContent = nm + "でした。";
      $("share").href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent("段ボールの子ねこを なでて、ねむらせました。\n" + nm + "でした。\n") + "&url=" + encodeURIComponent("https://kuni29.github.io/hiroineko/nade/");
      $("play").querySelector(".turn").hidden = true; $("play").querySelector(".turn").style.display = "none"; fin.hidden = false; $("fin-h").focus({ preventScroll: true });
    }, 2100);
  }
  function again() {
    k = deal(); love = 0; hand = null; lastP = null; hearts = []; sinceHeart = 0; yawned = 0; asleep = 0; clear = 0; rubT = 0; touched = false; fin.hidden = true; play.querySelector(".turn").hidden = false; play.querySelector(".turn").style.display = "";
    text("雨の夜。箱から、小さな声が します。"); openBtn.hidden = false; rubBtn.hidden = true; set("closed"); rain(); audio(); openBtn.focus({ preventScroll: true });
  }

  /* 絵 */
  var R = function (c, a, b, w, h) { x.fillStyle = c; x.fillRect(a, b, w, h); };
  var HEART = [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]];
  var HAND = ["..kk.....", ".kwwk....", ".kwwkkk..", ".kwwwwwkk", "kkwwwwwwk", "kwwwwwwwk", "kwwwwwwwk", ".kwwwwwk.", "..kkkkk.."];
  var last = 0, lift = 0;
  function pose(now, t) {
    if (step === "asleep" || step === "done") return ["sleep", 1.8];
    if (yawned && now - yawned < 1500) return ["yawn", 3.4];
    if (love > .8) return ["doze", 1.6];
    if (rubT > 0) return ["pet", 4];
    if (love > .56) return ["loaf", 1.6];
    return calm.matches || (t % 3.6) > .14 ? ["sit", 3] : ["blink", 1];
  }
  function draw(now) {
    var still = calm.matches, t = now / 1000, dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (rubT > 0) { rubT -= dt; if (rubT <= 0 && step === "open") purrTo(0); }
    var wet = step === "closed" ? 1 : step === "open" ? Math.max(.12, 1 - love * .9) : Math.max(0, .12 - (now - asleep) / 9000);
    clear += ((step === "asleep" || step === "done" ? 1 : 0) - clear) * Math.min(1, dt * 1.6);
    R("#1a2029", 0, 0, W, gy);
    if (clear > .02) { x.globalAlpha = clear; stars.forEach(function (p) { R(!still && (t + p[2]) % 6 < .3 ? "#8795a3" : "#c9d3dc", p[0], p[1], 1, 1); }); x.globalAlpha = 1; }
    if (lamp.complete && lamp.width) { var lh = Math.max(62, Math.min(lamp.height, gy - 10)); x.drawImage(lamp, 0, 0, 54, lh, W > 90 ? gx - 62 : gx - 4, gy - lh, 54, lh); }
    R("#12161c", 0, gy, W, H - gy); if (street.complete && street.width) for (var a = 0; a < W; a += 9) x.drawImage(street, a, gy);
    var bx = gx - BOXW / 2, by = gy - BOXH + 1, shake = step === "closed" && !still && t % 2.6 < .5 ? Math.round(Math.sin(t * 34)) : 0;
    if (box.complete && box.width) x.drawImage(box, 0, 0, BOXW, BOXH, bx + shake, by, BOXW, BOXH);
    if (step !== "closed" && cats.complete && cats.width) {
      var up = still ? 1 : Math.min(1, (now - t0) / 460), e = 1 - Math.pow(1 - up, 4), q = pose(now, t), f = FRAMES[q[0]];
      var c = still ? f[f.length > 2 ? 1 : 0] : f[Math.floor((q[0] === "yawn" ? (now - yawned) / 1000 : t) * q[1]) % f.length];
      var top = by + RIM - 26 + Math.round((1 - e) * 22), push = rubT > 0 && !still ? Math.round(Math.sin(t * 9) * .6) : 0;
      /* 足もとは箱のふちより5ドット下。ふちから下は箱の前の面にかくれる */
      x.save(); x.beginPath(); x.rect(0, 0, W, by + RIM); x.clip(); x.drawImage(cats, c * CW, k * CH, CW, CH, gx - 22 + push, top, CW, CH); x.restore();
    }
    drops.forEach(function (p) { if (p[3] >= wet) return; if (!still) { p[1] += p[2] * dt; if (p[1] > gy) { p[1] = -4; p[0] = Math.random() * W; } } R("#5d7183", Math.floor(p[0]), Math.floor(p[1]), 1, 3); });
    if ((step === "asleep" || step === "done") && (now - asleep > 700)) {
      var z = still ? 1 : (now - asleep) / 1000 % 2.8; [[gx + 9, gy - 33, 4, .1], [gx + 14, gy - 41, 5, .9]].forEach(function (p) { if (z < p[3]) return; var y = p[1] - Math.floor((z - p[3]) * 1.2), n = p[2]; R("#c9d3dc", p[0], y, n, 1); R("#c9d3dc", p[0], y + n - 1, n, 1); for (var j = 1; j < n - 1; j++) R("#c9d3dc", p[0] + n - 1 - j, y + j, 1, 1); });
    }
    hearts = hearts.filter(function (h) { return (h[2] += dt) < 1.4; });
    hearts.forEach(function (h) { var y = Math.round(h[1] - h[2] * 7); HEART.forEach(function (r) { R("#d9536a", h[0] + r[0], y + r[1], r[2], 1); }); R("#f3b4bf", h[0] + 1, y + 1, 1, 1); });
    var hx = null, hy;
    if (step === "open" && !touched && now - t0 > 1100) { hx = gx + (still ? 0 : Math.sin(t * 3.2) * 8); hy = gy - 33; }
    else if (step === "open" && hand) { hx = hand.x; hy = hand.y; }
    if (hx !== null) HAND.forEach(function (r, j) { for (var i = 0; i < 9; i++) if (r[i] !== ".") R(r[i] === "k" ? "#1d221f" : "#f7f4ea", Math.round(hx) - 4 + i, Math.round(hy) - 3 + j, 1, 1); });
    requestAnimationFrame(draw);
  }

  /* 指とマウス */
  function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; }
  function nearBox(p) { return Math.abs(p[0] - gx) < 26 && p[1] > gy - 44 && p[1] < gy + 6; }
  cv.addEventListener("pointerdown", function (e) {
    var p = pos(e); if (step === "closed") { if (nearBox(p)) open(); return; }
    if (step !== "open") return; audio(); lastP = p; try { cv.setPointerCapture(e.pointerId); } catch (_) {} rub(p[0], p[1], 3);
  });
  cv.addEventListener("pointermove", function (e) {
    var p = pos(e); cv.style.cursor = step === "closed" ? (nearBox(p) ? "pointer" : "") : step === "open" && nearBox(p) ? "none" : "";
    if (step !== "open" || (e.pointerType !== "mouse" && !e.buttons)) return;
    var d = lastP ? Math.hypot(p[0] - lastP[0], p[1] - lastP[1]) : 0; rub(p[0], p[1], Math.min(d, 7)); lastP = p;
  });
  ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function (e) { if (e.pointerType !== "mouse") { hand = null; lastP = null; } }); });
  cv.addEventListener("pointerleave", function () { hand = null; lastP = null; });
  openBtn.addEventListener("click", open);
  rubBtn.addEventListener("click", function () { audio(); rub(gx, gy - 30, 7); rub(gx + 3, gy - 30, 45); hand = null; });
  $("more").addEventListener("click", again);

  k = deal(); fit(); var ro = new ResizeObserver(fit); ro.observe(play); ro.observe(stage);
  if (location.hostname === "127.0.0.1") window.__nade = { get s() { return { step: step, love: love, k: k, s: s, W: W, H: H, gx: gx, gy: gy, ac: ac && ac.state, bufs: Object.keys(bufs) }; }, set k(v) { k = v; } };
  requestAnimationFrame(draw);
})();
