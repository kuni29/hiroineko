# ひろいねこの紹介ページと素材のページ

iPhone・iPad のアプリ「ひろいねこ」(App Store の番号 6836693162)を紹介する、静的なページです。
組み立ては要りません。HTML と CSS と少しの JavaScript だけで、外から読む物・Cookie・計測はありません。

| ページ | 日本語 | 英語 |
|---|---|---|
| 紹介 | `index.html` | `en/index.html` |
| 素材(記事や動画で紹介する方へ) | `press/index.html` | `en/press/index.html` |
| 遊べる1ページ(箱の子ねこを、なでて ねむらせる) | `nade/index.html` | なし |

## 手元で見る

```
python3 -m http.server 8791 --bind 127.0.0.1
```

http://127.0.0.1:8791/ を開きます。

## 公開する(GitHub Pages)

2026年12月24日に公開しました。https://kuni29.github.io/hiroineko/

- `main` に push すると、数分でページが替わります(Settings の Pages は、`main` の `/ (root)`)
- 替わったら `python3 tools/check.py --net` で、外のリンクも含めて点検します
- コミットの作者は、このフォルダの中だけ noct にしてあります(公開すると履歴も見えるため)。別の Mac で直す時は、先に `git config user.name noct` と `git config user.email noct.kuni29@gmail.com` を設定します
- Google Search Console に `https://kuni29.github.io/hiroineko/sitemap.xml` を登録すると、検索に出るのが早くなります

### App Store へのリンクの印

App Store へのリンクには、どのページから来たかが分かる印(`ct`)を付けています。数は App Store Connect の分析のキャンペーンに出ます(はじめて入れた人が5人以上になってから)。ページに計測の部品は入れていません。

| 印 | 付けた所 |
|---|---|
| `lp` | 紹介の2枚のボタンとリンク、QR コード、iPhone の Safari の上に出る帯 |
| `nade` | 遊べる1ページの、遊び終わりのボタン |
| `press` | 素材の2枚の表のリンク。見えている字は、記事に写せるよう印のない形 |

`robots.txt` は、ドメインのいちばん上(https://kuni29.github.io/robots.txt)に置いた時だけ効きます。
`/hiroineko/` の下に置く間は、サイトマップは 6 の登録で知らせます。

### 公開先の URL を変える時

`https://kuni29.github.io/hiroineko/` を、次のファイルで全部置き換えます。

- `index.html`、`en/index.html`、`press/index.html`、`en/press/index.html`
- `sitemap.xml`、`robots.txt`、`tools/check.py`

## 文の出所

どの文も、アプリ 1.8 のコードと、App Store に出している文で確かめて書きました(2026年12月23日)。はじめの48時間の値引きは、1.9 が公開された 2026年12月25日に、版・App Store での名前・8日目からの無料の範囲は、1.11 が公開された 2026年12月30日に直しました(素材の画面の絵は 1.8 のままです)。
元は side-projects の `products/hiroineko/` です。

| 書いたこと | 出所 |
|---|---|
| 値段、無料の範囲、購入の中身 | `store/metadata.md`、`store/en/metadata_en.md` |
| 国の数、公開日、版、大きさ、年齢区分 | App Store の公開の情報(iTunes Search API)、`store/asc/` |
| 一日の過ごし方、しぐさの数、育つ速さ | 1.8 のコード(コミット bc8e26d8 の `index.html`) |
| 見た目 2,058種類 | 1.8 のコードで、出る組み合わせを数えた数 |
| AI の道具を使ったこと | 海外の媒体へ送る知らせの下書きと同じ内容 |
| 言葉づかい | `store/brand_voice.md` |
| 色と書体 | `DESIGN.md` |

まだ出ていない機能や値引きは、ページにもこの README にも書きません(公開すると README も見えるため)。出たあとに足します。

## 直す時

| 変わった物 | 直す所 |
|---|---|
| 値段 | 紹介2枚の値段の表、素材2枚の事実の表とよくある質問(無料の範囲)、フッターの日付 |
| 無料の範囲 | 紹介2枚の値段の表の上の文、素材2枚の「無料の範囲」とよくある質問 |
| App Store での名前 | 日本語の紹介の構造化データ、英語の紹介の題と構造化データ、素材2枚の「App Store での名前」 |
| 版 | 素材2枚の「いまの版」と「アプリの画面」の説明、フッターの日付 |
| 使える国 | 素材2枚の「使える国」 |
| 評価が付いた | 構造化データ(`application/ld+json`)に足せる。0件の間は入れない |
| ページの字 | 直したあとに、下の書体の作り直しをする |
| 素材の絵 | `press/files/` を差し替え、画素と KB の表記も直す |

直したら `python3 tools/check.py` を動かします。タグ、リンク、絵の大きさ、使えない字、重さを見ます。
ページを直した日は `sitemap.xml` の `lastmod` も直します。

### 書体の作り直し

ページで使っている字だけを入れて軽くしています。新しい字を足すと、その字だけ端末の書体で出ます。

```
/usr/bin/python3 tools/make_fonts.py <side-projects の products/hiroineko/fonts>
```

## 絵と動画

| 場所 | 中身 |
|---|---|
| `img/room-*.png` | アプリ 1.8 の部屋。1ドット1画素のまま取り出し、壁と床を左右に広げた物 |
| `img/kittens.png` | 箱の子ねこ。48x34 が横7・縦6。0番は空の箱、1番から41番が柄 |
| `img/widget-*.png` | ウィジェットの中サイズ。1.8 のウィジェットの絵を描くコードで出した物 |
| `img/first-day.*` | 子ねこが箱から出る動画(`promo/header_video/`)と、その止め絵 |
| `press/files/` | 渡す素材。`ja`・`en` はその言葉の画面、`art` は字のない絵 |

### 遊べる1ページ(`nade/`)

- 動きは `js/nade.js`、見た目は `css/nade.css`。通信・Cookie・保存は使わない(読むのは自分のサイトの絵と音だけ)
- `nade/kittens.png` は48匹の1か月の子ねこ。1匹が横1列で、38x34 が22こま。並びは `js/nade.js` の `FRAMES`、柄の名前は `KITTENS`(縦の並びと同じ順)
- `nade/snd/` の音は、アプリの中の音を書き出した物(`purr` は3秒でつながる形を2回とすこし)
- 遊びの長さは `rub()` の `d / 520`(なでた長さが520ドットで眠る)
- `img/og-nade.png` は、このページを 1200x630 で写した絵

ドット絵は CSS で整数倍に大きくしています(`--s` が1ドットの大きさ)。

## 使っている物の決まり

- 書体: Zen Kaku Gothic New と DotGothic16(SIL Open Font License 1.1)。ライセンスの全文は `fonts/OFL-*.txt`
- App Store のバッジ: Apple が配っている物をそのまま使っています。形・色・縦横の比を変えない、1つの画面に1つ、まわりに高さの4分の1以上の空きを取る。決まりは https://developer.apple.com/app-store/marketing/guidelines/
- 商標の1行は、全部のページのフッターに入れています
