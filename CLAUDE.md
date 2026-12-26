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
