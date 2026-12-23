/* ひろいねこ 紹介ページの動き。外とは通信しない。Cookie も保存も使わない。
   1. 箱をのぞくと、別の柄の子ねこが顔を出す  2. 見ている時刻に合わせて、ねこの様子を1行出す
   3. 動画は見えている間だけ再生  4. 動きを止めるボタン */
(function () {
  "use strict";
  var doc = document, en = doc.documentElement.lang === "en";
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var stopped = false;

  /* 1. 箱をのぞく。絵は img/kittens.png(48x34 を横7・縦6。0番は空の箱、1番から41番が柄) */
  var COATS = /*COATS*/[["くろ","black"],["くろ","black"],["しろくろハチワレ","black with a white face"],["しろくろ(白おおめ)","black, mostly white"],["グレー","gray"],["グレー","gray"],["グレー白ハチワレ","gray with a white face"],["グレー白(白おおめ)","gray, mostly white"],["サバトラ","gray tabby"],["サバトラ","gray tabby"],["サバ白ハチワレ","gray tabby with a white face"],["サバ白(白おおめ)","gray tabby, mostly white"],["キジトラ","brown tabby"],["キジトラ","brown tabby"],["キジ白ハチワレ","brown tabby with a white face"],["キジ白(白おおめ)","brown tabby, mostly white"],["チョコ","chocolate"],["チョコ","chocolate"],["チョコ白ハチワレ","chocolate with a white face"],["チョコ白(白おおめ)","chocolate, mostly white"],["シャムがら","Siamese"],["サビ","tortie"],["サビ","tortie"],["サビトラ","torbie"],["サビトラ","torbie"],["パステルサビ","pastel tortie"],["パステルサビ","pastel tortie"],["パステルサビトラ","pastel torbie"],["パステルサビトラ","pastel torbie"],["みけ","calico"],["キジみけ","tabby calico"],["パステルみけ","pastel calico"],["ちゃトラ","orange tabby"],["ちゃトラ","orange tabby"],["ちゃしろハチワレ","orange with a white face"],["ちゃしろ(白おおめ)","orange, mostly white"],["クリームトラ","cream tabby"],["クリームトラ","cream tabby"],["クリーム白ハチワレ","cream with a white face"],["クリーム白(白おおめ)","cream, mostly white"],["白","white"]]/*END*/;
  var kit = doc.querySelector(".kit"), peekBtn = doc.getElementById("peek"), say = doc.getElementById("say");
  function show(n) { kit.style.setProperty("--c", n % 7); kit.style.setProperty("--r", Math.floor(n / 7)); }
  if (kit && peekBtn && COATS.length) {
    var FIRST = 31, bag = [], cur = FIRST, busy = false;   /* 31番はキジ三毛。はじめから見えている子 */
    var next = function () {
      if (!bag.length) {
        for (var i = 1; i <= COATS.length; i++) if (i !== cur) bag.push(i);
        for (var j = bag.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = bag[j]; bag[j] = bag[k]; bag[k] = t; }
      }
      return bag.pop();
    };
    var peek = function () {
      if (busy) return;
      busy = true; show(0);
      setTimeout(function () {
        cur = next(); show(cur); busy = false;
        var c = COATS[cur - 1];
        say.textContent = en ? "A kitten about 1 month old (" + c[1] + ") is looking up at you." : "せいご1か月くらいの、" + c[0] + "の子ねこが見上げています。";
        peekBtn.textContent = en ? "Look again" : "もう一度 のぞく";
      }, 320);
    };
    peekBtn.hidden = false;
    peekBtn.addEventListener("click", peek);
    kit.addEventListener("click", peek);
    kit.style.cursor = "pointer";
  }

  /* 2. いまの時刻のねこ。時間の区切りは、アプリの「猫の一日」の重みと同じ(4・7・10・16・19・22時) */
  var now = doc.getElementById("now");
  if (now) {
    var tick = function () {
      var d = new Date(), h = d.getHours(), m = ("0" + d.getMinutes()).slice(-2);
      var i = h < 4 || h >= 22 ? 0 : h < 7 ? 1 : h < 10 ? 2 : h < 16 ? 3 : h < 19 ? 4 : 5;
      var T = en
        ? [["your cat is most likely fast asleep.", "night"], ["your cat is up early, running around.", "morning"], ["your cat is grooming, or watching the window.", "morning"], ["your cat is most likely asleep.", "noon"], ["your cat is in the mood to play.", "evening"], ["your cat is taking it easy.", "night"]]
        : [["ねこは、よく眠っている時間です。", "night"], ["ねこは、早起きをして走り回る時間です。", "morning"], ["ねこは、毛づくろいをしたり、窓の外を見たりする時間です。", "morning"], ["ねこは、よく眠っている時間です。", "noon"], ["ねこは、遊びたくなる時間です。", "evening"], ["ねこは、くつろいでいる時間です。", "night"]];
      var clock = en ? (h % 12 || 12) + ":" + m + (h < 12 ? " am" : " pm") : h + ":" + m;
      now.textContent = "";
      var b = doc.createElement("b"), a = doc.createElement("a");
      b.textContent = clock; a.href = "#" + T[i][1]; a.textContent = en ? "Right now, " + T[i][0] : "いま、" + T[i][0];
      now.append(b, a);
    };
    tick(); setInterval(tick, 30000);
  }

  /* 3. 動画は、見えている間だけ音なしで再生する。動きを減らす設定の時は止め絵のまま */
  var vids = doc.querySelectorAll("video[data-loop]");
  function run(v) { if (v._in && !stopped && !calm.matches) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }
  if (vids.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._in = e.isIntersecting; run(e.target); }); }, { rootMargin: "120px" });
    vids.forEach(function (v) { v.muted = true; io.observe(v); });
    calm.addEventListener("change", function () { vids.forEach(run); });
  }

  /* 4. 動きを止める */
  var still = doc.getElementById("still");
  if (still) {
    still.hidden = false;
    still.addEventListener("click", function () {
      stopped = !stopped;
      doc.documentElement.classList.toggle("still-on", stopped);
      still.textContent = stopped ? (en ? "Play motion" : "動きを戻す") : (en ? "Stop motion" : "動きを止める");
      vids.forEach(run);
    });
  }
})();
