# 網站的工具和說明

網站是純靜態網頁，放在 GitHub Pages：改完檔案、跑 `python tools/build.py`、推上 GitHub 就會上線。

## 檔案在哪裡

| 位置 | 內容 |
|---|---|
| `index.html` | 頁面骨架（每一頁的 HTML） |
| `css/` | 樣式的原始檔，一個區塊一個檔案 |
| `js/` | 程式的原始檔，一個功能一個檔案 |
| `site.css`、`site.js` | 網頁實際載入的檔案：`tools/build.py` 把 `css/`、`js/` 照順序合併而成，不要直接改 |
| `js/data.js` | 網站資料：`WORKS` 作品、`HOME_SLIDES` 首頁輪播、`GOODS` 周邊、`BOOKS` 畫冊、`CHARACTERS` 作品牆的角色按鈕，一件一行 |
| `img/` | 圖片（見下方） |
| `audio/` | 背景音樂 `bgm.mp3`、按鈕點擊音效 `click.mp3`（見「音樂和音效」） |
| `tools/` | 這裡的工具 |
| `worker/` | 留言板的後台（見「留言板」） |

**樣式**（`css/`）照這個順序合併，順序會影響哪一條規則優先，不要隨意調換：
`base` 基本設定、所有按鈕、頁首、選單 → `home` 首頁輪播，以及作品牆的標題、分類切換、NSFW → `artbook` 畫冊、3D 書、材質、3D 檢視 →
`works` 作品牆、作品頁 → `goods` 價格、周邊 → `nav` 語言切換、手機選單 → `game` 遊戲頁 →
`lightbox` 看圖的視窗 → `about` 關於、聯絡、頁尾 → `event` 展場 → `board` 留言板 → `motion` 動畫 → `responsive` 窄螢幕、減少動態。

**按鈕**全站同一套樣子（`css/base.css` 的 `.pill`、`.btn`，2026-12-07 起）：暗金色細框、半透明的底、陰影，字白色、
前面的小圖示金色；滑鼠移上去（或選單打開、分頁選中時）框和字變金色，外圍一圈淡金色光暈。小的 `.pill` 高 36px：
分享、製作過程影片、SORT、加入行事曆、角色按鈕、看圖視窗和留言板的按鈕；大的 `.btn` 用在主要動作（購買、前往賣場、
送出、追蹤），字是金色，`.btn ghost` 是白字。只有圖示的圓形按鈕（`.ring-btn`）用下面連結按鈕的圓框。
新的按鈕加上 `pill`、`btn`（只有圖示的用 `ring-btn`）就好，不要另外寫框和顏色。

**連結按鈕**（`.go-btn`，2026-12-12 起，你選的 C）：原本是底線字的連結（在 X／YouTube 看更多、在 YouTube 觀看、
在 pixiv 查看、前往 Google 雲端相簿、全部完稿，和留言板管理頁的下載原檔、登出）改成「字＋旁邊一個 32px 小圓框」，
圓框是同一種暗金細框，裡面是金色小圖示；滑鼠移上去字變金色、圓框填滿金色、圖示往它的方向動一下。
圖示在 `index.html` 的 `go-out`（到別的網站 ↗）、`go-back`（← 回去，圓框放在字前面）、`go-dl`（下載）、`go-exit`（登出）、
`go-ret`（↰，上一頁）。只有圓框、沒有字的按鈕見下面的「圓形按鈕」。
寫法：`<a class="go-btn"><span data-i18n="…">字</span><span class="go-ic" aria-hidden="true"><svg><use href="#go-out"/></svg></span></a>`；
翻譯放在裡面的 `span`，不要放在 `a` 上（不然換語言時會把圓框洗掉），翻譯的字也不要再加 ↗。

**句子中間的連結**（`.peek`，2026-12-12 起，你選的 F）：作品頁「這張插畫做成了周邊：A、B」、畫冊頁的周邊、周邊頁的「內含畫冊」、
Tag 頁、粉絲照片頁的周邊名稱，和關於頁的「看遊戲介紹」。平常是白字＋金色點點細線；滑鼠移上去字和線變金色、線變實線，
字的上方浮出一個小框（同一種暗金細框），框裡柔光圓圈上放那件周邊的去背圖（畫冊放封面、遊戲放遊戲圖）。
圖片在滑鼠第一次移到那一行時才載入；上面被頁首擋住時小框改出現在字的下面，靠近畫面左右邊時往內移。
手機沒有滑鼠：點第一下浮出小框、不會跳頁，再點小框或名字才進去，點別的地方小框收起來（你選的乙）。
小框關著的時候整個不存在（不會讓手機多出可以往旁邊滑的空間），圖片載入後淡入。
程式在 `js/core.js` 的 `linkLine`、`peekSet`、`peekPlace`，手機點擊在 `js/main.js`；
寫在 `index.html` 裡的（關於頁）翻譯放在裡面的 `span`，字後面不加 →。

**圓形按鈕**（`.ring-btn`，2026-12-12 起：你先說「把上一頁按鈕的設計也改成一致」，再說「全部改成一樣」，又說「影片播放鍵和小 ✕ 改」，
最後說作品頁的播放鍵「改成之前的大小 設計保留」、底下的上一個／下一個「文字移除 也改成同樣設計」）：
只有圖示、沒有字的按鈕，全部是連結按鈕的同一個 32px 圓框，滑鼠移上去一樣填滿金色、圖示變深色。用在：
標題左上角的上一頁（`.back`）、型錄和粉絲照片貼文的翻頁 ← →、看圖視窗的縮小／放大／關閉和左右箭頭、周邊頁的放回品書 ✕、
留言板修圖對照的放大、遊戲頁卡牌的 ← →、FF47 清單的 − + ×、留言板附加圖片縮圖上的 ✕、縮小視窗標籤上的 ✕。
看圖視窗變窄（手機）時，「顯示實際尺寸」和書的「還原角度」只剩圖示，也變成同樣的圓鈕（`css/lightbox.css` 的 `@container`）。
影片中間的播放鍵（作品頁的製作過程影片、首頁 YouTube 視窗裡的影片）也是這個圓框（`.go-ic tl-play`，`js/work.js` 的 `tlPlay()`）：
整張影片卡片是連結，滑鼠移到卡片上任何地方，圓框就填滿金色。作品頁的影片大，播放鍵維持原本的 78px（裡面的 ▷ 跟著放大，
`css/works.css` 的 `.tl-box .tl-play`）；首頁 YouTube 視窗裡的是 32px。
作品、畫冊、周邊、粉絲照片頁最底下的上一個／下一個（`.proj-nav`）：沒有字，只有圓框 ← →，下面是那一頁的名字；
整個是一個連結按鈕（`.go-btn go-back`／`go-next`），滑鼠移到圓框或名字上，圓框填滿金色、箭頭往外動一下、名字變金色。
讀螢幕的人會聽到「上一個／下一個＋名字」（藏起來的 `.vh` 字，翻譯是 `list.prev`、`list.next`）。
疊在圖片上的圓鈕（看圖視窗的左右箭頭、播放鍵、縮圖上的 ✕）底色深一點（`--ring-bg-pic`），在亮的圖上也看得清楚。
有方向的圖示，滑鼠移上去時往那個方向動一下（`go-back` ←、`go-next` →、`back` ↰、縮小 ↙）；✕、□、放大鏡、＋、−、播放 ▷ 不動。
停用時（第一張、最後一張）變淡、不會亮；四周多留 6px 讓手指好按。
圖示在 `index.html`：`go-back`、`go-next`、`go-x`（✕）、`go-zoom`（放大鏡）、`go-plus`、`go-minus`、`go-ret`（↰）、`go-play`（▷）；
看圖視窗的縮小、放大圖示直接寫在按鈕裡。
寫法：`<button type="button" class="ring-btn go-next" aria-label="…"><svg aria-hidden="true"><use href="#go-next"/></svg></button>`，
名字放在 `aria-label`。
首頁右下角的 X／YouTube 按鈕（會展開成視窗）不是這種按鈕，維持原樣。

**程式**（`js/`）照這個順序合併成一個 `site.js`，前面檔案定義的東西後面的檔案可以直接用：
`data` 資料 → `core` 共用小工具 → `i18n` 三種語言的文字 → `game` 遊戲頁 → `lightbox` 看圖的視窗 →
`menu` 手機選單 → `goods` 周邊 → `event` 展場 → `wall` 作品牆 → `work` 作品頁 → `tag` 標籤頁 → `artbook` 畫冊列表、畫冊頁 →
`book3d` 3D 書和 3D 檢視 → `motion` 捲動動畫 → `home` 首頁輪播 → `router` 換頁 → `about` 關於頁 → `board` 留言板 →
`lang-switch` 切換語言 → `sound` 音樂和音效 → `main` 啟動（最後一個）。
順序寫在 `tools/build.py` 裡；新增檔案的話也要加進那裡。
合成一個檔案載入，是為了讓開頁時的執行順序跟拆檔前完全一樣（分開載入的話，有些等字型載入完才做的動作會在檔案之間提早執行）。

**圖片**（`img/`）：

| 位置 | 內容 |
|---|---|
| `img/<id>.webp`、`img/<id>_p1.webp`… | 作品頁上的圖，長邊 1200 |
| `img/z/` | 作品的原尺寸，放大檢視用 |
| `img/proc/`、`img/proc/z/` | 過程動畫：作品頁上的（寬 1000）、原尺寸 |
| `img/steps/<id>_<k>.webp`、`img/steps/z/` | 製作過程的每一步（k 從 1 數）：作品頁上的（長邊 1200）、原尺寸 |
| `img/cut/<id>_<k>.webp` | 去背的角色，作品牆封面用（見「加一件作品」的「去背角色當封面」） |
| `img/ab/<slug>_p<n>.webp` | 畫冊跨頁，寬 1400（p0 是封面跨頁） |
| `img/ab/z/<slug>_p0.webp` | 封面跨頁寬 2560，畫冊頁的 3D 書用 |
| `img/ab/x/` | 畫冊跨頁原尺寸：3D 檢視和放大檢視用 |
| `img/ab/<slug>_foil.webp` | 燙箔遮罩（目前只有 FF43） |
| `img/nsfw/` | NSFW 區的三張模糊預覽 |
| `img/cards/`、`img/char*.webp`、`img/shot*.webp` | 遊戲頁（遊戲頁有新內容時，順便改 `index.html` 遊戲頁大圖下的「最後更新」日期：`<time>` 的 `datetime` 和顯示的日期都要改） |
| `img/yt/` | 縮時影片的封面 |
| `img/goods-<slug>-<n>.webp`、`img/goods-bg.webp` | 周邊商品頁：去背的商品（`goods_pieces.py`）、拿出商品時品書右邊展開的背景（`catalog_bg.py`） |
| `img/share-og.jpg`、`img/share-x.jpg` | 分享預覽圖：網址貼到其他社群時顯示的圖（見「分享預覽圖」） |

## 網址（mania8522191.com）

網站的網址是 `https://mania8522191.com`（2026-11-28 起），舊的 `https://mania8522191.github.io` 會自動轉過來。
- 網域在 Cloudflare 買的（Domains → Registrations），每年自動續約 US$11.17，註冊人資料不公開。
- Cloudflare 的 DNS 有 4 筆 A（185.199.108–111.153）、4 筆 AAAA（2606:50c0:8000–8003::153）指向 GitHub Pages，
  `www` 是 CNAME 到 `mania8522191.github.io`。這 9 筆是 Proxied（橘色雲朵）：訪客先到 Cloudflare，再由它向 GitHub 拿網頁。
  SSL/TLS 模式要是 Full（不能用 Flexible，會無限轉址）。GitHub 設定頁的 DNS 檢查可能顯示警告，不影響網站。
  另有一筆 TXT `_github-pages-challenge-mania8522191`（DNS only），是 GitHub 帳號的網域驗證，不要刪。
- 經過 Cloudflare 才有的功能（2026-11-28 開）：
  - 擋 AI 訓練爬蟲：Security → Settings → AI Crawler and Agent access policies，Training 設 Block（搜尋引擎照常放行）。
  - 防盜連：Security → Settings 的 Hotlink Protection（只管 jpg/png/gif），加上 Security rules 的自訂規則
    「Hotlink: site pictures only on this site」：`/img/` 的檔案被別的網站引用就擋（直接開、分享預覽不受影響）。
  - 遮 Email：Security → Settings 的 Email Address Obfuscation，網頁原始碼裡的 Gmail 會被藏起來，訪客照常看得到。
  - 流量統計：帳號的 Web analytics（自動加在網頁上，不用 cookie）。
  - DNSSEC：DNS → Settings。
  - 想回到直接連 GitHub：把那 9 筆改回 DNS only，上面這些功能就一起停用。
- GitHub 的 repo 設定 → Pages → Custom domain 填 `mania8522191.com`，勾 Enforce HTTPS；repo 裡的 `CNAME` 檔就是這個設定，不要刪。
- `tools/check_deploy.py` 直接向 GitHub 拿檔案比對，因為 Cloudflare 會改寫首頁（遮 Email、加統計）。
- 網站裡寫著網址的地方：`index.html` 的分享預覽和語言連結、`tools/check_deploy.py`、留言板後台 `worker/wrangler.toml` 的
  `SITE`（通知信裡的連結）和 `ORIGINS`（哪些網址可以用留言板；改了要 `npx wrangler deploy`）。

### 網頁的網址（2026-11-28 起，照選單分資料夾；2026-12-06 起作品放在分類的資料夾）

| 頁面 | 網址 |
| --- | --- |
| 首頁 | `/` |
| Illustrations 作品牆 | `/illustrations`；分類 `/illustrations/fanart`、`/originalart`、`/nsfw` |
| 一件作品 | `/illustrations/<分類>/<年>/<編號>`，例如 `/illustrations/fanart/2023/09`（星街すいせい「みちづれ」）、`/illustrations/originalart/2023/01` |
| 合集裡的一張 | `/illustrations/<分類>/<年>/<編號>/<第幾張>`，例如 `/illustrations/fanart/2020/04/03` |
| tag 頁 | `/illustrations/tags/<tag>` |
| Art Books、一本畫冊 | `/art-books`、`/art-books/<年>/<編號>`，例如 FF47 是 `/art-books/2026/02` |
| Goods、一場的品書、一件周邊 | `/goods`、`/goods/<年>/<場次>`（`/goods/2026/ff47`）、`/goods/<年>/<場次>/<編號>`（`/goods/2026/ff47/01`） |
| Fans：粉絲照片、一張（一組）照片 | `/fans`（下半是留言板；留言板的審核 `/board/admin`）、`/fans/<編號>`（以前一組裡的一張有自己的頁 `/fans/<編號>/<第幾張>`，現在打開它那一組） |
| 其他 | `/event`、`/game`、`/about`（個人簡介，下半是聯絡方式） |

- 編號是自動算的：作品照完成日期（作品牆上的日期）在同一個分類的那一年由舊到新排 01、02…（Fan Art、Original Art 各自編號），
  畫冊也照日期；周邊照品書的頁序。
  加一件比同年同分類其他作品還早的作品，後面作品的編號會往後推一號（分享出去的舊連結就會指到別件），所以新作品照常放最新的就好。
- 舊網址（`#w-<pixiv 編號>`、`#about`、`#g-set-a`…）都還能打開，會自動換成新網址；
  分類還沒分資料夾時的作品網址（`/illustrations/2023/13`：那一年全部分類一起編號）和 `/illustrations/fan-art`、`/original-art` 也是；
  選單合併前的 `/profile`、`/contact`、`/board`、`/fan-photos`（`/fan-photos/<編號>`）也是，`/contact` 和 `/board` 會直接捲到頁面裡的那一段
  （`js/core.js` 的 `OLD_SECTIONS`、`PAGE_PARTS`）。
- 網址是這樣來的：Cloudflare 有一條「Rewrite URL」規則，把沒有副檔名的網址（`/illustrations/fanart/2026/09`）都回傳 `index.html`，
  網址列不變，網站的程式再照網址打開那一頁（`js/core.js` 的 `pagePath`／`pageName`、`js/router.js`）。
  它後面還有第二條，只給社群的預覽爬蟲：作品、畫冊、周邊的網址改回傳 `share/` 裡那一頁的預覽（見「分享預覽圖」）。
  沒經過 Cloudflare 時（DNS only），GitHub 會給 `404.html`，它把訪客轉回首頁再打開那一頁。
- 本機預覽要用 `python tools/serve.py`（跟線上一樣會回傳 index.html），不能用 `python -m http.server`。
- 網頁裡的圖片和檔案路徑都從根目錄寫（`/img/…`、`/site.js`），因為網址有好幾層。

## 規則

- **放大檢視一律用原尺寸**（`img/z/`、`img/ab/x/`、`img/proc/z/`、`img/steps/z/`），不縮小。只有頁面上的小圖會縮。
- **R18 的頁面只放模糊過的圖**，不做清楚的版本，也不做原尺寸（`book_images.py --blur`、`nsfw_preview.py`）。
- **改了 `css/` 或 `js/` 裡的檔案，要跑 `python tools/build.py`**，重新合併出 `site.css`、`site.js`，
  並更新 `index.html` 裡的版本戳記（`?v=`），回訪的人才會拿到新檔案。沒跑的話，網頁上看不到修改。
  會寫資料的工具（加了 `--save` 時）會自動跑。
- **直接改原本那條，不要在後面另外加一條蓋過去。** 樣式、程式、文字都一樣：照上面的說明找到它在哪個檔案，就在那裡改。
- **字的大小只用 `css/base.css` 的 9 級（`--fs-*`）**，不另外寫 px，見「文字大小」。`build.py --check` 會列出沒照做的地方。
- **字重全站只有一種：一般（400）**，不加粗也不用細體，見「字重」。`build.py --check` 也會列出另外設字重的地方。
- **拿掉或換掉一個功能時，它的文字（`js/i18n.js` 三種語言）、樣式和圖片要一起刪。**
- **上線前跑 `python tools/build.py --check`，看到 `no leftovers` 才上線。**
  `build.py` 每次合併完都會檢查殘留：沒在用的程式、樣式、文字、資料欄位、圖片和音檔，還有一定會被蓋掉、不會生效的樣式，以及不在 9 級裡的字的大小和另外設的字重，
  有的話會一條條列出來，先刪乾淨（字的大小就改成 9 級之一）。如果它列的東西其實有在用（工具看不懂的寫法），就改進 `tools/check_code.py`，不要放著不管。

## 加一件作品

1. 在 `js/data.js` 的 `WORKS` 加一行，放在同分類作品裡日期對應的位置。欄位：
   - `id`：pixiv 作品編號；原創作品用 `o-<編號>`；沒有放上 pixiv 的同人作品用 `f-<資料夾>`（例如 `f-202408-01`）
   - `t` 標題，`cat` 分類：`"fan"` 或 `"original"`，`lab` 標籤（例如 `"hololive"`、`"Original Art"`），`tags` pixiv 標籤。
     作品頁上的每個 tag 都可以點，打開那個 tag 的標籤頁（`/illustrations/tags/<tag>`）：有這個 tag 的全部作品，排成跟作品牆一樣的拼貼，
     標題下面列出這些作品的相關周邊和收錄畫冊（周邊的 `works`、`books`，畫冊的 `works`）。
     Fan Art 作品牆上方的角色按鈕也通往標籤頁，名單寫在 `js/data.js` 的 `CHARACTERS`：`shown` 一直顯示，
     `more` 收在「更多角色」裡。名字要跟 tag 一字不差；還沒有作品的名字不會出現
   - `ym` 完成年月 `"2023.02"`：作品牆照它排序、分年份，作品頁也會顯示；空白的話用 `d` 的年月代替
   - `d` 日期 `"2026-11-06"`：放上 pixiv 的日期（原創作品是完成日），顯示在作品頁
   - `pos` 作品牆裁切的位置，例如 `"50% 35%"`
   - 選填 `row`：幾件作品要在作品牆上並排成一列時（像 2023 的四件衣裝 poncho、Bomber Jacket、着物、旗袍），每件都加同一個名字，
     例如 `"row": "outfits"`。日期相連、名字一樣的作品排成一列、橫跨兩邊，每件一欄寬；手機上兩件一排
   - `dims` 先寫 `[]`，下一步的工具會填
   - 有縮時影片才加 `yt`：`{"id": "YouTube 影片 ID", "dur": "22:20", "t": "影片標題"}`；作品頁影片下面先放標題，
     「在 YouTube 觀看」放在標題下面，兩個都置中
2. 做圖並填入尺寸（一頁一張原圖，照頁序）：
   `python tools/work_images.py <id> <原圖> [<第二頁原圖> ...] --save`
   長條圖用 `--width 900` 之類的寬度代替長邊 1200。
3. 有製作過程的話，做成「每一步」：作品頁的「製作過程」裡，一步一張輪流播放、播完從頭再來（跟過程 GIF 一樣一步 1.5 秒），
   下面一排步驟數字（01、02⋯），底下一條細線，金色沿著線走到下一步；點數字就跳到那一步，停一下再繼續播；點圖會用視窗打開那一步，
   放大是原尺寸，在視窗裡左右換步驟時，放大的大小和位置都不變。
   不要再把過程排成一張長條圖放在作品的頁裡。
   `python tools/process_steps.py <id> <階段1> <階段2> ... --save`
   階段照順序給，完稿放最後，大小要一樣。可以是圖檔、PSD（存檔時的樣子），或 PSD 裡的圖層（每層單獨放在白底上）：
   `02.psd:1-12` 是名稱 1 到 12 的圖層，`11-2.psd:11` 是名稱 11 的那一層；名稱不是數字的，用逗號隔開：`4-3.psd:Layer37,Layer42`。
   例：`python tools/process_steps.py 147595537 202608/11/11.psd:1-10 202608/11/11-2.psd:11 202608/11/11-2.psd --save`
   （存進 `steps`：`{"n": 步數, "d": [頁面寬, 高, 原尺寸寬, 高]}`）
   長圖（高超過寬的兩倍）加 `--width 900`，跟完稿一樣寬，在頁面上往下捲著看，下面那排數字會一直留在畫面下方：
   `python tools/process_steps.py 148923743 202608/07/07.psd:1-12 --width 900 --save`
   前幾步畫在直的畫布、後來才轉成橫的（像武道館）：那幾步後面加 `@90`（逆時針轉 90 度，`@-90` 是順時針），轉成跟完稿一樣：
   `python tools/process_steps.py 137386797 "202602/04/4.psd:Layer24(2),Layer30(2),Layer30(2)(2)(2),Layer30(2)(2)(2)(2),Layer31@90" 202602/04/4-2.psd:Layer35 "202602/04/4-3.psd:圖層 5,色調分離 1,Layer37,Layer42,Layer43" 202602/04/4-3.psd --save`
   畫布比貼出去的圖大（像 BanG Dream!「MyGO!!!!!」那張，下面多一截空白）：加 `--crop 左,上,右,下`，每一步都裁成那個範圍：
   `python tools/process_steps.py f-mygo "202602/14/14.psd:Layer44(2),Layer44,Layer46,Layer46(2),Layer48,圖層 2" --crop 0,0,5334,2703 --save`
   範圍可以超出畫布，超出的地方是白色（貼出去的圖四周比畫布多一圈白邊時，像「全衣装」第一張：`--crop -36,880,5036,5952`）。
   圖層在群組裡、別的群組也有同名的圖層（像 2023.02 那四套衣服，每套都是 1 到 5）：名稱前面加群組名稱 `Set1/`；
   每一步都畫在同一個背景圖層上的，加 `--under` 給那個圖層，每一步就放在它上面（不是白底）。`1-5,5` 是完稿放兩次，湊成 3 的倍數：
   `python tools/process_steps.py 151727321 202302/01/01-P.psd:Set1/1-5,5 --under 202302/01/01-P.psd:背景 --save`
   一件作品有兩張圖、各有自己的製作過程（像「全衣装」）：第二張的加 `--p 1`（跟圖檔名稱的 `_p1` 一樣），頁面上兩組各自播放：
   `python tools/process_steps.py 151696428 202302/07/07B-P.psd:1-5,5 --p 1 --save`
   （這時 `steps` 存成清單，第一張的在前）
   以前做的過程動畫（一個會動的 WebP，階段圖照順序；或一個 GIF）還是用：
   `python tools/process_anim.py <id> <階段圖1> <階段圖2> ... --save <id>`
   同一件作品第二頁的動畫，名稱用 `<id>_p1`。
4. 工具最後會印出檢查結果，看到 `no leftovers` 就沒問題（缺圖也會列在這裡）。
5. 本機預覽，再上線（見下方）。

**合集**（好幾張各自獨立的圖，例如塗鴉合集）：作品頁先把全部完稿排成跟作品牆一樣的拼貼（共用 `js/wall.js` 的
`makeCover`、`collage`），點一張進到那張自己的頁面（`/illustrations/<分類>/<年>/<編號>/<第幾張>`），完稿旁邊放差分和草稿；
左右鍵和頁尾的 Previous / Next 會換到上一張、下一張。
1. `WORKS` 那一行多加 `"pieces": true`。標題 `t` 可以寫成三種語言：`{"zh": "…", "en": "…", "ja": "…"}`（其他作品也可以）
2. 完稿照順序當成每一頁：`python tools/work_images.py <id> <完稿1> <完稿2> ... --save`
3. 草稿一頁配一張，沒有草稿的寫 `-`：`python tools/work_images.py <id> --sketches <草稿1> - <草稿3> ... --save`
   （存進 `sk`，圖是 `img/<id>_s<n>.webp`，n 從 0 數）
4. 有差分的話，一張完稿跑一次，編號用網站上的 No.：`python tools/work_images.py <id> --alts <No.> <差分1> [<差分2> ...] --save`
   （存進 `alt`，圖是 `img/<id>_a<n>_<k>.webp`，n 從 0 數、k 從 1 數）
5. 把網站上已有的作品併進合集：圖直接改名，不用重做（`git mv img/<舊 id>.webp img/<合集 id>_p<n>.webp`，`img/z/` 也一樣），
   刪掉舊作品那一行，再在 `js/data.js` 的 `MOVED` 加 `"<舊 id>": "<合集 id>/<No.>"`，舊網址就會轉到合集裡的那一張。

牆上的合集封面每次重新整理隨機發三張，什麼形狀的圖都可能發到；每張牌保持圖的比例，面積一樣：直的牌窄而高、
橫的牌寬而矮，看起來一樣大（`js/wall.js` 的 `dealCards`；分享到社群的預覽圖 `share_pages.py` 也一樣）。
整手牌的大小照牌的面積算，讓每張牌跟旁邊單張作品的封面差不多大（`js/wall.js` 的 `SOLO_AREA`）；
電腦上分兩邊排的時候，橫的牌在一邊放不下，就橫跨兩邊（`SPAN`），這時如果兩邊一長一短，
同一年的下一件先補進短的那邊，不留空。粉絲照片一組照片的封面也一樣。

**去背角色當封面**（Q 版作品，例如「起点‧終点」、チビキーホルダー，還有ブルアカ ネグリジェ series）：作品頁不變，牆上（和標籤頁）的封面改成跟合集一樣發牌，
但發的是去背的角色本人，全部照順序排（從左到右，後面的疊在前面上），沒有牌框，每個角色後面有一團圓形的柔光（`--lit`），黑色外框才看得清楚。
角色要在 PSD 的同一個圖層上、背景是透明的（背景在別的圖層），給圖層名稱和角色數：
`python tools/cover_cutouts.py 140064972 202602/12/12.psd:Layer76 6 --save`
角色各自是一張背景透明的圖（PNG）時，照順序給圖：
`python tools/cover_cutouts.py 137292428 202602/others/RE/12.png 202602/others/RE/13.png 202602/others/RE/14.png 202602/others/RE/15.png --save`
全身的立繪排成一排會互相遮到臉時（像ブルアカ ネグリジェ series），改成依外輪廓排：工具會試很多種擺法，挑佔的空間最少、
彼此也不會蓋到臉和光環的那一種（每次載入都一樣，不再隨機）。`--keep 第幾個:左,上,右,下` 是不能被蓋到的範圍（該角色圖的比例），
`--preview` 先畫出來看，`--seed`、`--aspect` 換一種擺法，`--loose` 越大彼此疊得越少：
`python tools/deal_cutouts.py 137292428 --keep 1:0.5,0,0.98,0.42 --keep 2:0.64,0,0.93,0.52 --keep 3:0.32,0,0.76,0.52 --keep 4:0.36,0,0.72,0.42 --save`
（存進 `deal`：每個角色的中心、角度和誰疊在誰上面）
（存進 `cut`：每個角色的寬高；圖是 `img/cut/<id>_<k>.webp`，k 從 1 數，全部同一個比例、最高的 900px）

**作品頁的圖去背**（Q 版作品、2025 的圓形圖、ブルアカ ネグリジェ series）：網站上的圖原樣（同樣大小、同樣構圖）換成去背的版本，從 PSD 裡背景是透明的那個圖層重畫，
工具會自己找出圖在圖層裡的位置和比例，不用手動對。一張圖跑一次，`<n>` 是第幾張（0 是第一張）：
`python tools/clear_images.py 137310133 0 202508/03/3.psd:Layer28 --save`
只要圖層裡的第 k 個角色（共 m 個，從左數）時寫成 `#k/m`，例如「起点‧終点」的第 3 張是第 3 個角色：
`python tools/clear_images.py 140064972 2 202602/12/12.psd:Layer76#3/6 --save`
已經有去背好的圖（背景透明的 PNG）也可以直接給：`python tools/clear_images.py 137292428 0 202602/others/RE/12.png --save`
（存進 `"clear": true`：這件作品的圖後面不墊底色，作品頁、看圖視窗、作品牆封面都是；有原尺寸的圖原尺寸也會一起做）
畫在白色畫布上、沒有透明背景圖層的（像「全衣装」，PSD 裡每一步都是壓平的白底圖）：加 `--white`，工具先把白底拿掉再重畫。
拿掉的是：碰到畫面邊緣的白，和作品中間透出來的白（東西之間的縫、蕾絲的洞、髮絲之間）；白色或淺色部分裡的白點（亮點、白色條紋沒塗到的邊）會留著。
貼著背景的近白色（很淡的筆觸）和單獨的淡色痕跡（白底上看不到、黑底上才會出現）也一起拿掉；邊緣那一兩個 px 的半透明照旁邊的顏色算，黑底上不會有白邊：
`python tools/clear_images.py 151696428 0 202302/07/07-P.psd:6 --white --save`
想先看效果：`python tools/white_ground.py 202302/07/07-P.psd:6 試看.png --map 地圖.png`
（地圖上：背景深灰、縫洋紅、近白橘、淡色痕跡青、半透明的邊綠、留下的白點黃）

**兩張圖並排**（像「全衣装」：角色和她的全部衣服）：作品那一行加 `"side": true`，作品頁的圖排成一列、每張一欄，製作過程也一樣並排；
手機（720px 以下）照舊上下排。圖也去背了（`"clear": true`）的話，作品牆（和標籤頁）的封面兩張都放上，跟去背角色的封面一樣發牌，
從封面點進作品頁、再回到牆上時，每張圖各自移到自己的位置。

## 加一本畫冊

1. 跨頁 JPG 放在 `gpt/AB-JPG/<YYYYMM- FFnn>/`：封面跨頁（左封底、右封面）和內頁跨頁，裁切好、sRGB。
   印刷檔如果是單頁的，要先拼回跨頁（FF47 就是這樣做的）。
2. 在 `js/data.js` 的 `BOOKS` 加一行，放在日期對應的位置。欄位：
   - `slug` 例如 `"ff48"`，`ev` 例如 `"FF48"`，`ym` 發行年月 `"2027.02"`，`t` 書名（照作者寫的）
   - `mat` 封面材質：`"gloss"` 銅版紙＋亮膜、`"matte"` 銅版紙＋霧膜、`"ivory"` 象牙紙
   - `size` 尺寸：`"a4sq"` A4 正方形、`"b5"`、`"a5land"` A5 橫式；`pp` 頁數；`print` `"color"` 或 `"mono"`
   - 選填：`tk` 厚度（預設 0.012，厚的書 0.027）、`"rtl": true` 右翻書、`foil` 燙箔
   - 選填：`works` 書裡收錄、網站上也有的作品 id，例如 `["142549210", "148068024"]`。
     這些作品的 tag 頁會列出這本畫冊，也會列出內含這本畫冊的周邊
   - `pages` 先寫 `[]`，下一步的工具會填
3. 做圖並填入尺寸：
   `python tools/book_images.py <slug> <封面跨頁> <內頁跨頁> [...] --save`
   R18 的內頁加 `--blur 1,2`（頁碼，封面是 0）。
4. 有燙箔的話，從封面 PSD 的燙箔圖層做遮罩，再在那本書加上 `"foil": "blue"`：
   `python tools/foil_mask.py <slug> <Cover.psd> 燙藍`
5. 新的尺寸或材質名稱要在 `js/i18n.js` 三種語言都加文字（`bk.size.*`、`bk.mat.*`）。
6. 手動改過 `js/data.js` 或 `js/i18n.js` 的話（例如加上 `foil`），再跑一次 `python tools/build.py`。
   看到 `no leftovers` 後，本機預覽，再上線。

## 周邊（Goods）

周邊頁（`/goods`）依年份排：上面一排年份按鈕，旁邊可以切換由新到舊、由舊到新（跟畫冊列表一樣），
每一年一段（大標題是年份），放那年各場次的品書；點品書進到品書頁，那場的周邊都在品書頁的品書下面。
沒有品書的場次，周邊直接列在周邊頁。只會列出有周邊或品書的場次，不會有空的段落。
- 周邊寫在 `js/data.js` 的 `GOODS`，一件一行，新的場次放最上面；`ev` 是場次（例如 `"FF48"`），
  同一個 `ev` 的周邊排在一起；場次的年份照它品書的日期（`d`），沒有品書就照同場次畫冊或活動的日期；兩者都沒有時，在該場商品填 `year`。
  新的一年會自動多一顆按鈕；周邊照品書的順序排（`GOODS` 裡的順序）
- 品書寫在 `js/data.js` 的 `CATALOGS`，以 `ev` 配對周邊。FF47 的お品書き不放在作品牆，有自己的一頁 `/goods/2026/ff47`。
  舊的作品網址 `#w-148499079` 也會轉到這一頁
- 周邊頁上的品書（沒有外框）：左邊是前三頁疊成一手牌（跟作品牆的塗鴉合集一樣），
  頁碼從左到右，第一張在最上面；右邊是場次全名（金色小標，例如 Fancy Frontier 47，跟畫冊卡片上的場次一樣大）、
  名稱、張數和箭頭。品書頁不顯示 tag
- 品書頁：10 張橫排，滑鼠按住左右拖曳翻頁（拖超過五分之一張就到下一張），手機用手指左右滑（`js/core.js` 的 `strip`，
  粉絲照片的原貼文也用這個）；
  中間那張以外，左右兩側漸層淡出。
  下面的箭頭也能翻頁，中間顯示第幾張。點一張（沒拖曳）會開看圖的視窗。再下面是全部周邊
- 周邊卡片的圖就是那件周邊在品書裡的那一頁（`GOODS` 的 `pg` 從 0 算）；獨立商品照用 `"image":["img/檔名.webp",寬,高]`。沒有拆件圖可省略 `parts`。卡片使用正方形圓角金色細框
  （跟活動膠囊、右下角按鈕同一種線，`--ring-*`），滑鼠移上去框會亮、圖會靠近一點
- 內容物有畫冊的周邊，在 `GOODS` 那一件加 `books`（畫冊的 slug，例如 `"books":["ff47"]`）：
  商品頁價格下面會出現「內含畫冊：」連到那本畫冊，畫冊頁也會出現「這本畫冊收錄在周邊：」連回來
- 商品頁左邊也是那一頁品書，下面的提示「點圖片拿出商品」前面有金色的 X 字四向箭頭（跟畫冊的說明同一種樣式）。
  點圖（或按 Enter）分四步：
  1. 品書等比例放大：左邊不動往右長，盡量撐滿螢幕高度，至少 1.2 倍；畫面捲到整張看得到的地方，右邊的說明移到下面
  2. 品書上的字淡出：去背的商品和背景就在品書畫的位置，所以只有字消失
  3. 圖往右展開，露出後面的背景，直到填滿整個框；同時商品整組一起移到框的左右正中間（整組置中，每件的相對位置不變），
     超出品書頁的商品（例如紙袋的右邊）也跟著露出來。
     置中只看商品在框的高度裡的部分：照商品圖的形狀（不透明的地方）算，所以紙袋伸出框下面的下半部不算，整組才不會被它拉偏。
     框外的部分還在，一起移動，拖曳時可以拉進框裡
  4. 背景淡出，只剩去背的商品，範圍出現金色細框，框的正中間有一點柔光；可以用滑鼠按住拖曳到框裡任何地方
     壓克力的商品拿出來時，會有一道光從左到右掃過每一件（一亮一淡兩條斜線，是壓克力的正面和背面），掃過就沒了，
     不跟著滑鼠、也沒有固定的燈。哪幾件是壓克力寫在 `GOODS` 那一件的 `shine`（拆件圖的編號，從 1 數，例如 `"shine":[1,2,3]`）；
     亮度在 `css/goods.css` 的 `.gd-glint`。全部用白光，不用彩虹。紙類、布類的不加

  按右上角 ✕ 照相反的順序放回。手機上圖不變大、不展開，商品一樣會整組置中、淡出成去背的商品，手指照常捲動頁面
- 品書頁的背景和第 3 步展開的背景是同一張圖（FF47 是 `202608/11/webbg.jpg`，3:2），品書和往右展開的部分接在一起，看不到接縫：
  `python tools/catalog_bg.py <背景圖> <廣告資料夾>`（FF47：`python tools/catalog_bg.py 202608/11/webbg.jpg 202608/CMYK/ADs`）
  - 品書每一頁原本的背景（廣告 PSD 共用的最下面那層）換成這張圖，從左上角照頁面的高度鋪。品書是正方形，所以露出圖的左邊三分之二
  - 同時做出 `img/goods-bg.webp`（同一張圖，高 1200），商品頁展開時接在品書右邊。框最寬 3:2，跟圖一樣，所以一張圖就夠，不用多種尺寸
  - 有廣告 PSD 的頁面，用 PSD 的圖層判斷哪裡是內容。沒有 PSD 的（吊飾、飯友套組那兩頁），用去背的商品和比舊背景暗的地方（文字、陰影）判斷
  - 品書頁從 git 裡第一次上線的版本讀（`ORIGINAL`），所以可以重跑，不會疊兩次。
    不要再用 `work_images.py` 重做品書頁，那樣會變回舊背景
- 套組內容的 1、2、3 是金色細圈的數字（像 ➀➁➂），用的是跟右下角按鈕同一種線
- 去背的商品從那件周邊的廣告 PSD 做（FF47 的在 `202608/CMYK/ADs/`，1、2、2.5、3、5、5.5、6.psd；
  壓克力吊飾和飯友套組用 Melonbooks 的廣告 `ADs/melon/g.psd`、`e.psd`）：
  `python tools/goods_pieces.py <slug> <廣告.psd> --save`
  每一件都放在品書那一頁上它所在的位置（`parts`，單位是品書頁的像素，頁寬 1200），所以品書淡出時商品不會動。
  FF47 的廣告就是品書的那一頁（畫布 6000 → 頁面 1200）；Melonbooks 的廣告排法不一樣，要加
  `--page img/148499079_p4.webp`（吊飾）或 `--page img/148499079_p6.webp`（飯友套組），
  工具會在品書頁上找到每一件的大小、角度和位置（比對圖像，要跑幾分鐘）。
  只取商品的圖層（不要背景、文字、標頭）；商品下面另外一層的羽化黑影會跟那件商品合在一起，
  廣告畫布邊緣切掉的黑影會照原本的模糊程度補齊；吊飾圓環照片上的白色灰塵點（廣告淺色底上看不到，網站深色底上很明顯）
  會自動清掉
- 頁面最下面是三個賣場（買動漫「Mania Art」、買動漫「宅即門」馬尼 MANIA 專區、Melonbooks），各有標誌和按鈕

改完跑 `python tools/build.py`。

## 首頁輪播

首頁（`/`）輪播的作品寫在 `js/data.js` 的 `HOME_SLIDES`，一張一行。
每次打開、重新整理或按 Home（包括左上角的名字），都會從裡面重新隨機挑 5 張、隨機排順序
（張數是 `js/home.js` 的 `HERO_N`）；新的第一張不會跟剛才畫面上那張一樣：
- `id`：作品編號，要是 `WORKS` 裡有的作品
- `pos`：裁切時保留在畫面裡的位置，電腦和手機共用。例如 `"50% 22%"` 是左右置中、上下在 22% 的地方
- `turn`（選填）：把圖轉 90 度再放，`90` 是順時針、`-90` 是逆時針。
  例如 Super Nova 是直的圖，順時針轉成橫的放；這時 `pos` 指的是轉過之後畫面上的位置

改完跑 `python tools/build.py`。
作品牆在 `/illustrations`（分類 `/illustrations/fanart`、`/originalart`、`/nsfw`）；舊的 `#work`、`#fanart`、`#original`、`#nsfw`、`#timeline` 網址也會到這裡。

## 音樂和音效

- `audio/bgm.mp3`：背景音樂（〈Gallery of Lost Memories〉）。頁首語言切換旁邊的按鈕可以開或關，預設是關的：
  瀏覽器不允許網頁自己開始出聲。分頁切到背景、或在作品頁播放過程影片時，音樂會暫停，回來或離開那一頁後再繼續。
- `audio/click.mp3`：點按鈕和連結時的音效，不受音樂開關影響。檔案開頭和結尾的空白，播放時會自動跳過。
- 換檔案：用同樣的檔名覆蓋就好。音量在 `js/sound.js`：`BGM_VOL` 音樂、`CLICK_VOL` 點擊（0～1）。

## 展場（Event）

展場寫在 `js/data.js` 的 `EVENTS`，一場一行：`name` 名稱、`from` / `to` 第一天和最後一天（`"2027-02-19"`）、
`venue` 會場和 `city` 城市（三種語言各一）。最後一天還沒過的列在「即將參加」，最近的一場也會顯示在首頁名字下面；
過了就自動移到「已結束」，不用改資料。改完跑 `python tools/build.py`。
- 倒數：最近一場在首頁名字下面和展場頁寫「還有 75 天」，數字像車站的翻牌，每次打開首頁或展場頁都從 0 翻上來；
  前一天是「明天開始」，活動那幾天是「進行中」（`js/event.js`、`css/event.css` 的 `.fl`）。天數照看的人電腦或手機上的日期
- 「即將參加」的每一場右邊有「加入行事曆」：Google 日曆（開新分頁，名稱、日期、地點都填好），
  或 Apple 行事曆・Outlook（下載一個 `.ics` 檔）。整天的活動，從第一天到最後一天，說明欄是展場頁的網址

## 首頁右下角的按鈕

首頁右下角由上到下是 X、YouTube 兩顆圓形按鈕（`index.html` 的 `#sns-dock`，程式在 `js/home.js`）。
Instagram 的按鈕 2026-11-17 先藏起來了（清單照樣每小時更新）；要再放回來，把 `features/off/instagram/` 移到 `features/instagram/`，再執行 `python tools/build.py`。
按下去，按鈕的金色圓框會往左上拉開成視窗，顯示最新的貼文或影片；LOGO 留在右下角。
關掉：再按一次同一顆按鈕、在視窗外面任何地方按右鍵、手機上點視窗外面，或按 Esc（左鍵點外面不會關）。
哪一份清單還沒有（例如還沒設定金鑰），那顆按鈕就不會出現。視窗打開前不會載入裡面的圖。
按鈕左上方有一個金底黑字的漫畫對話框「最新／動態」（英文 What’s new，日文 最新／情報），小小的正三角形尾巴斜指向兩顆按鈕中間；
只是提示，點了沒有作用。重新整理首頁時它在按鈕之後彈出來，打開視窗時淡出，視窗收回後再出現（`css/home.css` 的 `.sns-tip`）。
按鈕和輪播上的活動欄位是同一套樣子（`css/base.css` 的 `--ring-*`）：一樣半透明的底、暗金色細框、陰影，滑鼠移上去框變亮、外圍多一圈淡金色光暈；重新整理首頁時，活動欄位和按鈕會跟名字一起做進場動畫（`css/motion.css` 的 `.intro`）。
視窗的金框平常是暗的，滑鼠在視窗或它的按鈕上時才變亮；收回時一路照當下的亮暗縮回圓框，不會閃一下。
滑鼠在按鈕上時，圓框外圍多一圈跟活動欄位懸停時一樣的淡金色光暈；視窗變亮時也有，開關時跟著圓框一起變形。
螢幕太矮放不下時，視窗裡可以用滑鼠滾輪或手指上下捲動，但不會出現捲軸；關掉再打開會回到最上面。

## 首頁的最新影片

首頁右下角的 YouTube 按鈕，打開是 YouTube 頻道（@mania852）最新的 3 部繪圖影片（含直播），不含 Shorts。
標題裡有 PROCESS、TIMELAPSE、插圖、插畫、畫圖、繪圖、イラスト 這類字的才算繪圖影片（清單是 `tools/yt_latest.py` 的 `DRAWING`），
所以鸚鵡、遊戲開發、旅行的影片不會出現；繪圖影片用了別的標題的話，把那個字加進 `DRAWING`。
清單在網站根目錄的 `yt-latest.json`，由 `tools/yt_latest.py` 讀頻道的公開 RSS 產生。
GitHub 上的 `.github/workflows/yt-latest.yml` 每小時跑一次，有新影片就自動提交，所以上傳後大約一個半小時內首頁會換上新的（GitHub 的排程有時會晚半小時左右才開始）。
- 想馬上更新：GitHub 的 Actions 分頁 → Latest YouTube videos → Run workflow；或在本機跑 `python tools/yt_latest.py` 再提交
- 改了 `tools/yt_latest.py`（例如 `DRAWING`）或這個工作流程並推上去時，也會馬上跑一次，不用等下一次排程
- 網站超過 60 天沒有任何提交的話，GitHub 會暫停排程並寄信通知，到 Actions 分頁按一下就能恢復
- 點影片會在新分頁開 YouTube（作品頁的縮時影片才是在網站上直接播放）
- 每部影片的日期旁邊有觀看次數和讚數，也是從同一個公開 RSS 讀來的（不用錢）。
  觀看次數一直在變，所以只有數字變的話，最多每 6 小時才寫一次檔（`yt-latest.json` 的 `at`），不會每小時都提交

## 首頁的 Instagram

首頁右下角的 Instagram 按鈕（目前藏起來，見上面），打開是 Instagram（@mania8522191）最新的 6 則貼文，點了會開 IG 上的那則貼文。
影片和 Reels 放封面，多張的放第一張，角落有跟 IG 一樣的小標記。
清單在網站根目錄的 `ig-latest.json`，圖存在 `img/ig/`（IG 給的圖片連結過一陣子會失效，所以要存下來），
由 `tools/ig_latest.py` 透過 Meta 的 Instagram API 讀取。
GitHub 上的 `.github/workflows/ig-latest.yml` 每小時跑一次，有新貼文就自動提交，不再列出的圖也會一起刪掉。

2026-11-15 設定好了：Meta 的應用程式「mania8522191 site」（屬於商家資產管理組合「Mania8522191」），
登入設定「Site latest posts」只要 `instagram_basic`（只能讀貼文），權杖永不過期，存在 GitHub 的 `IG_TOKEN`。

- 權杖只放在 GitHub 的 Secrets，不要貼進任何檔案或提交
- 沒有 `IG_TOKEN` 時，排程什麼都不做，首頁也不會出現 Instagram 按鈕
- IG 那邊忙或網路出錯時，清單維持原樣，下個小時再試
- 權杖失效時（例如在後台移除了測試人員），清單也維持原樣，排程每天早上 9 點左右會失敗一次，GitHub 會寄信通知。
  照下面第 6、7 步產生新的權杖，換掉 `IG_TOKEN` 就好
- 想馬上更新：Actions 分頁 → Latest Instagram posts → Run workflow

從頭設定的步驟（只有帳號本人能做，IG 要是專業帳號）。按鈕名稱照中文版的 Meta 後台：
1. 用 Facebook 帳號（IG 帳號不行）登入 https://developers.facebook.com ，第一次會要你註冊成開發者。
   「建立應用程式」：用途選「管理 Instagram 的訊息和內容」，商家可以先選「我還不想連結商家資產管理組合」
2. 應用程式裡「使用案例 → 自訂 → API setup with Unified login」一定要有商家資產管理組合：
   沒有的話照畫面「建立新帳號」建一個（免費，跟個人檔案分開；名稱被拒就照它建議的寫法），驗證可以按「稍後驗證」
3. 同一頁的「權限和功能」：只把 `instagram_basic` 按「新增」
4. 左邊選單「商家專用 Facebook 登入 → 設定 → 建立設定」：登入資料版本「一般」、存取權杖「系統用戶存取權杖」、
   到期「永不」、資產只勾「Instagram 帳號」（再勾「必要的資產」）、權限選 `instagram_basic`，按「建立」。
   不要用 Unified login 頁上的「建立新設定」：那是範本，一次要 6 種權限，包括發文、私訊和廣告
5. 回到「API setup with Unified login」：剛建的設定會顯示「與 Instagram 登入相容」並自動選上。
   重新導向網址填 `https://mania8522191.github.io/`，按「儲存」。
   再到「應用程式角色 → 角色 → 新增用戶」，選「Instagram 測試人員」，填 IG 帳號名稱，按「新增」；
   然後用 IG 帳號登入電腦版 instagram.com，到「設定 → 應用程式和網站 → 測試員邀請」按「接受」
6. 「API setup with Unified login → 2. 產生存取權杖」：IG 帳號那一列按「產生權杖」，用 IG 登入。
   跳出「已產生權杖」後勾「我瞭解」，按「複製」。權杖只顯示這一次，存好之前先別按「完成」
7. 用 mania8522191 登入 GitHub（沒登入時設定頁會顯示 404），到這個 repo 的
   Settings → Secrets and variables → Actions → New repository secret：名稱填 `IG_TOKEN`，貼上權杖。
   再到 Actions 分頁 → Latest Instagram posts → Run workflow，跑完首頁就會出現

## 首頁的 X

首頁右下角的 X 按鈕，打開是 X（@mania8522191）最新的 5 則自己發的貼文，點了會開 X 上的那則貼文。
不抓轉發、回覆和引用（引用要連原文一起顯示會多收費），只有字、沒配圖的貼文也不放。
每則的圖都存下來（最多 4 張，影片放封面），顯示整張不裁切；多張的像塗鴉合集的封面那樣發成一手牌（每次重新整理隨機挑最多 3 張），
每張牌跟同一列的其他圖一樣高，所以整手牌比旁邊的圖高一些；滑鼠移上去牌會再散開一點，視窗兩側有留空間，不會被切到。
圖下面固定是內文前兩行、日期、轉推和愛心（字疊在每張圖和它的陰影上面，不會被陰影壓暗）。排法（`js/home.js` 的 `xLayout`）是一列一列排滿視窗寬度，
每次重新整理都隨機挑一種各列高度最平均的排法，再讓每張稍微縮小、錯開、有的微微傾斜：亂中有序，時間順序其次。
有圖的不到 5 則時，每天最多往前多讀一頁（20 則，約 0.02 美元），補滿 5 則或讀到帳號最早的貼文就停。
清單在網站根目錄的 `x-latest.json`，圖存在 `img/x/`（原尺寸），由 `tools/x_latest.py` 透過 X API 讀取，
GitHub 上的 `.github/workflows/x-latest.yml` 每小時跑一次，有新貼文就自動提交。

X API 用多少付多少（要先在 X 那邊儲值），所以每次只問「上次之後的新貼文」：沒有新貼文的那一小時不扣錢。
用自己帳號的金鑰讀自己的貼文，一則 0.001 美元，貼文裡的圖另外算（X 公告 2026-11-22 起）。用量和餘額在 https://console.x.com 看。
每則貼文的日期旁邊有轉推數和愛心數：新貼文抓到時一起拿到，列出的 6 則每天重讀一次（只讀這幾則，`x-latest.json` 的 `counted`），
一個月大約 0.2 美元；要更常更新，改 `tools/x_latest.py` 的 `COUNTS_EVERY`（例如每小時一次大約一個月 4 美元）。

- 4 個金鑰只放在 GitHub 的 Secrets，不要貼進任何檔案或提交
- 沒有金鑰時，排程什麼都不做，首頁也不會出現 X 按鈕
- X 那邊忙或網路出錯時，清單維持原樣，下個小時再試
- 金鑰失效或額度用完時，清單也維持原樣，排程每天早上 9 點左右會失敗一次，GitHub 會寄信通知：到 console.x.com 儲值，或重新產生金鑰換掉
- 在 X 刪掉的貼文，要等新貼文把它擠出 6 則才會從網站消失
- 想馬上更新：Actions 分頁 → Latest X posts → Run workflow

從頭設定的步驟（只有帳號本人能做）：
1. 用 X 帳號（@mania8522191）登入 https://console.x.com ，建立 App（用途照實寫，例如「在個人網站顯示自己最新的貼文」）
2. 在 console 的帳單頁加信用卡、買額度（第一次綁卡送 20 美元額度，3 個月內有效）
3. App 的「Keys and tokens」：產生 API Key and Secret，和自己帳號的 Access Token and Secret（權限 Read 就好）。
   金鑰只顯示一次，存好之前先別關
4. 用 mania8522191 登入 GitHub，到這個 repo 的 Settings → Secrets and variables → Actions → New repository secret，
   建 4 個：`X_API_KEY`、`X_API_SECRET`、`X_ACCESS_TOKEN`、`X_ACCESS_SECRET`
5. Actions 分頁 → Latest X posts → Run workflow，跑完首頁就會出現 X 按鈕

## 外部連結的標誌

About 頁聯絡方式（CONTACT）每個平台前面的金色圓圈，和頁尾每個連結前面的小圖示，都用 `index.html` 頁尾前面那組 `sns-*` 圖形
（`<symbol id="sns-x">` 等）；顏色和大小在 `css/about.css` 的 `.sns`、`.sns-badge`、`.foot-links`。
- 大部分圖形來自 Simple Icons（CC0），只把顏色改成網站的金色。巴哈姆特用它網址圖示裡的龍和彎月，
  買動漫是照它 16px 的網址圖示（購物袋加 M）重畫的，Melonbooks 是照它的 App 圖示（小寫 m、上方一道弧線、帶三道光芒的點）重畫的
- 每個圖形的 viewBox 大小不一樣，是為了讓它們在同一個框裡看起來一樣大；新增時也照這個比例調
- 加一個平台：在那組圖形裡加一個 `<symbol>`，再在連結前面放 `<svg class="sns" aria-hidden="true"><use href="#sns-名稱"/></svg>`；
  聯絡方式的圓圈和標誌要畫在同一個 svg 裡（照其他列複製 `<svg class="sns-badge" …>` 那段，改 `href`），
  不要用外框包住圖示：兩個分開的框在滑鼠移上去、整列往右滑的時候會各自對齊像素，標誌會在圈裡晃一下
- 連結文字要翻譯時，`data-i18n` 照樣放在 `<a>` 上，標誌放在文字前面：換語言時只換標誌後面的文字
  （`js/lang-switch.js` 的 `setText`），切換語言的淡出淡入也會連標誌一起動。
  不要把文字另外包一層 `<span data-i18n>`，那樣淡入淡出只有字在動，標誌不動
- 聯絡方式的圓圈沒有文字，靠 `js/lang-switch.js` 的 `TX_ALSO` 才會跟名稱一起淡出淡入（網站上的圖片則不動）

## 粉絲照片（Fan Photos）

買了周邊的人拍的照片，放在 Fans 頁的上半（`/fans`，下半是留言板），排法跟作品牆一樣：封面散在牆上，新的在最前面（電腦上是每次重新整理隨機排、往中間收攏的一堆，見下面）；
同一台車、同一次分享的好幾張是一組，封面像作品合集那樣疊成一手牌。標題是拍照的人的帳號（@icchy_hsym），
下面的副標題是類型（例如痛車），再下面是日期和幾張（「2023.03 · 7 張」），有填的才寫。沒有帳號的，標題就是類型，
沒有類型就寫編號（No.04），沒有副標題。
點封面進它的頁 `/fans/<編號>`（編號就是 id 的數字，fp-004 是 `/fans/04`）：一張的就是那張照片；一組的像合集頁，
照片散在拼貼上，上面不寫字（不編號）。點照片直接用看圖視窗打開，在視窗裡可以翻這一組的其他張；一張照片沒有自己的頁
（以前的 `/fans/<編號>/<第幾張>` 會打開它那一組）。頁面上也是標題（帳號，有原文就連過去）、副標題（類型），
再下面是分享的月份、幾張、照片裡的周邊（連到它的頁面）。只有我自己加，訪客不能上傳。
粉絲照片的日期在封面和頁面上只顯示到月份（「2023.03」；2026-12-09 使用者：「日期顯示到月份就好」），
原貼文的開頭顯示到日（「2023.03.19」；同一天後來：「貼文這邊的日期 可以顯示日」）。`js/data.js` 裡都寫到日（`"d":"2023-03-19"`）。

副標題的字比標題小、比下面的日期、張數大，都用現有的字級：頁面上跟作品頁標題下的年月一樣（`--fs-lead`，class `proj-sub`），
日期、張數是 `--fs-small`；封面上滑鼠移上去時是 `--fs-body`（標題 `--fs-name`、日期、張數 `--fs-label`），手機上是
`--fs-small`（標題 `--fs-lead`）。副標題用內文字型（Figtree，中日文是 Noto Sans）、字距 .03em，跟首頁的「Illustrations by」一樣。
2026-12-09 標題和副標題互換（使用者：「標題跟副標互換」「字體也要交換」）：字型跟著位置，所以帳號現在用標題字型 Cinzel。
Cinzel 的小寫是小號大寫，數字 1 長得跟 I 一樣，@benzbird1 會顯示成 @BENZBIRDI。

**照片牆固定在一個範圍裡**（2026-12-11，使用者：「fanphotos封面圖縮小 所有照片 固定放在一個範圍裡
以後再新增照片的話就逐漸把所有封面縮小」）：電腦上（滑鼠能移上去的螢幕），Fans 的照片牆最高就是一個螢幕高
（扣掉上面的選單列，再留一點邊；手機的網址列出現或收起都不變，用 `100svh`），用能全部放進去的最大封面大小：
照片越多，所有封面一起越小；最大不會比作品牆的封面大。
**每次重新整理隨機排、往中間收攏**（同一天，使用者：「每次重整都隨機變換照片位置 然後全照片往正中央收緊一點
不要有太多空隙」）：電腦上的照片牆不再照作品牆的欄排，而是一張一張隨機的順序放下去，每張放在離中間最近、
又跟已經放好的隔一小段距離（比作品牆的間隔小）的地方，所以會聚成一堆，寬高比跟那個範圍一樣
（`js/fanphotos.js` 的 `fanHeap`、`heapFans`）。每張照片（一手牌的每張牌）面積差不多，跟作品牆一樣。
同一次打開試幾種順序，用排得最緊（封面能最大）的那個；順序每次重新整理都不同，在網站裡換頁回來還是同一個排法，
拉視窗大小也不會亂跳。照片大約佔那一堆範圍的七成（原本四到五成多），相鄰照片之間大約 14 px（原本 15 到 36 px，
還有疊在一起的）。作品牆的 `js/wall.js` 已改回原本的樣子，其他頁的拼貼完全不變
（作品牆、標籤頁、合集頁、一組照片的頁都逐張比過）。
封面小了，滑鼠移上去的字也跟著調：帳號只排一行，太長就縮小到放得下（`js/fanphotos.js` 的 `fanFit`），
類型的字不會比帳號大，字離封面邊緣近一點。
手機和平板（觸控螢幕）的字在封面底下，封面縮到一個螢幕高時字會擠成好幾行，所以維持原本的長牆
（2026-12-11 使用者看過「一樣一個螢幕高、但封面底下不放字」的樣子後說：「手機維持現在」）。

- 加一個新的：`python tools/fan_photos.py <照片> --type itasha --by @帳號 --url 原文網址 --goods 周邊的slug --date 2026-12-03 --save`
  （都可以不寫；`--goods` 有好幾個時用逗號隔開）。`--type` 是類型，當標題：`itasha` 是痛車（英文 Itasha，日文 痛車），`artbook` 是畫冊（英文 Art book，日文 画集），`goods` 是周邊（英文 Goods，日文 グッズ；使用者說畫冊以外都用周邊，痛車照舊）；
  要新的類型，先在 `js/i18n.js` 三種語言都加一行 `"fans.type.<類型>"`。`--by` 是拍照的人的帳號，當副標題
- 加進已有的一組，當它的下一張：`python tools/fan_photos.py <照片> --to fp-004 --save`
- 重做其中一張（例如補模糊）：`python tools/fan_photos.py <照片> --replace fp-004/3 --blur ... --save`，位置和文字都不變
- 只改文字（類型、帳號、日期）：直接改 `js/data.js` 那一行（類型是 `"type":"itasha"`，帳號是 `"by":"@icchy_hsym"`）。不要用 `--replace`，沒有再給一樣的 `--blur`，車牌會露出來
- 拿掉一個（連它所有照片）：`python tools/fan_photos.py --remove fp-003 --save`

照片是 X 上某一則貼文的圖時，加 `--post 貼文網址`：照片下面多一塊那則貼文（金色的 X 下面），排得像一篇貼文：
- 開頭是發文的人，像 X 上那樣：頭貼、暱稱，下面是帳號和發文日期（暱稱、帳號點了開他的 X，日期點了開那則貼文，
  都在新分頁）。頭貼只是一張圖：沒有外框、滑鼠移上去不會變、不是連結（2026-12-09 使用者）。不顯示轉推數和喜歡數
- 貼文的文字（有填才有），照原文分行，全部是一般文字：@帳號 和 #標籤 也不加連結
- 貼文裡的照片排得跟品書頁一樣：一張在中間，左右淡出，拖曳或按箭頭翻頁，點一張開看圖的視窗；
  每張高度一樣（直的比較窄），箭頭緊接在照片下面
- 開頭、文字和中間那張照片對齊成一欄，寬度是最寬那張照片的寬
- 照片照 X 上的順序排：網址後面加 X 自己的寫法 `/photo/第幾張`，就放在那個位置（不加就排在最後）；
  沒放的那幾張，資料裡是 `null`（`"pics":[3,null,4]` 是貼文的第 1、3 張）
- 只放在貼文底下、不放在上面照片組的照片（使用者：「底下補上那3張 不用放到上面」）：加 `--own`，
  一起給 `--to <id>` 和 `--post 網址/photo/第幾張`。不算進照片組的張數；存在 `img/fans/post/<貼文編號>_<第幾張>.webp`，
  原尺寸在 `img/fans/z/post/`，資料裡那個位置記的是它的大小。同一個位置再給一次 `--own`，就是重做那張（例如重新模糊）
- X 上的照片要用原圖：在 X 點開照片，按右鍵「在新分頁中開啟圖片」，把網址最後的 `name=large`（也可能是 `medium`、`small`、`900x900`）改成 `name=orig` 再存，就是 X 上最大的那張
  （`https://pbs.twimg.com/media/<代號>?format=jpg&name=orig`，分頁標題會寫大小）。直接存的常常只有 1200 px，看圖視窗就沒有原尺寸可以放大

日期、暱稱是加的時候抄下來的，不會自己更新：貼文的第一張照片加
`--posted 2023-03-19 --name 暱稱 --avatar 頭貼.jpg`，其他張只要 `--post`。
之後再補也可以，不用照片：`python tools/fan_photos.py --post 貼文網址 --name 暱稱 --avatar 頭貼.jpg --save`
（頭貼裁成正方形 168px，存在 `img/fans/av/<帳號>.webp`；頭貼裡有車牌時一起加 `--blur`，用頭貼的像素）。
貼文的文字直接寫進 `js/data.js` 那則貼文的 `"text"`（換行寫 `\n`）。
一組的頁顯示它全部的原貼文（照片沒有自己的頁）。例如 fp-004 的第 4～7 張：
`python tools/fan_photos.py FriiqgEakAAWpHt.jpg --to fp-004 --post https://x.com/icchy_hsym/status/1637237428602945536 --posted 2023-03-19 --blur ... --save`，
いっちー 的頭貼（車牌模糊 `278,260,342,302`）：
`python tools/fan_photos.py --post https://x.com/icchy_hsym/status/1637237428602945536 --name いっちー --avatar 頭貼.jpg --blur 278,260,342,302 --save`
這 4 張後來換成 X 上的原圖（3648 px，2026-12-09）：`python tools/fan_photos.py FriiqgEakAAWpHt.jpg --replace fp-004/4 --blur 638,1745,979,1982/3055,997,3283,1125 --save`，
第 5～7 張一樣用 `--replace fp-004/5`～`/7`（第 5 張加 `--blur 2943,0,3162,255`）。
fp-005 的第 3、4 張是 RiN（@benzbird1）貼文的第 1、3 張（使用者挑的兩張，不用模糊）：
`python tools/fan_photos.py HY17YvaaMAALWed.jpg --to fp-005 --date 2026-12-06 --post https://x.com/benzbird1/status/2129493932535120114 --posted 2026-12-06 --name RiN --avatar 頭貼.jpg --save`，
`python tools/fan_photos.py HY17a4taYAAGiwf.jpg --to fp-005 --post https://x.com/benzbird1/status/2129493932535120114 --save`
（當時兩張排成 `[3,4]`，後來照 X 的順序改成 `[3,null,4]`；使用者給的是 X 縮過的 1200 px，
後來用 `--replace fp-005/3`、`fp-005/4` 換成 X 上的原圖，4096 px）。貼文的第 2、4、5 張只放在貼文底下（也是原圖）：
`python tools/fan_photos.py HY17aKfbIAEbgIc.jpg --to fp-005 --own --post https://x.com/benzbird1/status/2129493932535120114/photo/2 --save`，
第 4 張 `HY17bvXasAATZlC.jpg` 一樣用 `/photo/4`，第 5 張 `HY17cWHaoAAN4Lz.jpg` 用 `/photo/5` 加模糊（見下面）。
fp-006 是 @AO_stamin 的藍色星街すいせい痛車，7 張都是 X 上的原圖（2048 px，使用者資料夾裡的也換成了原圖）：
第 1～3 張是 AO_garage名北 2022-05-20 那則貼文的（照 X 的順序），第 4～7 張是同一台車 2022-10-07 兩則回覆裡的
（都掛在他的置頂貼文 https://x.com/AO_stamin/status/1477228027860103169 底下：第 4、5 張是 https://x.com/AO_stamin/status/1578339582978199552 的第 2、4 張，第 6、7 張是接著那則 https://x.com/AO_stamin/status/1578339602053869569 的第 1、3 張；使用者：一起放進這組，只放照片、不掛貼文。這兩則另外 3 張拍的是左側和方向盤，是別的繪師畫的，不在這組）：
`python tools/fan_photos.py FTNMZIvUEAAqA3X.jpg --type itasha --by @AO_stamin --date 2022-05-20 --post https://x.com/AO_stamin/status/1527648722397450242/photo/1 --posted 2022-05-20 --name AO_garage名北 --avatar 頭貼.jpg --blur 1615,900,1695,1035 --save`，
第 2、3 張 `--to fp-006 --post 同一則/photo/2`、`/photo/3`（第 3 張加 `--blur 1685,935,1860,1125`），
第 4～7 張 `--to fp-006`，依序加 `--blur 1350,1045,1495,1165`、`235,845,318,940`、`360,305,445,445`（開車的人的臉）、`0,975,95,1135`。
這則貼文文字的第一行是歌詞，我不寫，使用者自己加在 `"text"` 的開頭（已補上，跟 RiN、いっちー 那兩則一樣）。
fp-007 是 @Schneerest_MPM（八郎）拍的 MIRA93 vol.1（FF40 那本）封面，1 張，類型是使用者選的畫冊，用 X 上的原圖（2048 px，使用者資料夾裡的 `@Schneerest_MPM.jpg` 本來是 X 縮過的 1200 px，也換成了原圖）：
`python tools/fan_photos.py Fu8y3NnaUAAgJmR.jpg --type artbook --by @Schneerest_MPM --date 2023-04-30 --post https://x.com/Schneerest_MPM/status/1652595515039813632/photo/1 --posted 2023-04-30 --avatar 頭貼.jpg --save`。
沒有車牌和人臉，不用模糊。作者的名字裡有表情符號（還有看不見的連接字元），所以名字和貼文文字是在瀏覽器裡照 X 上的字元一個個取出來，寫進 `js/data.js` 的 `"name"`、`"text"`，再用雜湊值確認跟 X 上一字不差。只有一張的照片，封面和頁面不寫「1 張」，跟其他單張一樣。
fp-008 是 @ns_zkh（櫻井🌸侑）2020-08-24 那則 FF36 戰利品貼文的 3 張，拍的是 Hololive Gamers 掛軸，類型是周邊（使用者：畫冊以外都用周邊），照 X 的順序，都是 X 上的原圖（1528 px 和 1665、1661 px 高；使用者資料夾裡的 3 張本來是縮過的 1200 px 和 680 px 高，照使用者說的直接換成了原圖）：
`python tools/fan_photos.py EgJ0-xQUcAAJcN7.jpg --type goods --by @ns_zkh --date 2020-08-24 --post https://x.com/ns_zkh/status/1297729569164673024/photo/1 --posted 2020-08-24 --avatar 頭貼.jpg --save`，
第 2、3 張 `EgJ1BOwVoAEp1DK.jpg`、`EgJ1B6bVAAUo28u.jpg` 用 `--to fp-008 --post 同一則/photo/2`、`/photo/3`。沒有車牌和人臉，不用模糊。名字和貼文文字一樣是在瀏覽器裡照 X 上的字元取出來的（貼文裡連著的空格，網站上會併成一個）。
fp-009 是 @mlo_8828（B帽子楓茉｜もみじも）2023-09-04 那則貼文的 1 張，拍的是滑鼠墊和 MIRA93 vol.2（SPECTER），類型是周邊。使用者存的就是 X 上的原圖（1024 px；X 上沒有更大的，比頁面用的 1200 px 還小，所以沒有另存大圖）：
`python tools/fan_photos.py F5LBDeJaUAAy81X.jpg --type goods --by @mlo_8828 --date 2023-09-04 --post https://x.com/mlo_8828/status/1698632287041229144/photo/1 --posted 2023-09-04 --avatar 頭貼.jpg --save`。
fp-010 是 @aurwoora（Auraaa）2023-12-24 那則 Comic Fiesta 2023 戰利品合照，1 張，類型是周邊，用 X 上的原圖（2048 px，使用者資料夾裡的 `@aurwoora.jpg` 本來是 X 縮過的 1200 px，也換成了原圖）：
`python tools/fan_photos.py GCC4y0gaMAAWu7W.jpg --type goods --by @aurwoora --date 2023-12-24 --post https://x.com/aurwoora/status/1738592658778648689/photo/1 --posted 2023-12-24 --avatar 頭貼.jpg --save`。
兩張都沒有車牌和人臉，不用模糊；名字和貼文文字一樣是在瀏覽器裡照 X 上的字元取出來的，行尾的空格去掉。

照片會先照相機的紀錄轉正、顏色轉成網頁用的 sRGB（iPhone 常拍成 Display P3，不轉會顯得灰），再存成一張新的圖，
拍攝地點、時間這些相機資料都不會留著；頁面上的圖長邊 1200，比較大的原尺寸放在 `img/fans/z/`，檔名 `<id>_<第幾張>.webp`。
車牌、地址、臉這些要模糊的地方：加 `--blur 左,上,右,下`（照片轉正後原尺寸的像素，好幾塊用 `/` 隔開），
模糊到看不出字。模糊是圓的：框中間一個橢圓全糊，往外慢慢淡掉，一直淡到框外一段距離，邊緣羽化到看不出分界線
（`fan_photos.py` 的 `CORE`、`FADE`）。目前紅色 AE86 那組（fp-004）的第 1～4 張和藍色那組（fp-005）的第 2 張有模糊車牌，例如
`python tools/fan_photos.py IMG_20230316_152929.jpg --replace fp-004/3 --blur 2905,1215,3100,1515/257,863,407,965 --save`
（第 1 張 `225,1690,540,2065`、第 2 張 `0,1185,155,1330`、第 4 張 `638,1745,979,1982/3055,997,3283,1125`；
藍色第 2 張 `1320,2135,1460,2320`）。fp-004 的第 5 張模糊的是背景路人的臉：`2943,0,3162,255`。fp-006（@AO_stamin）的 7 張裡，第 1、3、4、5、7 張模糊車牌，第 6 張模糊開車的人的臉（位置寫在上面加照片的地方）。
RiN 貼文的第 5 張（車尾，直的）：車牌（亞利桑那州的個人化車牌，還是照樣模糊）`1185,2815,1645,3050`、
左邊白車的車牌 `215,1545,285,1590`、背景六個人的頭 `580,1485,660,1570/840,1480,920,1560/895,1460,980,1550/`
`1690,1405,1760,1495/1730,1420,1810,1510/1865,1460,1945,1545`（本來就失焦看不清楚，照規則還是糊掉）。
資料在 `js/data.js` 的 `FAN_PHOTOS`，程式是 `js/fanphotos.js`（封面和拼貼用 `js/wall.js` 的，原貼文的翻頁用 `js/core.js` 的
`strip`），樣式用 `css/works.css` 的，原貼文那塊在 `css/fanphotos.css`（翻頁的樣式在 `css/goods.css`）。

## 頁首選單

- 頁首：Home、Work、Event、Fans、About。Work 旁邊有小箭頭，打開是它管的頁：
  Illustrations（作品牆 `/illustrations`）、Art Books（畫冊 `/art-books`）、Goods（周邊 `/goods`）、Game（遊戲 `/game`）
- Fans 和 About 各是一頁（2026-12-08 起，原本下拉的兩頁合在一起，上下排）：
  Fans（`/fans`）上面是粉絲照片 FAN PHOTOS、下面是留言板 BOARD；About（`/about`）上面是個人簡介 ABOUT、下面是聯絡方式 CONTACT
- 電腦：滑鼠移到 Work 上，頁首往下延伸出一條（沒有框），四頁橫排在名字正下方；點一下、
  或用鍵盤（Enter 打開、Esc 關閉）也可以。正在看其中一頁時，底線停在 Work 下面，
  延伸出來的那一條裡，那一頁是灰色加底線
- 960px 以下（手機，直拿橫拿都是；直立的平板）是全螢幕的手機選單：Work 點一下，在名字下面展開；
  打開選單時，正在看的是 Work 的其中一頁，就會先展開
- 程式在 `index.html` 的 `.nav`（頁首）和 `.m-nav`（手機選單）、`css/base.css`（頁首往下延伸的那一條）、
  `css/responsive.css`（手機選單）、`js/menu.js`（打開、關閉）、`js/router.js`（哪個名字亮、底線）
- 頁面上的大標題沒有跟著改名：Art Books 的頁面標題還是 ART BOOK，Illustrations 是 WORKS

## 換頁：上一頁按鈕、回到初始狀態

- 大分類裡面的頁面（作品、tag 頁、畫冊、品書、商品）標題左上角有「上一頁」；頁首選單打開的大分類頁和首頁沒有。
  圓形按鈕（`css/base.css` 的 `.ring-btn`），跟連結按鈕一樣的 32px 圓框，滑鼠移上去填滿金色，
  裡面是尾巴往下折 90 度的箭頭（↰，`index.html` 的 `go-ret`）（`js/router.js`、`css/nav.css` 的 `.ttl`、`.back`）。
  不管標題多長，都放在標題第一個字的左上方、離字約 22px；標題換行時跟著第一行；手機上標題左邊放不下時，移到第一個字的上面：
  - 這次瀏覽中有上一頁時，跟瀏覽器的上一頁一樣
  - 從別人分享的連結直接打開某一頁時，回到它的上一層。作品回到它分類的作品牆，合集的單張回到合集，tag 頁回到作品牆，
    商品回到品書（沒有品書的回到周邊頁），品書回到周邊頁，畫冊回到畫冊列表。往上一層不會多一筆上一頁紀錄
- 大分類（選單裡的每一頁：Illustrations、Art Books、Goods……）：在同一個大分類裡換頁（作品牆 → 作品 → 上一頁）會保持原樣，
  圖片回到原本的位置；從別的大分類點回來，就回到初始狀態：Illustrations 是 Fan Art、由新到舊，Art Books 和 Goods 是由新到舊，
  Game 的截圖回到第 1 張，About 回到照片，都從頁面最上面開始。網址有寫分類的（例如 `/illustrations/originalart`）照網址
- 作品、畫冊、商品頁：電腦用左右鍵或頁尾的 Previous / Next 換到上一件、下一件；手機也可以用手指左右滑（`js/main.js`）：
  頁面跟著手指走，放開時超過螢幕寬約四分之一（或快速一甩）就滑出去，下一件從另一邊滑進來（往左是下一件，往右是上一件），
  不夠遠會彈回原位。從螢幕最邊緣開始滑不算（留給手機自己的返回手勢）；上下捲動、看圖的視窗、打開的品書上也不算。
  手機設了「減少動態效果」時直接換頁，不滑動
- 作品牆和 tag 頁的拼貼（`js/wall.js` 的 `collage`）：某一年只有一件作品時，只有在作品牆（有年份標題）才會置中；
  tag 頁沒有年份標題，置中會疊到另一欄的作品上

## 看圖的視窗

Illustrations 和 Art Books 裡點圖（作品、製作過程、畫冊跨頁）或畫冊的 3D 封面，會開在一個視窗裡
（`js/lightbox.js`、`js/book3d.js`、`css/lightbox.css`），網頁照樣可以捲、可以換頁：
- 拖標題列移動，拖邊緣或角落調整大小；雙擊標題列等於按最大化
- 圖片上滾輪放大縮小（以游標為中心，從符合視窗到實際尺寸的 3 倍，倍數是 `js/lightbox.js` 的 `ZV_TOP`），
  比視窗大的時候拖曳移動；點一下切換實際尺寸和符合視窗
- 右上角：顯示實際尺寸／符合視窗（3D 是還原角度，跟 SORT 同樣式），再來是縮到最小、最大化、關閉，
  這三個只有圖示，滑鼠停上去會出現名稱。視窗窄的時候前面那顆也只剩圖示
- 縮到最小會收進左下角，點一下回到原本的位置和大小；同一張圖再點一次，會叫回已經開著的那個視窗
- 只開著一個視窗（而且沒被拖過）時再開第二個，兩個會自動左右並排；之後的放在最不擋到其他視窗的地方
- 同一個大分類裡換頁、換語言都不會關；換到其他大分類（例如從 Illustrations 到 Art Books）就全部關閉
- Game 頁的角色、卡牌、截圖不用視窗：一次一張，蓋住頁首以下的畫面，點圖旁邊或 ✕ 關閉
- 樣子寫在 `index.html` 的 `<template>`：`zv-tpl` 外框、`zv-pic-tpl` 看圖、`b3v-tpl` 3D 書、`zv-chip-tpl` 左下角的小膠囊

## 留言板（Board）

訪客在 Fans 頁下半的留言板（BOARD）可以寫留言、附上最多 4 張圖（例如請你改圖）。留言先送到後台等你審核，你按「接受並公開」之後才會出現在網站上。
- 網站這邊：`js/board.js`、`css/board.css`，以及 `index.html` 的 `#board`（在 Fans 頁 `#v-fans` 裡）
- 後台：`worker/` 是放在 Cloudflare 上的小程式（Worker）。留言存在 Cloudflare 的 D1 資料庫，圖片存在 KV。
  它有哪些網址、各做什麼，寫在 `worker/src/index.js` 的開頭
- 網站連到後台的網址（`BD_API`）和驗證框的 Site Key（`BD_TS_KEY`，空的就是不驗證）寫在 `js/board.js` 開頭，兩個都可以公開

**審核**：打開 `https://mania8522191.com/board/admin`（網站上沒有連結過去；只有留言板，沒有上面的粉絲照片），輸入審核密碼。登入會記住 30 天；換了審核密碼，舊的登入就失效。
- 待審核：每則可以「接受並公開」或「刪除」。刪除會先問一次，刪了就救不回來，圖片也一起刪掉。
  圖片下面的「下載原檔」可以存下訪客傳的圖，拿去改
- 回覆／改圖：寫回覆、加圖，按「儲存回覆」。第一張改圖跟訪客第一張圖的長寬比例一樣時，網站上兩張會疊在一起，可以左右拖曳比對
- 已公開：公開了的留言，也可以再改回覆或刪除

**通知**：每則新留言都會寄信到你的信箱，附上圖片和審核頁的連結（用 Resend 寄）。

**擋垃圾留言**：
- Cloudflare 的 Turnstile 驗證框：**目前關閉**（2026-11-26 起，因為三星瀏覽器過不了）。要再打開，見下面「重開驗證」
- 同一個人 10 分鐘最多 3 則、一天最多 10 則
- 待審核的超過 200 則就先不收新的
- 審核密碼錯 5 次，要等 15 分鐘才能再試

**圖片**：
- 訪客的圖會在他的瀏覽器裡重畫一次再送出，最長邊最多 4096px。照片裡的拍攝地點、相機資訊不會送出
- 你的改圖照原檔上傳，不縮小，最大 24MB
- 兩種都會另外做一張 1200px 的小圖，網站列表用小圖，放大檢視才載入原圖

**密碼和金鑰**不寫在任何檔案裡。在 `worker` 資料夾執行 `npx wrangler secret put <名稱>`，照提示貼上或輸入：

| 名稱 | 是什麼 |
|---|---|
| `ADMIN_PASSWORD` | 審核密碼 |
| `TURNSTILE_SECRET` | Turnstile 驗證框的 Secret Key（Cloudflare 左邊選單 Application security → Turnstile → `board` 那列的 ⋯ → Edit Widget，最下面）。驗證關閉時不設 |
| `RESEND_API_KEY` | Resend 的 API key（resend.com → API Keys，權限選 Sending access） |
| `NOTIFY_EMAIL` | 收通知的信箱，要跟註冊 Resend 的信箱一樣 |

也可以不用終端機：Cloudflare 的 Workers & Pages → `board` → Settings → Variables and secrets → Add variable，填名稱和值、勾 Secret，再按部署。

**重開驗證**：Cloudflare 上的驗證框 `board` 一直留著，兩步就能打開，順序不要反過來（先設後台的話，網站還沒送驗證，大家都會送不出去）：
1. `js/board.js` 的 `BD_TS_KEY` 改成 `BD_LOCAL ? '1x00000000000000000000AA' : '0x4AAAAAAGT-3-bQwD_zvJc5'`，建置後上線
2. 後台設回 `TURNSTILE_SECRET`（上面的表）

要再關掉就反過來：先刪後台的 `TURNSTILE_SECRET`（`npx wrangler secret delete TURNSTILE_SECRET`），再把 `BD_TS_KEY` 改回空的上線。

**改後台程式**：需要 Node.js。在 `worker` 資料夾執行 `npm install`，會裝回 `wrangler`（`node_modules` 不上傳）。
- 本機測試：在 `worker` 資料夾放一個 `.dev.vars`（不上傳），寫上 `ADMIN_PASSWORD=`（自己定一個測試用的）。
  驗證打開時，再加上 `TURNSTILE_SECRET=1x0000000000000000000000000000000AA`（Cloudflare 的測試金鑰，一定通過）。
  第一次先跑 `npx wrangler d1 execute board --local --file schema.sql` 建資料表，再跑 `npm run dev`。
  本機的網站（`localhost:8765`）會自動連到這個本機後台
- 登入 Cloudflare（一台電腦一次）：`npx wrangler login --scopes account:read user:read workers:write workers_kv:write workers_routes:write workers_scripts:write workers_tail:read d1:write`。
  只給 Workers、KV、D1 的權限；不加 `--scopes` 的話，連帳單之類用不到的權限都會一起給
- 上線：`npx wrangler deploy`。改了 `schema.sql` 的話，再跑 `npx wrangler d1 execute board --remote --file schema.sql`
- 都在 Cloudflare 和 Resend 的免費額度內：Workers 每天 10 萬次、D1 5GB、KV 1GB，Resend 每天 100 封

## 改文字

網站上的文字在 `js/i18n.js`，`zh`、`en`、`ja` 三種語言用同一個 key，三個都要改。
`index.html` 裡寫死的文字用 `data-i18n="key"` 指向這裡。

## 文字大小

全站的字只用 9 種大小，寫在 `css/base.css` 最上面 `:root` 的 `--fs-*`；樣式裡的 `font-size` 一律寫 `var(--fs-…)`。
加新的文字時，從這 9 級挑用途最接近的一級，不要另外寫 px：

| 級 | 變數 | 電腦 | 手機 | 用在 |
|---|---|---|---|---|
| 特大字 | `--fs-hero` | 104 | 32 | 首頁大名、換分類時的大字、年份大字、遊戲名 |
| 頁面標題 | `--fs-title` | 56 | 32 | 分類頁標題（WORKS 等）、作品／畫冊／商品頁標題、手機選單 |
| 段落標題 | `--fs-head` | 32 | 22 | 製作過程、遊戲頁段落標題、品書名、場次名、聯絡頁頻道名、關於頁數字 |
| 名稱 | `--fs-name` | 24 | 18 | 作品名、畫冊名、商品名、商店名、遊戲小標題、商品頁價格 |
| 引言 | `--fs-lead` | 20 | 16 | 左上網站名、Illustrations by、作品分類、頁面年月、粉絲照片頁的副標題（帳號）、遊戲介紹文；手機作品牆的作品名 |
| 選單與年份列 | `--fs-bar` | 16 | 14 | 上方選單、年份列，和跟年份列一樣大的場次（畫冊卡片的 FF47、品書的 Fancy Frontier 47） |
| 內文 | `--fs-body` | 16 | 16 | 內文、商品規格、價格、場次日期、粉絲照片封面的副標題（滑鼠移上去時） |
| 說明 | `--fs-small` | 14 | 14 | 說明文字、頁面資訊、tag、按鈕、操作提示、頁尾連結、粉絲照片封面的副標題（手機） |
| 標籤 | `--fs-label` | 12 | 12 | 金色小標題、作品和貼文的日期與小註記、18+、規格項目名、版權文字、語言切換、MENU |

- 電腦是 1440 寬以上的大小，手機是窄螢幕的大小；中間的寬度照螢幕寬度平滑變化（`clamp()`），同一級的字在同一個畫面上一樣大
- 很窄的手機上，左上網站名和作品分類改用說明的 14（`css/responsive.css`、`css/home.css`），才排得下
- 會自動縮小的兩個例外：太長的書名縮到剛好一行（`js/artbook.js` 的 `fitLine`）；
  首頁大名在窄手機上照螢幕寬度縮成一行（`css/home.css` 的 `.hero-name`：`min(var(--fs-hero), 8.2vw)`）
- `python tools/build.py --check` 會列出不在這 9 級裡的字：
  - 樣式的 `font-size` 只能寫 `var(--fs-…)`、`inherit`，或配合螢幕縮小的 `min(var(--fs-…), …)`（只會比那一級小）
  - `--fs-*` 只能在 `css/base.css` 的 `:root` 設定，而且只能是這 9 個
  - 程式和 `index.html` 裡不能寫死字的大小；像 `fitLine` 那樣照畫面算出來的可以
- 真的要加新的一級時，`css/base.css`、`tools/check_code.py` 的 `SIZES` 和上面這張表要一起改

## 字重

全站的字都是一般字重（400），標題、選單、按鈕、日期、內文都一樣，不加粗、也不用細體（2026-12-08 使用者選「全部一般」）。
只在 `css/base.css` 設一次：`body` 是 400，`h1`～`h6`、`b`、`strong` 跟著它（`font-weight:inherit`），不會變成瀏覽器預設的粗體。

- 其他地方不要再寫 `font-weight`（樣式、程式、`index.html` 都一樣），`python tools/build.py --check` 會列出來
- 看起來粗細不同，是字型本身不同：標題的 Cinzel 和明朝體筆畫細，內文的 Figtree 和中文的思源黑體（Noto Sans TC）筆畫比較粗；
  白字也比灰字顯得粗。不是字重的差別
- 按鈕不會自己用網頁的字型：新的按鈕用 `.pill`、`.btn` 或連結用的 `.go-btn`（都已經是 `font:inherit`），
  只有圖示的用 `.ring-btn`（圖示是畫的線條，不是字），不要另外做

## NSFW 預覽

`python -I tools/nsfw_preview.py <1|2|3> <圖>`：做成 600 px 寬、重度模糊的預覽。
圖是從網路下載的話，記得用 `-I`，並把下載的檔案放在單獨的資料夾。

## 分享預覽圖

網址貼到其他社群時顯示的標題、說明和圖。首頁、作品牆、tag 頁這些列表頁用整個網站的，寫在 `index.html` 最上面的
`og:`、`twitter:` 設定；每件作品、每本畫冊、每件周邊和品書有自己的（見下面「每一頁自己的」）。

分享按鈕（2026-12-06 起）：作品、畫冊、品書、商品頁的資訊列有「分享」。手機叫出手機自己的分享選單（LINE、IG、X…）；
電腦複製這一頁的網址，按鈕上方冒出金色泡泡「已複製連結」（`js/main.js`、`css/works.css` 的 `.share-tip`）。
分享出去的是這一頁的網址，預覽就是下面「每一頁自己的」。
作品、畫冊、品書頁的按鈕（分享、製作過程影片）自己排一行在日期和張數下面（`css/works.css` 的 `.meta-btn`；樣子見上面「按鈕」）。

整個網站的：
- Facebook、Threads、LINE、Discord、Messenger、IG 私訊讀 `og:`，圖是 `img/share-og.jpg`（1200×630）：
  圖下面平台會自己寫網站名稱和說明，有的還會把圖中間裁成正方形，所以作品放中間（三張疊成一手牌），名字小小放在下面
- X 讀 `twitter:`，圖是 `img/share-x.jpg`（1200×600）：X 只顯示圖，左下角會蓋上網址，所以名字大大放在左上，作品在右邊
- YouTube 不顯示連結預覽圖，頻道上的連結只會顯示網站的小圖示（`img/favicon.png`）
- 網址 `#` 後面的部分社群看不到，貼哪一頁都是同一個預覽
- 圖用 `tools/share_image.html` 畫（網站的字型和顏色），換作品改 `tools/share_images.py` 裡的 `WORKS`，再跑
  `python tools/share_images.py`（要有 Chrome 和網路）
- 換了圖之後，各社群可能還會顯示舊的圖一陣子；Facebook 可以用 Sharing Debugger 重新抓

每一頁自己的（2026-12-06 起）：
- 圖在 `img/share/`（1200×630，A 深色底：整件作品放中間，網站的深色底加柔光，跟上面那張同一風格；圖上不放字，
  平台會把標題寫在圖下面，X 只顯示圖）。合集是前三張疊成一手牌，去背的角色站在圓形柔光上，跟作品牆的封面一樣；
  畫冊用封面（3D 書正面那一半），周邊用品書上它那一頁，品書用前三頁。
- 標題和說明在 `share/` 裡跟網址同名的小網頁，例如 `share/illustrations/fanart/2023/09.html`：標題是作品名
  （畫冊名、周邊名），說明是「2023 Fan Art｜mania8522191 的插畫作品集」這類的一行。合集的每一張用合集的圖；
  分類分資料夾以前的舊網址也有，指到新網址。
- 兩樣都由 `tools/share_pages.py` 從 `js/data.js` 做，`python tools/build.py` 每次都會順便更新：新作品、改名、編號變了
  都會自動跟上，刪掉的作品它的檔案也會刪掉。換了作品的圖（同一個編號）要重做那張：
  `python tools/share_pages.py --redo w-<作品編號>`（畫冊 `ab-<slug>`、周邊 `g-<slug>`；全部重做：`--all`）。
- 網站本身只有一個 `index.html`，所以靠 Cloudflare 的第二條 Rewrite URL 規則「Link previews: crawlers get a page's own」（Rules → Overview，
  排在「Site pages: every page path gets index.html」後面）：社群的預覽爬蟲（Facebook、X、Discord、LINE、Telegram…，
  看 user agent）來抓作品、畫冊、周邊、品書的網址時，改給它 `share/` 裡那一頁；一般訪客照樣拿到 `index.html`。
  - 條件（Custom filter expression）：`python tools/share_pages.py --rule` 印出來的那一串
  - 動作：Path → Rewrite to → Dynamic：`concat("/share", http.request.uri.path, ".html")`；Query → Preserve
  - 要多認一種爬蟲：改 `tools/share_pages.py` 的 `CRAWLERS`，再把 `--rule` 印出的新條件貼到這條規則
- 本機的 `tools/serve.py` 也照這樣回應：`curl -A "facebookexternalhit/1.1" http://localhost:8765/illustrations/fanart/2023/09`
  會拿到那件作品的預覽頁。
- 瀏覽器分頁上的標題由網站自己改（`js/router.js` 的 `tabTitle`）：「頁面名稱｜mania8522191」，首頁維持「mania8522191 Gallery」。

## 本機預覽

在網站資料夾執行 `python tools/serve.py`（跟線上一樣，頁面的網址都回傳 `index.html`），用瀏覽器打開 http://localhost:8765 。
改了 `css/`、`js/` 先跑 `python tools/build.py`。

## 上線

```
python tools/build.py --check
git add -A
git commit -m "說明這次改了什麼"
git push
python tools/check_deploy.py
```

`build.py --check` 確認兩件事：`site.css`、`site.js` 是最新的，而且沒有殘留。沒通過就先處理，再上線。
`check_deploy.py` 會等 GitHub Pages 部署完，再比對線上的 `index.html`、`site.css`、`site.js` 等檔案跟本機是否一樣。
GitHub 那邊部署逾時的話，推一個空的 commit 重試：`git commit --allow-empty -m "Redeploy"`，再 `git push`。

## 工具一覽

| 工具 | 做什麼 |
|---|---|
| `work_images.py` | 作品圖：頁面用的（長邊 1200）和原尺寸 |
| `process_anim.py` | 過程動畫：頁面用的（寬 1000）和原尺寸 |
| `process_steps.py` | 製作過程的每一步：頁面用的（長邊 1200，長圖寬 900）和原尺寸，可以直接從 PSD 的圖層做 |
| `cover_cutouts.py` | 封面用的去背角色：從 PSD 的一個圖層切出每個角色，或每個角色一張去背的 PNG |
| `deal_cutouts.py` | 去背角色的封面依外輪廓排：佔的空間少、不蓋到臉和光環 |
| `clear_images.py` | 作品頁的圖去背：從 PSD 背景透明的圖層（或去背的 PNG）重畫，構圖跟原本的圖一樣 |
| `white_ground.py` | 白底去背：畫在白色畫布上的圖拿掉白底（`clear_images.py --white` 用它），也可以單獨跑來看效果 |
| `book_images.py` | 畫冊圖：跨頁（寬 1400）、3D 書封面（2560）、原尺寸、R18 模糊頁 |
| `foil_mask.py` | 燙箔遮罩，從封面 PSD 的圖層做 |
| `nsfw_preview.py` | NSFW 區的模糊預覽 |
| `goods_pieces.py` | 周邊去背：從廣告 PSD 做每一件商品，放在品書那一頁上的位置（商品頁拿出來拖曳用） |
| `catalog_bg.py` | 品書換背景：品書每一頁的背景換成一張新圖，同時做出商品頁往右展開用的同一張背景 |
| `share_images.py` | 整個網站的分享預覽圖（Facebook 等用的 1200×630、X 用的 1200×600），用 `share_image.html` 在 Chrome 裡畫 |
| `share_pages.py` | 作品、畫冊、周邊各自的分享預覽：`img/share/` 的圖和 `share/` 的小網頁（`build.py` 每次都會跑；`--redo`、`--all` 重做圖，`--rule` 印出 Cloudflare 規則的條件） |
| `build.py` | 把 `css/`、`js/` 合併成 `site.css`、`site.js`，更新版本戳記和每一頁的分享預覽，再檢查殘留 |
| `check_code.py` | 列出沒在用的程式、樣式、文字、資料欄位，不會生效的樣式，和不在 9 級裡的字的大小（`build.py` 每次都會跑） |
| `check_images.py` | 列出沒用到的、缺少的圖片和音檔（`build.py` 每次都會跑） |
| `check_deploy.py` | 等部署完成，比對線上檔案 |
| `yt_latest.py` | 首頁最新影片的清單 `yt-latest.json`（GitHub 每小時自動跑） |
| `ig_latest.py` | 首頁 Instagram 最新貼文的清單 `ig-latest.json` 和圖（GitHub 每小時自動跑，要先設定 `IG_TOKEN`） |
| `x_latest.py` | 首頁 X 最新貼文的清單 `x-latest.json` 和圖（GitHub 每小時自動跑，要先設定 4 個 `X_*` 金鑰） |
| `common.py` | 共用的設定和函式（尺寸、品質、讀寫 `js/data.js`） |

做圖的工具都可以加 `--out <資料夾>`，先把圖做到別的地方看看，不動到網站。
需要 Python 3 和 Pillow；`foil_mask.py`、`goods_pieces.py`、`catalog_bg.py` 另外需要 psd-tools（`goods_pieces.py`、`catalog_bg.py` 還要 numpy）；`share_images.py` 要有 Google Chrome；`share_pages.py` 做圖要 numpy。
