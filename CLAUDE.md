# 李曉盈 草屯房產顧問網站

網址：https://ivyli-nantou.github.io（GitHub Pages，main 分支根目錄）

## 檔案
- `index.html`：整個網站（首頁、精選物件、全部物件、房貸試算、聯絡）。
- `listings.js`：全部物件資料（由更新程式產生，不要手改）。
- `photos/`：物件代表照（由更新程式產生）。
- `listing1.jpg`、`listing2.jpg`、`portrait.jpg`：精選物件海報與本人照片，手動維護。
- `tools/update.py`：物件更新程式。

## 使用者說「更新物件」或「執行更新程式」時
1. 網路需要允許：`shop.yungching.com.tw`、`shop.u-trust.com.tw`、`yccdn.yungching.com.tw`。
   被擋時，用環境工具請使用者允許這三個網址。
2. 安裝套件：`pip install opencv-python-headless numpy pillow`
3. 在網站根目錄執行：`python3 tools/update.py`（約 5 分鐘）。
   程式會抓兩間店的全部物件：永慶草屯幸福加盟店、有巢氏草屯幸福家加盟店。
   接著下載照片、去浮水印、裁掉右上角標籤，最後重寫 `photos/` 和 `listings.js`。
4. 抽查幾張 `photos/` 的照片，並在瀏覽器打開 `index.html` 確認物件數量正常。
5. commit 後 push 到 main。repo 已改名為 `ivyli-nantou/ivyli-nantou.github.io`。
   如果 push 被 proxy 拒絕，把 remote 設成舊名 `https://github.com/ivyli-nantou/nantou-house` 再 push，GitHub 會自動轉址。
6. 告訴使用者前後的物件數量變化。

## 注意
- 照片上「AI 去除雜物示意圖」等 AI 處理標示要保留，不要去掉，以免誤導買方。
- 「精選物件」兩張大卡片（豐境大宅、英倫天琴）寫在 `index.html` 的 `listings` 陣列，不會自動更新。
  其中物件賣掉時要手動移除。
- 使用者用手機操作、不熟電腦，請用繁體中文、簡單步驟回覆。

## 使用者的工作與偏好
- 李曉盈，永慶不動產草屯幸福加盟店，主要經營南投市、草屯鎮。常需要物件影片、文案等不動產相關協助。
- 影片人聲一律用臺灣口音、年輕有活力的女聲，用詞也用臺灣口語。
  - 首選：請使用者用 iPhone「語音備忘錄」錄音傳來，剪掉空白和念錯的地方再配上。
  - 電腦配音試過 Kokoro 和 BreezyVoice，使用者都覺得不夠臺灣，不要直接拿來交件。要用新的聲音，先給短的試聽。
  - **「李曉盈聲音1」**：使用者定案的旁白聲音（AI 模擬本人）。使用者指定時就用這個，不必再試聽選聲音。
    全套檔案在使用者的私人 artifact「李曉盈聲音1」（slug `d3e1c372-01ef-4c8b-a096-d041497a5bc1`）。
    用 `list_files`、`read_file` 取出檔案，先讀 `README.md` 再照做。
    錄音不可放進這個公開 repo，也不可分享。使用者糾正新的念法時，要更新那個 artifact。
- 物件影片做法：直式 1080x1920、繁體字幕、開頭大標題和價格、左上角物件資料、背景音樂自製（避免版權問題）。
- 店名、姓名電話、營業員和經紀人字號、公司名稱用文字放在畫面上，旁白不念。
- 廣告內容要屬實：例如屋齡超過一年不寫「全新完工」，不寫保證出租之類的話；降價要有原價依據。

## 曉盈快訊（首頁最上方）
- 跑馬燈 `.tk`：自動從 `listings.js` 取前 8 件新上架和降價物件，點了打開物件介紹（`window.openListing`）。不用手動維護。
- 輪播 `.bn`：每則一張投影片，背景是 3D 頁錄的 12 秒循環短片（`news/media/*-loop.mp4`），6 秒自動換、可左右滑。
- 點進去是一頁式說明 `news/<slug>/`，由 `python3 tools/make_news.py` 產生（改內容就改這支程式再執行）。目前有 tianwei、baodao、erping、zhongzheng、tianqin、sell（賣房 4 件事）。
- 物件賣掉時，要拿掉輪播投影片、`news/<slug>/` 和 make_news.py 裡的那一筆。

## 底部分頁列
- 首頁最下方固定 `.tab`：首頁／找房子（#all）／中間大頭照「打給曉盈」（tel）／房貸試算（#calc）／加 LINE。仿使用者提供的房仲網站樣式，捲到哪區就亮哪個。

## 首頁動畫
- 首頁上方是「一間房的一天」：拖動太陽滑桿，看陽光從清晨走到晚上。用 canvas 畫在 `index.html`，人物去背照是 `portrait-cut.webp`。
- 使用者覺得「東西繞著人轉」不優（小島、行星、童話風都試過），不要再用。

## 3D 看房頁（英倫天琴 `tianqin/`、中正路店面 `zhongzheng/`、三豐路農舍 `tianwei/`、二坪巷平房 `erping/`、寶島時代村旁三房 `baodao/`）
- 在 `tianqin/`（網址 /tianqin/），由使用者的 artifact「英倫天琴｜頂樓視野 3 房平車」複製過來，照片已去浮水印，公司網站連結已拿掉。
- 3D 元件 three.js 0.170 放在 `tianqin/lib/`，不靠外部 CDN。
- 首頁「李曉盈」介紹下方有入口卡片（`.tq`）。物件賣掉時，要一起拿掉卡片和 `tianqin/`。
- 中正路店面（物件 7607931，草屯鎮中正路 640 號）在 `zhongzheng/`，由 tianqin 的程式改寫。路網與建物取自 OpenStreetMap（overpass.kumi.systems；overpass-api.de 常連不上），以 640 號為原點、x 向東、z 向南（公尺）。店面位置、深度 32.6 米、後臨中正路 668 巷、西鄰大創、東鄰 7-ELEVEN，都依使用者提供的地籍圖修正，同街廓連棟街屋為手動補上。
- 田尾三豐路農舍（物件 7619374，彰化縣田尾鄉三豐路，土地 775 坪、2 筆地號）在 `tianwei/`，由 zhongzheng 改寫。原點是鳳田路 285 巷轉角（紅色地號三豐段 1057 的西角），土地範圍 `LOT` 依使用者給的地籍圖（43.7/39.4/20.6+11.5/34.2 米）。周邊工廠、溫室位置依空照圖，農田與樹木為示意。
- 草屯二坪巷平房（物件 7246994，新南埔段 468 地號，土地 67.12 坪）在 `erping/`，由 tianwei 改寫。OSM 沒有二坪巷路名，用神興宮和路型對照地籍圖定位；原點是二坪巷 36 弄西側南北向道路與東西向 36 弄的交叉口。東側 6 米巷道與同街廓鄰房為手動補上。
- 草屯寶島時代村旁電梯三房（物件 7445499，起成中正家園 4/12 樓）在 `baodao/`，由 erping 改寫。大樓外形用 OSM 的 building 919689525（中正路與自強巷東南角），原點 23.9905,120.6880。4 樓用發光帶標示；自強巷對面的 7-ELEVEN 為依照片補上。
- 首頁 3D 卡片放在 `.tqs` 裡，一個物件一張 `.tq`。新做 3D 頁時照同樣方式加一張。
- 做新的 3D 頁需要的網址：buy.yungching.com.tw（照片與資料）、overpass.kumi.systems（地圖）。
