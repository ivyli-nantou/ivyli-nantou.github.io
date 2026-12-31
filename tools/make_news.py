# 產生「曉盈快訊」一頁式說明頁：python3 tools/make_news.py
# 每則公告一個資料夾 news/<slug>/index.html，共用 news/news.css。
# 新增公告：在 POSTS 加一筆，再到 index.html 的輪播（.bn）加一張投影片。
import os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPDATED = '2026-12-31'
E = html.escape

TAB = '''<nav class="tab" aria-label="快速連結">
  <a href="../../"><svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>首頁</a>
  <a href="../../#all"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path d="M7.5 11 10.5 8.5 13.5 11v2.5h-6z"/></svg>找房子</a>
  <a href="tel:0933419819" class="me" aria-label="打電話給李曉盈 0933-419819"><span><img src="../../portrait.jpg" alt=""><i><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></i></span>打給曉盈</a>
  <a href="../../#calc"><svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M8 18h2M12 18h2M16 14.5V18"/></svg>房貸試算</a>
  <a href="https://lin.ee/EuOuD2A" target="_blank" rel="noopener" class="ln"><svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8.1-6C21.4 14.2 22 12.7 22 11c0-4.4-4.5-8-10-8"/></svg>加 LINE</a>
</nav>'''

FOOT = '''<footer>
  <p><b>全長鴻不動產有限公司</b>　永慶不動產草屯幸福加盟店</p>
  <p>房產顧問：李曉盈　<a href="tel:0933419819">0933-419819</a>　LINE：<a href="https://lin.ee/EuOuD2A" target="_blank" rel="noopener">lin.ee/EuOuD2A</a></p>
  <p>經紀人（112）投縣字第00253號</p>
  <p>營業員 李曉盈（101）登字第213472號</p>
  <p>營業員 李明杰（109）登字第379220號</p>
</footer>'''

LINE_CTA = '<div class="cta ln"><p>想看現場、問細節，直接 LINE 曉盈。</p><a href="https://lin.ee/EuOuD2A" target="_blank" rel="noopener">LINE 問曉盈</a></div>'


def kv(rows):
    return '<div class="card"><dl class="kv">' + ''.join(f'<dt>{E(a)}</dt><dd>{E(b)}</dd>' for a, b in rows) + '</dl></div>'


def ul(items):
    return '<div class="card"><ul class="dot">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul></div>'


def ol(items):
    return '<div class="card"><ol class="steps">' + ''.join(f'<li>{i}</li>' for i in items) + '</ol></div>'


def strip(base, photos):
    return '<div class="strip">' + ''.join(
        f'<figure><img src="{base}{f}" alt="{E(c)}" loading="lazy"><figcaption>{E(c)}</figcaption></figure>' for f, c in photos) + '</div>'


def tip(text):
    return f'<div class="tip"><img src="../../portrait.jpg" alt=""><div><b>曉盈提醒：</b>{text}</div></div>'


def d3(href, label='進入 3D 看房'):
    return f'<div class="cta d3"><p>手指拖曳就能轉，周邊環境一次看清楚。</p><a href="{href}">{label}</a></div>'


def sec(icon, title, body):
    return f'<h2><i>{icon}</i>{E(title)}</h2>{body}'


POSTS = {
 'tianwei': dict(
  title='田尾 68 米大面寬農舍，前後雙面臨路：1,396 萬',
  desc='彰化田尾三豐路 68 米大面寬雙面路農舍，土地 775 坪、農舍 32 坪，1,396 萬。3D 看房與影片介紹。',
  tags=['獨家專任', '土地 775 坪', '田尾鄉'],
  sum='<b>先講結論：田尾三豐路旁、面寬約 68 米的農舍土地，總價 1,396 萬，土地 775 坪。</b>前臨三豐路、後臨鳳田路 285 巷，兩邊都能進出；現場已有電力，到田尾公路花園車程約 6 分鐘。',
  media='<div class="media tall"><video src="../media/tianwei-video.mp4" poster="../media/tianwei-video.jpg" controls playsinline preload="none"></video></div><p class="cap">31 秒影片：3D 帶你看土地與周邊（畫面為示意）</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '1,396 萬（土地每坪約 1.8 萬）'), ('土地', '775.31 坪・2 筆地號'), ('分區', '特定農業區'), ('建物', '農舍 32.31 坪（有權狀）・屋齡約 27.6 年'), ('另有', '未保存登記建物約 22 坪'), ('面寬', '約 68 米'), ('深度', '約 31–44 米')]))
   + sec('🛣️', '前後雙面臨路', ul(['前面：<b>三豐路</b>，路寬約 7 米。', '後面：<b>鳳田路 285 巷</b>，路寬約 4.5 米。', '面寬約 68 米，前後都有路，車輛進出方便。']))
   + sec('📍', '生活圈', kv([('田尾公路花園', '車程約 6 分鐘'), ('仁豐國小', '直線約 780 公尺'), ('便利商店', '直線約 940 公尺'), ('田尾鄉公所', '直線約 2.6 公里'), ('北斗交流道', '直線約 3.8 公里')]) + '<p class="note">直線距離為地圖概估，不是行車路線長度。</p>')
   + sec('📷', '現場照片', strip('../../tianwei/', [('photo-01.jpg', '農舍外觀'), ('photo-08.jpg', '土地與周邊農田'), ('photo-11.jpg', '三豐路'), ('photo-14.jpg', '鳳田路 285 巷'), ('photo-02.jpg', '土地示意圖')]))
   + d3('../../tianwei/')
   + tip('農地和農舍的買賣、貸款與使用都有法令規定。有興趣的話，我會先幫你把土地使用管制、貸款條件查清楚再談。')
   + LINE_CTA)),
 'zhongzheng': dict(
  title='草屯中正路百坪店面，大創旁、現正出租中：2,680 萬',
  desc='草屯中正路商業區百坪旗艦店面，建物 152.9 坪、土地約 48 坪，目前出租中，2,680 萬。',
  tags=['獨家專任', '出租中', '草屯鎮'],
  sum='<b>先講結論：草屯中正路 640 號、大創和 7-ELEVEN 中間的透天店面，總價 2,680 萬。</b>建物 152.9 坪、土地約 48 坪，前臨中正路、後臨中正路 668 巷，目前出租中，每月租金約 3.8 萬。',
  media='<div class="media"><video src="../media/zhongzheng-loop.mp4" poster="../media/zhongzheng-loop.jpg" autoplay muted loop playsinline></video></div><p class="cap">3D 示意：店面位置與周邊街廓</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '2,680 萬'), ('建物', '152.90 坪・1–5 樓'), ('土地', '約 48 坪'), ('屋齡', '約 34 年'), ('格局', '8 房 2 廳 4 衛'), ('面寬', '約 4.8 米'), ('深度', '約 32 米')]))
   + sec('💰', '收租怎麼算', kv([('目前租金', '每月約 3.8 萬'), ('年租金', '約 45.6 萬'), ('毛投報率', '約 1.7%（年租金 ÷ 總價）')]) + '<p class="note">還沒扣稅費與修繕，僅供參考；租約內容以現場說明為準。</p>')
   + sec('📍', '位置', ul(['西鄰 <b>DAISO 大創</b>、東鄰 <b>7-ELEVEN</b>，人潮集中。', '前臨中正路，後臨中正路 668 巷，前後都能進出。', '公有市場、曾漢棋綜合醫院都在步行範圍內。']))
   + sec('📷', '現場照片', strip('../../zhongzheng/', [('photo-01.jpg', '店面外觀・中正路'), ('photo-03.jpg', '中正路街景'), ('photo-06.jpg', '開放空間'), ('photo-13.jpg', '露台'), ('photo-02.jpg', '各樓層格局示意圖')]))
   + d3('../../zhongzheng/')
   + tip('自營、收租或長期置產都適合。想看租約或現場，先跟我約時間，我陪你一層一層看。')
   + LINE_CTA)),
 'tianqin': dict(
  title='南投英倫天琴，頂樓視野 3 房平車：1,150 萬',
  desc='南投市文化路英倫天琴 7 樓頂樓 3 房 2 廳 2 衛，建坪 44.35 坪附坡道平面車位，屋齡約 2 年，1,150 萬。',
  tags=['獨家專任', '3 房平車', '南投市'],
  sum='<b>先講結論：南投市文化路 707 巷的 7 層電梯華廈，7 樓頂樓 3 房 2 廳 2 衛，總價 1,150 萬。</b>建坪 44.35 坪、附坡道平面車位，屋齡約 2 年，陽台看得到街區和遠山。',
  media='<div class="media tall"><video src="../media/tianqin-video.mp4" poster="../media/tianqin-video.jpg" controls playsinline preload="none"></video></div><p class="cap">50 秒影片：3D 帶你看社區、行情與生活圈（畫面為示意）</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '1,150 萬'), ('樓層', '7 / 7 樓'), ('格局', '3 房 2 廳 2 衛'), ('建坪', '44.35 坪（主＋陽 23.90 坪）'), ('車位', '坡道平面車位'), ('屋齡', '約 2 年'), ('社區', '總戶數 112 戶・地上 7 層')]))
   + sec('📍', '生活圈', kv([('南崗公園', '直線約 310 公尺'), ('南投國中', '直線約 430 公尺'), ('漳和國小', '直線約 550 公尺'), ('南投高中', '直線約 870 公尺'), ('南投交流道', '直線約 1.4 公里')]) + '<p class="note">直線距離為地圖概估，不是步行或行車路線長度。</p>')
   + sec('📷', '室內照片', strip('../../tianqin/', [('photo-08.jpg', '7 樓陽台視野'), ('photo-06.jpg', '客廳與陽台'), ('photo-09.jpg', 'L 型廚房'), ('photo-13.jpg', '臥室'), ('photo-02.jpg', '格局示意圖')]))
   + d3('../../tianqin/')
   + tip('頂樓視野要親眼看才準。白天和傍晚的光線不一樣，可以挑你方便的時段來看。')
   + LINE_CTA)),
 'erping': dict(
  title='草屯二坪巷 67 坪大面寬平房，前庭側院、庭院停車：668 萬',
  desc='草屯二坪巷單層平房，土地 67.12 坪、建物 25.86 坪、3 房 2 廳 1 衛，面寬約 10 米、前庭側院可停車，668 萬（原 698 萬）。',
  tags=['降價 30 萬', '平房', '草屯鎮'],
  sum='<b>先講結論：草屯二坪巷的單層平房，土地 67.12 坪，總價 668 萬（原開價 698 萬）。</b>面寬約 10 米、門前約 6 米巷道，有前庭和側院，車子停自家庭院；全平面動線不用爬樓梯。',
  media='<div class="media"><video src="../media/erping-loop.mp4" poster="../media/erping-loop.jpg" autoplay muted loop playsinline></video></div><p class="cap">3D 示意：房子位置與周邊街廓</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '668 萬（原 698 萬）'), ('土地', '67.12 坪'), ('建物', '25.86 坪・單層平房'), ('格局', '3 房 2 廳 1 衛'), ('屋齡', '約 47.4 年'), ('面寬', '約 10 米・深度約 18 米'), ('車位', '庭院停車'), ('分區', '山坡地保育區・住家用')]))
   + sec('🌿', '前庭側院怎麼用', ul(['前庭停車，進出不用跟別人搶位子。', '側院可以種花、曬衣服，給毛小孩跑跳。', '全平面動線，長輩住起來安全，不用爬樓梯。']))
   + sec('📍', '生活圈', kv([('神興宮', '直線約 70 公尺'), ('土城國小', '直線約 690 公尺'), ('坪頂國小', '直線約 1.2 公里'), ('便利商店', '直線約 2 公里'), ('鳥嘴潭人工湖', '直線約 2.8 公里'), ('東草屯交流道', '直線約 4 公里')]) + '<p class="note">直線距離為地圖概估，不是行車路線長度。</p>')
   + sec('📷', '現場照片', strip('../../erping/', [('photo-17.jpg', '平房外觀'), ('photo-13.jpg', '前庭可停車'), ('photo-08.jpg', '客廳'), ('photo-03.jpg', '臥室（AI 模擬室內清空）'), ('photo-15.jpg', '側院'), ('photo-02.jpg', '格局示意圖')]))
   + d3('../../erping/')
   + tip('屋齡約 47 年，看屋時我會陪你一起看屋況、漏水和管線。山坡地保育區的增建、改建有規定，想動工前先跟我說，我幫你問清楚。')
   + LINE_CTA)),
 'renfeng': dict(
  title='田尾中正路二段雙面路農地，面寬約 31 米、已有電：849 萬',
  desc='彰化田尾中正路二段正路上的農地，前臨 8 米中正路、後臨 4 米巷道，面寬約 31 米，土地 446.79 坪，已有電，849 萬。',
  tags=['雙面路', '已有電', '田尾鄉'],
  sum='<b>先講結論：田尾中正路二段正路上的農地，前後都有路，總價 849 萬。</b>土地 446.79 坪（約 1.47 分地），面寬約 31 米，現場已有電，每坪約 1.9 萬。',
  media='<div class="media"><video src="../media/renfeng-loop.mp4" poster="../media/renfeng-loop.jpg" autoplay muted loop playsinline></video></div><p class="cap">3D 示意：橘色範圍就是這塊土地</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '849 萬'), ('土地', '446.79 坪（約 1.47 分地）'), ('單價', '約 1.9 萬/坪'), ('面寬', '約 31 米'), ('臨路', '前臨中正路二段（約 8 米）、後臨 225 巷（約 4 米）'), ('電力', '已有電'), ('地號', '仁豐段 877')]))
   + sec('🌱', '土地特色', ul(['位在 <b>中正路二段正路上</b>（彰141），位置醒目、交通方便。', '<b>雙面臨路</b>，前後都能進出，規劃更有彈性。', '土地完整，現況是耕作中的菜園，已有電。']) + '<p class="note">農地的買賣與使用有法令規定，細節歡迎來電詢問。</p>')
   + sec('📍', '生活圈', kv([('7-ELEVEN', '直線約 530 公尺'), ('海豐派出所', '直線約 810 公尺'), ('陸豐國小', '直線約 860 公尺'), ('仁豐國小', '直線約 1.1 公里'), ('田尾公路花園', '車程約 7 分鐘'), ('北斗交流道', '直線約 3.6 公里')]) + '<p class="note">直線距離為地圖概估，不是步行或行車路線長度。</p>')
   + sec('📷', '土地現況', strip('../../renfeng/', [('photo-12.jpg', '土地與臨路'), ('photo-03.jpg', '土地現況'), ('photo-06.jpg', '土地與周邊'), ('photo-01.jpg', '中正路二段'), ('photo-02.jpg', '土地示意圖')]))
   + d3('../../renfeng/', '3D 看土地範圍與周邊')
   + tip('每坪約 1.9 萬、雙面路又已有電，想務農、休閒或長期置產都可以來看看。')
   + LINE_CTA)),
 'taiping': dict(
  title='草屯太平路 20 米大路店面＋6 間套房，前後都有路：2,780 萬',
  desc='草屯太平路二段 20 米大路店面，前後都有路，樓上 6 間套房，土地 43.58 坪、建物 114.90 坪，2,780 萬。',
  tags=['店面＋套房', '前後路', '草屯鎮'],
  sum='<b>先講結論：草屯太平路二段 20 米大路上的店面，前後都有路，總價 2,780 萬。</b>1 樓是店面，樓上規劃 6 間套房，目前有出租中；土地 43.58 坪、建物 114.90 坪。',
  media='<div class="media"><video src="../media/taiping-loop.mp4" poster="../media/taiping-loop.jpg" autoplay muted loop playsinline></video></div><p class="cap">3D 示意：發光的那層就是 1 樓店面</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '2,780 萬'), ('格局', '7 房 1 廳 7 衛'), ('樓層', 'B1～4 樓'), ('土地', '43.58 坪'), ('建物', '114.90 坪（主建物 106.51 坪）'), ('面寬・深度', '約 4.5 米・約 29 米'), ('用途', '住商用'), ('屋齡', '約 37 年')]))
   + sec('🏪', '店面＋套房', ul(['1 樓臨 <b>20 米太平路</b>，招牌醒目，可自營、辦公或出租。', '2～4 樓規劃 <b>6 間套房</b>，目前有出租中。', '前後都有路，進出和未來規劃更有彈性。']) + '<p class="note">屋主提供：6 間套房滿租時月租金約 8.5 萬元。實際租金以租約為準，不代表保證收益。</p>')
   + sec('📍', '生活圈', kv([('太清宮', '直線約 140 公尺'), ('虎山親水公園', '直線約 250 公尺'), ('草屯派出所', '直線約 320 公尺'), ('楓康超市', '直線約 350 公尺'), ('炎峰國小', '直線約 480 公尺'), ('全聯福利中心', '直線約 500 公尺')]) + '<p class="note">直線距離為地圖概估，不是步行或行車路線長度。</p>')
   + sec('📷', '室內與環境', strip('../../taiping/', [('photo-03.jpg', '1 樓店面'), ('photo-01.jpg', '1 樓店面'), ('photo-04.jpg', '套房'), ('photo-06.jpg', '套房'), ('photo-09.jpg', '樓梯'), ('photo-02.jpg', '格局示意圖')]))
   + d3('../../taiping/')
   + tip('店面自用加套房收租，一間有兩種用法。看屋時我會帶你看每間套房的現況和租約。')
   + LINE_CTA)),
 'baodao': dict(
  title='草屯寶島時代村旁電梯三房，對面就是 7-ELEVEN：498 萬',
  desc='草屯中正路寶島時代村旁電梯大樓 4 樓，3 房 2 廳 2 衛、建坪 28.70 坪，對面就是 7-ELEVEN，498 萬（原 528 萬）。',
  tags=['降價 30 萬', '電梯三房', '草屯鎮'],
  sum='<b>先講結論：草屯中正路、寶島時代村旁的電梯大樓 4 樓，3 房 2 廳 2 衛，總價 498 萬（原開價 528 萬）。</b>建坪 28.70 坪，格局方正、每個房間都有窗；大樓正對面就是 7-ELEVEN。',
  media='<div class="media"><video src="../media/baodao-loop.mp4" poster="../media/baodao-loop.jpg" autoplay muted loop playsinline></video></div><p class="cap">3D 示意：發光的那層就是 4 樓</p>',
  body=lambda: (
   sec('📋', '基本資料', kv([('總價', '498 萬（原 528 萬）'), ('格局', '3 房 2 廳 2 衛'), ('樓層', '4 / 12 樓・電梯大樓'), ('建坪', '28.70 坪（主＋陽 22.69 坪）'), ('土地持分', '3.49 坪・住宅區'), ('屋齡', '約 31 年'), ('設備', '有天然瓦斯・房間都有窗'), ('社區', '起成中正家園')]))
   + sec('🏪', '生活機能', ul(['大樓正對面就是 <b>7-ELEVEN</b>，採買、繳費、取貨走路就到。', '寶島時代村、草鞋墩人文觀光夜市都在附近。', '位在中正路上，往草屯市區、交流道都方便。']))
   + sec('📍', '生活圈', kv([('7-ELEVEN', '大樓對面'), ('草鞋墩人文觀光夜市', '直線約 260 公尺'), ('寶島時代村', '直線約 340 公尺'), ('僑光國小', '直線約 360 公尺'), ('草屯國小', '直線約 1 公里'), ('草屯交流道', '直線約 2.4 公里')]) + '<p class="note">直線距離為地圖概估，不是步行或行車路線長度。</p>')
   + sec('📷', '室內與環境', strip('../../baodao/', [('photo-01.jpg', '大樓外觀'), ('photo-03.jpg', '客廳（AI 雜物清空示意）'), ('photo-07.jpg', '主臥（AI 雜物清空示意）'), ('photo-10.jpg', '廚房'), ('photo-09.jpg', '對面 7-ELEVEN'), ('photo-02.jpg', '格局示意圖')]))
   + d3('../../baodao/')
   + tip('總價 500 萬有找的電梯三房，首購、小家庭都很適合。看屋時我會一起帶你看管理、公設和停車的實際情況。')
   + LINE_CTA)),
 'sell': dict(
  title='想賣房子？先搞懂這 4 件事，曉盈陪你談清楚',
  desc='草屯、南投賣房前要知道的 4 件事：行情怎麼看、要準備哪些文件、委託方式，以及李曉盈怎麼幫你曝光。',
  tags=['賣房', '免費諮詢', '草屯・南投'],
  sum='<b>先講結論：賣房前先弄清楚行情、準備好文件，再決定委託方式。</b>不確定房子值多少，可以先 LINE 曉盈，我幫你整理附近的實價登錄行情，再一起討論。',
  media='<div class="media"><img src="../../portrait.jpg" alt="房產顧問李曉盈" style="aspect-ratio:4/3;object-fit:cover;object-position:50% 15%"></div>',
  body=lambda: (
   sec('📈', '1. 先看行情', ul(['附近同類型房子的<b>實價登錄</b>成交價，是最好的參考。', '屋齡、樓層、車位、臨路寬度都會影響價格。', '開價和成交價通常有差距，先了解再定價比較不會吃虧。']))
   + sec('📁', '2. 準備文件', ul(['所有權狀（土地、建物）', '身分證、印章', '最近的房屋稅、地價稅單', '有貸款的話，準備銀行貸款資料'])
         + '<p class="note">實際需要的文件依個案不同，委託時會再逐項確認。</p>')
   + sec('🤝', '3. 委託方式', ul(['<b>一般委託</b>：可以同時找多家仲介。', '<b>專任委託</b>：交給一位顧問專心負責，聯絡窗口單純。', '委託書上的價格、期間、服務費都要看清楚再簽。']))
   + sec('📣', '4. 曉盈怎麼幫你賣', ol(['到現場看屋，整理優點與周邊環境。', '照片整理、拍攝物件介紹影片。', '做 <b>3D 看房頁</b>，買方用手機就能看位置與周邊（像<a href="../tianwei/">田尾農舍</a>這樣）。', '放上個人網站與社群曝光，有人詢問馬上回覆你。']))
   + tip('每間房子的狀況都不一樣，先聊聊不用錢。把地址或社區名稱 LINE 給我，我先幫你看看附近行情。')
   + LINE_CTA)),
}

TPL = '''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}｜曉盈快訊</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta name="theme-color" content="#f7f1e8">
<link rel="stylesheet" href="../news.css">
</head>
<body>
<main>
<a class="back" href="../../">← 回曉盈首頁</a>
<h1>{h1}</h1>
<ul class="tags">{tags}</ul>
<p class="upd">更新：{upd}</p>
<p class="sum">{sum}</p>
{media}
{body}
</main>
{foot}
{tab}
</body>
</html>
'''

for slug, p in POSTS.items():
    d = os.path.join(ROOT, 'news', slug)
    os.makedirs(d, exist_ok=True)
    out = TPL.format(title=E(p['title']), desc=E(p['desc']), h1=E(p['title']),
                     tags=''.join(f'<li>{E(t)}</li>' for t in p['tags']), upd=UPDATED,
                     sum=p['sum'], media=p['media'], body=p['body'](), foot=FOOT, tab=TAB)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(out)
    print('news/' + slug)
