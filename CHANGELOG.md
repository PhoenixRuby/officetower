## v6.0.0-preview.5.42.46

- appVersion: 設定連續捲動、圖示鏤空、樓層人物起始位置。

## v6.0.0-preview.5.42.45

- 移除設定重複的滑動監聽，改用既有共用滑動元件，修正開啟設定卡死。更新 appVersion。

## v6.0.0-preview.5.42.44

- 設定分類獨立頁面、地理環境頁籤、統一間距與分段滑動。更新 appVersion。

## v6.0.0-preview.5.42.43

- 移除共用設定的檔案管理及事件綁定；保留目前專案地理環境儲存，首頁不寫入專案。更新 appVersion。

## v6.0.0-preview.5.42.42

- 修正夜空星光分布與亮度；Sample 縮圖快取僅依 JSON，支援 --force-samples。更新 appVersion。

## v6.0.0-preview.5.42.41

- 強化設定按鈕對比；新增地理環境、日月、星光與流星。更新 appVersion。

## v6.0.0-preview.5.42.40
- 我的 3D 辦公室、共用 Dialog 標題與關閉按鈕、背景道路車流。appVersion 更新。

## v6.0.0-preview.5.42.39

- 範本 2D 預覽依 Light／Dark 主題即時重繪，透明外圍與灰藍配色，保留配置比例及切換動畫。appVersion updated.

## v6.0.0-preview.5.42.38

- 恢復原有 Dialog 80% 背景色與 20% 透視，範本預覽共用，不使用模糊遮蔽背景。appVersion updated.

## v6.0.0-preview.5.42.37

- 共用建立辦公室與範本預覽 Dialog 毛玻璃背景，移除容器預設焦點外框。appVersion updated.

## v6.0.0-preview.5.42.36

- 首頁工作空間圖示按鈕統一 32px，修正舊版靠左對齊規則造成的偏移。appVersion updated.

## v6.0.0-preview.5.42.35

- 首頁工作空間新建及匯入改為標題右側圖示按鈕，保留操作與提示。appVersion updated.

## v6.0.0-preview.5.42.34

- 快速範本清單依內容決定列高、縮圖等比縮放、窄螢幕文字換行及獨立捲動。appVersion updated.

## v6.0.0-preview.5.42.33

- 任意配置樓層刪除、實際樓層名稱、保留實體樓層及危險按鈕配色。appVersion updated.

## v6.0.0-preview.5.42.32

- 共用 Dialog 按鈕 hover、主色、危險操作及選取狀態統一。appVersion updated.

## v6.0.0-preview.5.42.31

- 樓層工具列、照明與冷氣迴路面板統一主色及 hover。appVersion updated.

## v6.0.0-preview.5.42.30

- 配置器工具按鈕統一 hover；出風口改相連單選按鈕。appVersion updated.

## v6.0.0-preview.5.42.29

- 日夜選單統一主色與四種互動狀態，保留毛玻璃。appVersion updated.

## v6.0.0-preview.5.42.28

- 板面已選取項目新增 hover 底色，保留邊框及勾選圖示，支援 Light/Dark。appVersion updated.

## v6.0.0-preview.5.42.27

- 板面選單新增未選取項目的 Light/Dark hover 漸變，保留選取狀態。appVersion updated.

## v6.0.0-preview.5.42.26

- Sample capture explicitly requests PNG; user thumbnails retain WebP. Improved capture diagnostics and PNG signature validation. appVersion updated.

## v6.0.0-preview.5.42.25

- Import comparison, floor thumbnail reuse and last viewed floor. appVersion updated.

## v6.0.0-preview.5.42.23

- appVersion 更新；統一 UI 主色、首頁搜尋白底、3D/2D 預覽切換與固定高度。

## v6.0.0-preview.5.42.22

- appVersion 更新；範本 Hash 全部命中時直接還原快取，不啟動 HTTP Server 或瀏覽器；只渲染變更範本。

## v6.0.0-preview.5.42.21

- appVersion 更新；快速範本獨立捲動、圖示與清單檢視、精簡主題切換。

## v6.0.0-preview.5.42.20

- 範本清單先於縮圖渲染輸出。

## v6.0.0-preview.5.42.19

- appVersion 更新；sample JSON 清單、增量縮圖建置及首頁動態範本。
- 縮圖失敗保留快取，無快取時顯示預設圖示。

## v6.0.0-preview.5.42.18

- 首頁新建插圖與直接建立入口；5、10、30 席範本與實際平面預覽。會議空間先使用現有隔間，桌椅模組後續開發。

## v6.0.0-preview.5.42.17
- 首頁樓層列直接開啟指定樓層配置器；其他卡片區域進入大樓外觀。
- 保留樓層捲動及管理選單，新增整列 hover 與鍵盤焦點。

## v6.0.0-preview.5.42.16
- 範本卡片移除箭號，使用實際配置縮圖；建立前顯示平面與實際統計。
- 開發伺服器非 GLB 資源禁止快取；移除 rebuild.bat，保留 CLI --force。

## v6.0.0-preview.5.42.15

- appVersion 更新；桌面工作面板、手機收合選單、空白引導及首頁配色。

## v6.0.0-preview.5.42.14

- 天花板區域卡片、獨立編輯模式、定位控制與透明度軌道。

## P5.42.13
- 首頁整張卡片可進入，移除標題 hover 底色；樓層捲動區及選單保持獨立。

## v6.0.0-preview.5.42.12
- appVersion 更新；日夜反射、霧化、椅子金屬與 Bloom 強度連續插值；HDR 主渲染目標啟用 MSAA，木紋高頻取樣淡化。

## v6.0.0-preview.5.42.11
- appVersion 更新；修正其他樓層光影 scope 未回傳，日夜切換同步更新所有樓層。

## v6.0.0-preview.5.42.10
- appVersion 更新；首頁重新整理進場、配置器直接載入、Hover、樓層清單獨立捲動、延長線配色。

## v6.0.0-preview.5.42.9
- appVersion 更新；首頁先判斷啟動目的地，返回時先設定進場動畫再顯示，重新整理不播放離場動畫。

## v6.0.0-preview.5.42.8
- appVersion 更新；統一主題與日夜模式、清透 Light、首頁進出場與主題漸變、鏡頭連動軌跡球。

## v6.0.0-preview.5.42.7
- 共用 Theme 事件、設定與樓層 Dialog 玻璃色調、首頁樓層資訊色塊及設定圖示修正。 appVersion 更新。

## v6.0.0-preview.5.42.6
- Shared sliding choices, restored theme settings and trackball grid, floor information badges and panel contrast. Updated export appVersion.

## v6.0.0-preview.5.42.5

- appVersion 更新；首頁共用設定、主題選擇器、縮圖反差、拖曳毛玻璃及場景 HUD 對比修正。

## v6.0.0-preview.5.42.4

- Theme, floor overlay, import format/appVersion, device settings and lighting updates.

## v6.0.0-preview.5.42.3
- appVersion: dual-column device workspace, diagram selection, pending rotation, visual laptop port editor.

## v6.0.0-preview.5.42.2
- appVersion: device workspace settings, two-column list, transparent thumbnail capture, routing adjustments and laptop port configuration.

## v6.0.0-preview.5.42.1
- 首屏配色、座位放置預覽、SVG 避障接線與取消操作；appVersion 更新。

## v6.0.0-preview.5.42.0
- appVersion: interim dual-mode workspace and facade day/night blend repair. Device settings and USB models pending.

## v6.0.0-preview.5.41.5
- appVersion: compact wiring, custom names, surface toggles, visible outlet choices.

## P5.41.4
- appVersion 6.0.0-preview.5.41.4: selectable wall sockets, shared supply mapping, matching plug colors, switch layout and view toolbar.

## v6.0.0-preview.5.41.3

- appVersion: integrated wall outlet controls, night wiring contrast, compact labels.

## v6.0.0-preview.5.41.2
- appVersion：接線面板依參考圖重排，桌上桌下、直角接線、獨立與總開關外觀。

## v6.0.0-preview.5.41.1
- appVersion：視覺化接線、實際電盒插孔、延長線線色。

## v6.0.0-preview.5.41
- appVersion 更新；六種桌面用品 GLB 化，紙箱保留活動節點；近距離資源接入，簡化資源待通用 LOD 接管。

## v6.0.0-preview.5.40
- appVersion 更新；預建三種模型 LOD，椅子優先使用預建資源，保留 runtime 備援。

## v6.0.0-preview.5.39
- 共用 GLB 資源載入、LOD fallback 與選級基礎；appVersion 更新。

## v6.0.0-preview.5.38.5
- appVersion 更新；三種隔板共用120mm上下留白；凸點依板面厚度定位並更新實例包圍盒；電盒不變。

## v6.0.0-preview.5.38.4
- appVersion 更新；電盒深度100mm、高度105mm不變、水平頂面；插座及接線同步移動；凸點上下留白160mm、突出深度調整。

## v6.0.0-preview.5.38.3
- 隔板凸點依板型分布、上下對稱留白、共用微凸斜邊幾何；appVersion 更新。

## v6.0.0-preview.5.38.2
- 隔板凸點每排短4、長16、背25；上下各兩排、雙面實例化；修正飾條端蓋重疊及桌板前緣。appVersion 更新。

## v6.0.0-preview.5.38.1
- 桌板拼接縫 1mm、側桌邊緣微縮；下隔板頂面與桌面分離，保留批次渲染。appVersion 更新。

## v6.0.0-preview.5.38
- GLB 資源及效能規範、建置驗證與 metrics；保留 P5.37 runtime，appVersion 更新。

## v6.0.0-preview.5.37
- 固定桌體同材質箱形零件採渲染期 InstancedMesh，遠距離省略裝飾點；保留原始物件與透明玻璃。appVersion 更新。

## v6.0.0-preview.5.36.1
- 保留部署版 chair/model.js，供執行期 LOD 使用。

## v6.0.0-preview.5.36
- 辦公椅中遠距離共享低多邊形材質批次代理，保留頭枕、座高及原始互動；新增 chairMedium、chairFar、chairSavedMeshes、chairSavedTriangles。appVersion 更新。

## v6.0.0-preview.5.35
- 遠距離三層櫃單一渲染代理，24/32px 遲滯；近距離及開啟抽屜保留原模型。新增代理與節省 Mesh 診斷。尚未實作遮擋剔除。

## v6.0.0-preview.5.34
- 通用家具投影 LOD：依相機深度及 zoom 調整，遠距細節門檻 6px、中距 3px；轉場期間其他樓層也更新。靜態外樓層家具群組視錐剔除，保留陰影投射群組，渲染後恢復可見性。新增 culledRoots、culledMeshes、shadowProtected 診斷。appVersion 更新。

## v6.0.0-preview.5.33.2
- 跨樓層重建保留上一代 coverage 材質及其 Shader Program 引用，待新場景完成轉場並渲染後釋放；不共用已失效材質。新增保留／釋放診斷。完整重建暫保留。appVersion 更新。

## v6.0.0-preview.5.33.1
- 跨樓層同步後仍啟動外觀／全景轉場；單幀動畫進度最多 120ms，保留 600ms 目標。新增樓層同步、重建原因及轉場幀數診斷。完整重建及資源釋放暫保留，避免引用已釋放材質。 appVersion 更新。

## v6.0.0-preview.5.33
- 場景衍生 Shader 候選分批提交、日夜 HDR target、實際渲染 Program 增量診斷；轉場採首幀提交後的實際時間，物理 dt 不變。appVersion 更新。

## v6.0.0-preview.5.32
- 轉場材質閒置分批預熱，新增效能診斷事件及陰影統計；保留原動畫。 appVersion 更新。

## v6.0.0-preview.5.31
- 修正 Dither Fade GLSL 變數衝突；轉場材質與深度材質跨轉場共用，場景重建前釋放。保留原鏡頭與動畫。appVersion 更新。

## v6.0.0-preview.5.30
- 四種觀看模式改為單選；重複點擊目標模式不重設鏡頭或中斷轉場；保留演示退出與 resume 操作。appVersion 更新。

## v6.0.0-preview.5.29
- 建築轉場使用像素覆蓋遮罩，包含自訂 Shader 外牆、木飾條、屋頂及陰影深度材質；保留 P5.28 鏡頭與 600ms。appVersion 更新。

## v6.0.0-preview.5.28
- 同樓層外觀與全景改由鏡頭控制器插值定位點，避免雙重 reset；跨樓層待同步仍沿用原流程。

## v6.0.0-preview.5.26
- 初次建模按實際完成的結構、家具、樓層及首次渲染計數；未知工作量採不定進度。固定載入框尺寸，appVersion 更新。

## v6.0.0-preview.5.24
- 首頁排序改用自適應相連單選元件，依容器寬度切換文字、圖示及更多選項，記住排序偏好。
- 載入進度維持實際階段觸發的估計百分比；appVersion 隨版本更新。

## v6.0.0-preview.5.23
- 首頁檔案匯入圖示、單檔拖曳匯入、共用捲軸及彩蛋靜態圖對位。

## v6.0.0-preview.5.21
- 平面配置左右面板共用細版、半透明藍灰色捲軸及透明軌道。

## v6.0.0-preview.5.20
- 載入辦公室 Dialog 依參考圖精簡字級與間距；28px 彩色大樓、16px 標題、13px 說明與百分比、8px 青藍圓角進度條。

## v6.0.0-preview.5.19
- 大樓設定獨立 540px 版型、34px 輸入框與逐列樓層對照；跨樓層設施工具反白、互斥、拖曳預覽及 ESC 取消。

## v6.0.0-preview.5.18
- 首頁彩蛋先準備 GLB；快速樓層反白；大樓設定移至樓層 Dialog，套用前確認編號對照。

## v6.0.0-preview.5.17

- 樓層卡片字級、複製來源、共用輸入框與焦點；移除重複管理入口；樓層縮圖浮水印與首頁封面樓層標示。

## v6.0.0-preview.5.16

- 配置器左上樓層名稱原地編輯、固定樓層色塊、精簡樓層卡片；恢復管理樓層新增／複製入口；統一色碼、透明度軌道、首頁卡片及選單樣式；逐樓層縮圖快取。

## v6.0.0-preview.5.15

- 恢復首頁 Logo 按需互動；樓層選擇、命名及新增／複製 Dialog 模組化與 RWD。

## v6.0.0-preview.5.14
- 手機搜尋排序同列、卡片左對齊及右上選單、底部透明版本資訊；選單 Hover 與刪除警示修正；appVersion 更新。

## v6.0.0-preview.5.13
- 首頁卡片選單：單一白色容器、靠左線條圖示、危險操作分隔、柔和焦點、外部點擊及 ESC 關閉；appVersion 更新。

## v6.0.0-preview.5.12
- 首頁雙欄共用 1440px 置中容器，白色側欄與暖米色背景區分；保留卡片及手機版排版；appVersion 更新。

## v6.0.0-preview.5.11
- 首頁立體縮圖：返回首頁時使用現有場景離屏拍攝目前樓層，儲存靜態 WebP；五張大樓圖示以可見 alpha 邊界重新裁切。P5.10 Resize/LOD 報告驗證通過（本次場景較小）。 appVersion 更新。

## v6.0.0-preview.5.10
- 首頁響應式卡片、搜尋排序、靜態平面縮圖、載入階段進度、圖示裁切、LOD 強制高細節限制及錄製識別；appVersion 更新。

## v6.0.0-preview.5.9
- Resize 期間暫停場景與 LOD 更新，150ms 靜止後合併尺寸更新；效能錄製事件及 appVersion 統一。

## v6.0.0-preview.5.8
- 版本 Dialog 圖示、選單寬度與無框樣式；共用場景暫停與延後 resize；地材預覽獨立。appVersion 更新。

## v6.0.0-preview.5.7
- 白天背景上方藍天漸層；首頁版本資訊獨立雙欄 Dialog、Markdown 渲染及任務矩陣。appVersion 更新。

## v6.0.0-preview.5.6
- 地材設計器、樓層自訂地材庫、平面與 Shader 地材配色；appVersion 更新。
- 捲軸及區域標籤調整；瀏覽器驗收待確認。

## v6.0.0-preview.5.4
- Stable sidebar, palette hex and presets, fold controls, shape icons; ceiling grid opacity separated from watermark.
- appVersion updated to v6.0.0-preview.5.4.

## v6.0.0-preview.5.3

- appVersion 更新；地材/空間配置改名、配色入口拆分、地材清單、家具點擊放置預覽、板面獨立顯示設定與尺寸/輔助線。瀏覽器驗收待確認。

## v6.0.0-preview.5.2

地面面板排版、平面方向單選、區域圖示、樓地板說明及浮水印。

## v6.0.0-preview.5.1

- 區域畫布點選切換，已選區域可拖曳；修正 structuredClone 接收者綁定錯誤。appVersion 更新。

## v6.0.0-preview.5

- 辦公椅 GLB 幾何與 UV、命名節點、座高/頭枕/腳輪 behavior/state 分離；保留原材質 runtime 適配，新增座位及接近 Anchor，人物坐下尚未實作。appVersion 更新。

## v6.0.0-preview.4.4

- 上隔板白色圓弧端蓋與中央連接柱分離，頂部齊平，接合端內縮；保留玻璃與綠板高度。appVersion 更新。

## v6.0.0-preview.4.3

- 下擋板 T 字接合增加共用中央連接柱及螺絲，三端蓋內縮，分離後恢復。

## v6.0.0-preview.4.2

- 側擋板統一一體式白色圓弧端蓋、頂框與螺絲；共用腳座內縮，移除獨立圓柱。appVersion 更新。

## v6.0.0-preview.4.1

- 相鄰辦公桌共用下隔板與圓弧支撐柱，隱藏重複桌腳；移開恢復。appVersion 更新。

## v6.0.0-preview.4

- 三層櫃 GLB、獨立抽屜 behavior/state；主場景點擊與拖曳事件分流。
- GLB 內容 Hash URL、HTTP immutable/ETag；appVersion 更新。

## v6.0.0-preview.3

- 直立文件分類架（fileSorter）首次遷移 GLB；保留原尺寸、材質及座位配件操作。
- appVersion 更新；配置 schema 不變。其他模型仍 Legacy。
- 建置快取與部署同目錄 GLB；靜態子集載入器共用模板。

## v6.0.0-preview.2

- appVersion 更新；Node HTTP server、BAT、來源 ZIP 不含 site。
- 靜態 GLB 子集 exporter、顯式依賴 Hash、增量快取；尚無正式模型遷移。

## v6.0.0-preview.1

- appVersion 升級 v6.0.0-preview.1；配置 schema 不變。
- 主場景、外觀樓層及主人物建立接入 ObjectManager；保留原工廠與互動，尚無 GLB 遷移。
- 新增模型註冊清單與自動生成 MODEL_STATUS.md；區分架構、來源、互動能力及驗證狀態。
- 外部模型保留原始素材；Anchor、跨物件互動與骨架適配列入規範，尚未實作。

## Preview 8 fix 63.2.90

- appVersion 63.2.90：原始碼與 site 分離；新增建置、測試、模型與效能規範。既有模型與編輯器執行邏輯維持不變。

## Preview 8 fix 63.2.89

- 地面編輯器註冊與生命週期；地面區域及舊版地磚筆刷操作移入 GroundEditor。保留 appVersion 與配置格式。

## Preview 8 fix 63.2.88

- 天花板編輯器註冊與生命週期；其他面板維持原架構。保留 appVersion 與配置格式。

## Preview 8 fix 63.2.87

- 第一階段編輯器重構：區域、地面、天花板區域、冷氣／照明共用迴路面板。
- 保留原始 appVersion 匯出格式及配置資料結構。

## Preview 8 fix 63.2.86

- 冷氣迴路、面板、紙條動畫及天花板圖示。
- 照明面板排列及填滿設定。

## Preview 8 fix 63.2.85

- 天花板元件按鈕移除重複文字符號，圓形出風口更名冷氣口。
- 冷氣迴路尚未實作。

## Preview 8 fix 63.2.84
- 27 吋螢幕、底座、桌下插座配置、擋板凸點、座位預覽抽屜互動。

## Preview 8 fix 63.2.83

- 延伸隔板補齊桌面以下白色擋板、立框及外端支撐腳，沿用原隔板尺寸與共用規則。

## Preview 8 fix 63.2.82

- 座位細部新增延伸隔板，預設關閉；相鄰延伸隔板去重及白色連接柱。

## Preview 8 fix 63.2.81

- 辦公桌隔板綠色淨高 29 cm、霧面玻璃淨高 19 cm，白框厚度維持 1.3 cm，側框同步延伸。

## Preview 8 fix 63.2.80

- appVersion 更新；一般版 FBX 腳掌蒙皮權重正規化，腳掌主導頂點強化足骨權重，保留腳踝過渡；Q 版與原生動畫不變。

## Preview 8 fix 63.2.79

- appVersion 更新；第三人稱左右鍵轉向，鏡頭保持世界角度；Q 版修正皮膚及五官材質，一般版降低反光。

## Preview 8 fix 63.2.77

- 外部 PNG 人物 UV 貼圖（由原始角色美術參考投影），男女輪廓分離；第三人稱固定目標半徑、牆面碰撞與平滑恢復。appVersion 更新。

## Preview 8 fix 63.2.76

- 共用人物幾何、UV 材質及貼圖；增加服裝、髮型及皮膚的程序式美術貼圖。
- 強化膝蓋彎曲與腳踝動作。appVersion 更新。

## Preview 8 fix 63.2.75

- appVersion 更新；男女低模辦公室人物、造型設定與保存、手肘膝蓋動畫。

## Preview 8 fix 63.2.73

- appVersion 更新；限制頁面溢出，保留面板內捲動；指標鎖定解除即進入鏡頭待機並恢復選單。

## Preview 8 fix 63.2.72

- appVersion 更新；日夜過渡羽化時間比例由 28% 擴大至 60%，自動模式同樣由下往上；移除主工具列背後日夜漸層遮罩。

## Preview 8 fix 63.2.69
- 日夜光照插值、緊湊子選單及第一人稱介面滑出。

## Preview 8 fix 63.2.68
- 半透明日夜選單、自動日夜、互斥視角及第三人稱示意人物。

## Preview 8 fix 63.2.67
- 預設雙擊前進奔跑，Shift 選配，支援停用、雙擊時間設定及 SVG 說明；appVersion 更新。

## Preview 8 fix 63.2.66
- 修正第一人稱 Shift 狀態同步、失焦與指標鎖定切換清除輸入；效能監測以人物水平位移判定移動。appVersion 更新。

## Preview 8 fix 63.2.65
- 家具投影尺寸細節剔除、LOD 統計、Shift 奔跑與跑步起伏設定、監測捲軸。appVersion 更新。

## Preview 8 fix 63.2.64
- 效能錄製、每秒歷程、逐幀 CPU 提交統計、視角/樓層/日夜事件與 JSON 匯出；appVersion 更新。

## Preview 8 fix 63.2.62
- 以 63.2.60 為基礎，新增每秒更新的效能監測，關閉時不遍歷場景。appVersion 更新。

## Preview 8 fix 63.2.60
- 支援平行 Shader 編譯時，在閒置階段預先提交場景材質編譯；保留 Shader 錯誤檢查。
- 固定天花板、樓層結構及外觀樓層模型快取局部矩陣，互動物件保持原有更新方式。
- 保留按需渲染；快取效能資訊 DOM。appVersion 更新。

## Preview 8 fix 63.2.59
- 主場景按需渲染：靜止時跳過 WebGL 與夜景 bloom，保留鏡頭及物件動畫更新。
- 快取有 tick 的家具物件；照明、區域、樓層及視窗變更觸發渲染。
- appVersion 更新。

## Preview 8 fix 63.2.58
- 正常與緊急照明獨立控制，全亮／全滅反白同步；未分配緊急燈預設關閉。
- appVersion 更新。

## Preview 8 fix 63.2.57
- 白天／晚上併入視角工具群組，等寬等距，不新增外框。
- 樓層全亮／全滅改為小字、圖示、半透明相連按鈕。

## Preview 8 fix 63.2.56
- 其他迴路燈具預設鎖定、淡化；圈選略過並提示。
- 可主動允許共用燈具，任一所屬迴路開啟即亮；相容舊版單一迴路資料。

## Preview 8 fix 63.2.55
- 照明面板清單改為各自展開設定；直接拖拉安裝、點選燈具切換關聯。
- 面板及按鍵各自移除，組數純文字單選。

## Preview 8 fix 63.2.53
- 天花板工具分類收合、統一格線尺寸欄位。
- 右側照明依面板分組；刪除牆壁與面板使用共用確認視窗。

## Preview 8 fix 63.2.52
- 獨立照明配置圖層及牆面開關。

## Preview 8 fix 63.2.51
- 各樓層照明迴路、命名、燈具分配及牆面開關；appVersion 更新。

## Preview 8 fix 63.2.50
- 大樓外觀顯示所有已配置樓層的實際模型，未配置樓層維持預設外觀。
- 套用後重建場景及樓層清單，更新 appVersion。

## Preview 8 fix 63.2.49
- 確認新增或覆寫樓層後才開啟配置器；取消返回樓層選擇。
- 獨立樓層 Dialog 按鈕尺寸、標題圖示、水平溢出與半透明樣式修正。

## Preview 8 fix 63.2.48
- 新增與覆寫樓層、非連續樓層、半透明選擇視窗。

## Preview 8 fix 63.2.47
- Restore region map icon and align close button.
- Open region panel on floor click; default fill on; switch to overview when selecting a region.

## Preview 8 fix 63.2.46

- appVersion 更新；主畫面陰影移除、半透明樓層與區域面板、未配置樓層停用。
- 新增相鄰樓層可選擇複製來源及板面。

## Preview 8 fix 63.2.45
- 樓層與區域選單半透明背景、亮藍選取底色、縮小字級及同色指向箭頭。

## Preview 8 fix 63.2.44
- 區域側面板、Switch、設定反白、區域拖拉及虛線標籤。

## Preview 8 fix 63.2.43
- 修正設定導覽、樓層卡片尺寸、右側間距；區域專用工具與共用配色分離。

## Preview 8 fix 63.2.38
- 淡化平面配置地面浮水印：地毯及區域底色 22%，舊版地磚及入口地磚 28%，格線 55%；保留裁切及地面配置。

## Preview 8 fix 63.2.36
- 補繪舊版門口自動地磚範圍，平面及地面配置共用，依 3D 格線原點對齊。

## Preview 8 fix 63.2.35
- 平面浮水印材質與格線分離透明度；舊版地磚補繪格線。

## Preview 8 fix 63.2.34
- 平面配置以 32% 不透明度顯示已鋪設地面，保留格線及區域裁切，僅供定位，不改變編輯操作。

## Preview 8 fix 63.2.31
- 天花板依牆、窗、門、柱實際輪廓裁切及標紅；保留格線基準及手動配置。

## Preview 8 fix 63.2.30
- 天花板配置器與 3D 共用室內裁切格線；保留邊界部分格，隱藏室外，手動配置依剩餘尺寸縮放。

## Preview 8 fix 63.2.29
- appVersion 63.2.29：天花板格線 10–120 cm；未配置格子一律空白，擴張不再自動新增元件；小格元件縮放。

## Preview 8 fix 63.2.28
- appVersion 63.2.28：霧面玻璃上方與會議室門共用材質定義；下方 50 cm 透明玻璃及其他結構不變。

## Preview 8 fix 63.2.27
- appVersion 63.2.27：獨立霧面玻璃上方維持乳白不透視，下方 50 cm 恢復原透明材質；保留方向鍵微調修正。

## Preview 8 fix 63.2.26
- 平面配置方向鍵微調移除誤用的拖曳事件，畫布可取得鍵盤焦點。
- 獨立霧面玻璃上下區域改為不透視的中性乳白色，會議室門不變。

## Preview 8 fix 63.2.25
- appVersion 63.2.25：會議室門乳白不透視玻璃、嵌入細邊、單面門牌及門框止口。

## Preview 8 fix 63.2.24

- 會議室門板四邊白框預設 20 cm，固定細框 4 cm；門板凹入預設 4 cm，可設定。

## Preview 8 fix 63.2.23
- 會議室門新增可設定白色門框，預設 20 cm，門片與開門弧線依淨寬調整。

## Preview 8 fix 63.2.22
- appVersion 63.2.22：配置模式持續反白，天花板配置格線依日夜獨立顯示；不改 3D 材質。

## Preview 8 fix 63.2.21
- appVersion 63.2.21：白天天花板獨立灰白板面與較暗骨架，白天開關燈分別補光；夜間及其他室內材質不變。

## Preview 8 fix 63.2.20
- appVersion 63.2.20：一般天花板淺水泥灰受光、桌椅朝上表面補光，地毯微幅提亮；窗簾與燈具保留，不增加霧氣或光源。

## Preview 8 fix 63.2.19

- appVersion 63.2.19：天花板受光材質、燈具發光面與依燈位生成的局部補光貼圖；保留外部光源。

## Preview 8 fix 63.2.17

- appVersion 63.2.17：預設觀看模式改為相連單選按鈕，保留原有儲存與取消行為。

## Preview 8 fix 63.2.16

- appVersion 63.2.16：預設大樓外觀；設定可選全景或上次觀看模式，使用 localStorage 儲存，沿用各模式預設視角。

## Preview 8 fix 63.2.15

- appVersion 63.2.15：設定內新增全景、大樓外觀獨立預設視角；localStorage 即時儲存環繞參數，重設及雙擊控制旋鈕套用，恢復原始預設可清除。

## Preview 8 fix 63.2.14

- appVersion 63.2.14：大樓外觀近水平樓層視角、偏左構圖、右鍵及雙指平移；全景維持原本視角。

## Preview 8 fix 63.2.13

- appVersion 63.2.13：夜間椅腳 Matcap 亮度與照明同步；落地窗結構框內外分離補光。

## Preview 8 fix 63.2.12

- appVersion 63.2.12：固定夜間全域環境光；室內材質獨立補光，地板獨立亮度，夜間室外不接收室內方向光陰影。

## Preview 8 fix 63.2.11

- appVersion 63.2.11：夜間室內色偏修正，保留天空及玻璃反射。

## Preview 8 fix 63.2.10

- appVersion 63.2.10：白天樓層導航獨立配色，夜間與場景不變。

## Preview 8 fix 63.2.9

- 遠景夜間窗戶網格減半，窗戶寬高加倍，亮燈約 20%，恢復原亮度與暖色；選單沿用 63.2.7。保留建築隨機序列及白天背景。

## Preview 8 fix 63.2.7

- appVersion 63.2.7：外牆外側使用低調藍灰色材質，室內牆色不變；主選單改半透明圓角 hover、短底線及平滑過渡，保留背景與未配置樓層關燈效果。

## Preview 8 fix 63.2.6

- appVersion 63.2.6：未配置樓層夜間窗戶一律不開燈，保留低對比窗簾、白天配色及城市背景。

## Preview 8 fix 63.2.5

- appVersion 63.2.5：未配置樓層夜間亮燈窗簾沿用窗戶基色，僅降低 4% 線性色值；保留白天、亮暗分布及背景。

## Preview 8 fix 63.2.4

- appVersion 63.2.4：未配置樓層亮燈窗改均勻暖白色，保留窗簾、窗框及亮暗分布；移除窗內垂直與水平光斑，不改城市背景或全域 Bloom。

## Preview 8 fix 63.2.3

- appVersion 63.2.3：移除天花板額外暖黃點光源，燈板改中性白光及低強度 HDR；沿用既有均勻環境照明，不改室外背景、全域 Bloom 或天花板裁切。

## Preview 8 fix 63.2.2

- appVersion 63.2.2：天花板依有效樓層輪廓裁切，邊界不足整格改為裁切面板，不生成設備；保留背景與日夜主題。

## Preview 8 fix 63.2.1

- appVersion 63.2.1：五種 2D 配置畫布與座位預覽背景支援夜間主題；保留材質設定及主場景背景。

## Preview 8 fix 63.2

- appVersion 63.2：集中日夜 UI 色票、座位細部、樓層狀態及手機 HUD；保留 63.1 場景。

## Preview 8 fix 63.1

- appVersion 63.1：外牆暖色程序化窗光、側光、基地廣場及街區填充。

## Preview 8 fix 63
- HDR 夜間泛光、暖色燈具、遠景窗光縮小、ACES 曝光。appVersion 更新。

## Preview 8 fix 62.3

- appVersion 62.3：統一日夜按鈕，程序天空與 PMREM、50 棟城市建築、噪點材質與霧色。

## Preview 8 fix 62.2
- 地毯與樓板分離、調整全景相機深度精度；主選單直線指示、圖示尺寸與日夜膠囊。appVersion 更新。

## Preview 8 fix 62.1
- 新增實體城市近景、日夜霧化、HUD 對比與完整樓層導航。appVersion 更新。

## Preview 8 fix 62
- 主選單透明化、照明圖示、日夜介面配色統一。appVersion 更新。

## Preview 8 fix 61.3
- 輕鋼架烤漆金屬材質及斜角柔和反光；全部清空後新格維持空白。appVersion 更新。

## Preview 8 fix 61.2
- 天花板輕鋼架預設淺灰白，可自訂及恢復預設，各樓層獨立保存。appVersion 更新。

## Preview 8 fix 61.1
- 天花板格線尺寸獨立設定，新建配置 64 cm；舊配置保留原尺寸。appVersion 更新。
- 整格燈具與出風口跟隨格線；增加實體格線。

## Preview 8 fix 61

- 天花板獨立格線對齊、九宮格定位、拖曳及微調、重置；appVersion 更新。

## Preview 8 fix 60
- 會議室玻璃門與編號、日夜工具、樓層線圖、初步夜間照明及城市窗光。

## Preview 8 fix 59

- 預設樓層從 1F 起算，取消額外六層；未配置樓層深灰藍玻璃及低對比日夜捲簾，appVersion 更新。

## Preview 8 fix 58

- 全景保留目前樓層結構及木飾條，不加入補牆或屋頂。夜間未配置樓層窗簾、窗框及玻璃降低亮度；appVersion 更新。

## Preview 8 fix 57

- 右下預設視角；統一樓板飾條背板及未配置樓層全高窗面，固定種子分組捲簾；appVersion 更新。

## Preview 8 fix 56

- 舊城市基座改為六個完整的 3.2 m 樓層，統一樓板與木飾條座標，不再疊加舊 2.48 m 基座。
- 未配置樓層保留參考樓層的有效輪廓；最高屋頂飾條使用完整外圍並加背板。
- appVersion 更新至 56。

## Preview 8 fix 55

- 屋頂外側木飾條沿用原有木條尺寸與間距，向上增加至女兒牆壓頂；一般樓層不變。
- appVersion 更新至 55。

## Preview 8 fix 53

- 大樓外觀從下方觀看保留基座；目前樓層補齊外牆缺口及頂部封板。
- 新增首個實際配置樓層及總樓層設定，未配置樓層沿用鄰近輪廓。
- appVersion 更新；其他樓層室內與照明情境仍待實作。

## Preview 8 fix 52

- 夜間屋頂、女兒牆、壓頂及電梯井使用暗色材質。
- 大樓外觀保留目前樓層室內及原有窗戶，外側飾條不再附帶不透明玻璃。
- appVersion 更新；其他樓層室內及照明情境仍待實作。

# Stage 01 預覽
- 建立模組化入口、Three.js 載入、GPU 地毯、天花板、雙鏡頭控制與效能面板。
- 尚未完成瀏覽器驗證；未附離線 Three.js；尚無家具。

## Stage 02 Preview
- 新增 26 座鏡像辦公桌、隔板、櫃體、筆電、紙張與識別證簡化模型。
- 新增抽屜及線孔蓋點擊操作、原始排列與相鄰隔板。
- 採用使用者提供的 start.bat（8864）。
- 待瀏覽器驗證及補足互動。

## Stage 03 preview
- 修正漫遊水平轉向；加入配置器、儲存及匯入匯出、通用相鄰隔板。
- 保留使用者 start.bat；未進行瀏覽器驗收。

## Stage 04 preview
- 修正漫遊鍵盤、跳躍及地毯遠裁切；全景地毯依配置外框淡出。
- 加入初步設備模型及配置器支援；完整互動仍待移植。

## Stage 05 preview
- 第一／第三人稱切換、滑鼠鎖定即時轉向、中央準星、簡化角色、全景自動環繞及距離剔除。尚未完成完整互動及瀏覽器驗收。

## Stage 05 驗收修正版 01
- 鏡頭時間來源、鍵盤、待機、靈敏度、走路起伏；移除人物。

## Review02
更新視角圖示、地面箭頭、跟隨高度、身高、ESC 與基礎碰撞。

- Review 03：新增邊界模型、JSON edges、鍵盤捕獲及靈敏度預設調整。

### Stage 05 Review 04
邊界選取、拖曳、旋轉、複製、刪除、牆壁端點調整及端點吸附；舊配置補上邊界 ID。相鄰同向窗框去重。尚待瀏覽器驗證。

- Review 05：單扇落地窗 0.9 m；鍵盤實體鍵獨立記錄及 canvas 聚焦。


### Stage 05 Review 06
落地窗預設 1 m，兩端可伸縮（沿用 0.1–20 m 編輯限制），每 1 m 分片，尾片保留剩餘長度；每片獨立捲簾，平面圖顯示分割線。既有窗組總長度不變。

Review 07: camera-relative lateral direction, keyboard navigation in overview, segmented boundary tools, Delete shortcut. Browser acceptance pending.


## Stage 05 Review 08
- 初始化先讀取 IndexedDB 配置，再建立場景及顯示第一幀。
- 鍵盤移動不依賴 Pointer Lock；非同步解鎖不再自動觸發待機，ESC 明確切換。FPS 面板新增按鍵、移動狀態與座標。
- 出生點碰撞時搜尋附近可用位置。
- 漫遊可視距離 5–30 m，預設 10 m，霧化 +3 m、剔除 +5 m，LocalStorage 記憶。
- 尚待實際瀏覽器操作驗證；設備完整移植與區塊地圖仍待完成。

### Review 09
新增天花板配置圖層、浮水印、四種天花板模型、牆色與日夜背景、上帝視角邊界顯示及鍵盤診斷。地毯暫按矩形地圖裁切；不規則區塊、完整室外環景、風扇動畫與實機鍵盤驗證待完成。

### Stage 05 Review 10
- Icon toolbar, independent laptop on stand, ceiling auto/clear/reset with undo; keyboard raw event monitoring and pointer lock deferred until canvas click. Browser interaction verification pending.

### Review 11
柱子（邊界物件）、長寬及牆色、圓形出風口、偵煙器、緊急照明、風扇網罩、第三人稱箭頭及 IME 提示。尚未瀏覽器驗證；風扇動畫待補。

## Review 12 預覽
部分實作：柱子拖曳、配色、窗外色板、全選、矩形地板、座位子物件、簡化椅子。未完成項目見 README。

- Review 12 第二次預覽：地毯交錯、窗框內縮、多選框選、物件拖曳。

### Review 12 preview 3
座位細部改為獨立 Three.js 視窗，分層與拖曳；主場景共用逐步 AABB 碰撞。尚未完成旋轉碰撞、桌面支撐限制、操作位置持久化及不規則地板。未經瀏覽器驗證。

## Review 12 Preview 4
逐格地板 floorCells（原始 4×3，3.375×3.1667m），地毯與天花板依區塊裁切；座位可移除及恢復各一個椅子、筆電、櫃子；牆窗側別目前僅平面淡化，未實作實際裁切。尚未瀏覽器驗證，多個同類座位物件及邊界漸隱待完成。

## Review 12 Preview 5
- 平面圖附屬物件提示依 hidden 狀態更新；座位細部藍色選取框與 ±15° 旋轉。
- 碰撞依移動部件與障礙部件配對，禁止新增或加深重疊；旋轉分步檢查。扶手頂部 0.6625m，桌底 0.67m。
- 尚未實際瀏覽器驗證；旋轉環、精確曲面碰撞與紅色碰撞提示待完成。


## Review 12 Preview 6
- 地板顯示偏好：預設漸隱、可切換裁切，LocalStorage。外側遮罩依有限牆窗線段。
- 座位細部旋轉環、角度滑桿、Shift 吸附；沿用碰撞檢查。
- 筆電轉軸 0–150°、預設 105°，座位配置儲存 lidAngle。
- 主桌 60 mm 圓形實體穿線孔、可旋轉缺口孔蓋。
- 尚未完成孔蓋取下、開合碰撞、座位細部獨立 Undo、瀏覽器驗證；供電設備與線材留待後續。


### Preview 6 修正 1
有效地板區域優先保留地毯；牆窗外側遮罩僅作用於視覺延伸區域，避免室內地毯被反向裁切。保留有／無邊界設定。格內室外裁切仍待完整區域判定。

### Preview 6 Fix 2
地毯漸隱以最近有效地板點為基準；僅在向外延伸路徑實際穿越有限長度的外牆或窗戶時裁切，避免無限延伸遮罩切掉其他開放邊界。室內地板優先保留。


### Preview 6 Fix 3
落地窗使用 floorSide 作為室外方向；旋轉、鏡像、內外翻轉、窗簾及地毯遮罩共用方向，平面藍箭頭指向室內。保留舊配置預設方向。

## Review 12 Preview 7
新增 seat-accessories.js：兩款延長線、24/32 吋螢幕、滑鼠、三款鍵盤。新增設備以 parts 內獨立 ID 記錄 kind、surface、位置及角度。延長線新增時選擇桌上或桌下。既有椅子、筆電、三層櫃仍採單一欄位。待 Preview 8 實作插拔、供電及動態走線；待完善桌面支撐限制、跨高度拖曳、設備初始位置避碰及瀏覽器驗證。

### Preview 7 Fix 1
配置驗證共用 accessoryTypes，保留附屬設備 ID、kind、surface、位置、角度及 hidden；舊設備與筆電開合角度相容。新增配置驗證及 JSON round-trip 回歸測試。

### Preview 7 Fix 2
落地窗新增獨立 keepFloor 設定，預設室外無地板；平面及地毯共用 cutsFloor。裁切採有限牆窗投影，包含有效地板格。陽台尚未實作；人物通行與天花板仍依原格。

### Preview 7 Fix 3
新增 floor-corners.js：相接且朝外的垂直牆窗轉角，補裁 4m 漸隱範圍內的外側象限；保留地板窗不參與。端點容差 6cm，尚非完整室內外多邊形運算。新增四方向及開放邊界回歸測試，未驗證瀏覽器渲染。

### Preview 7 Fix 4
牆窗端點接合以綠色控制點提示；整段拖曳吸附維持 28 cm，排除柱子虛擬端點。地毯直線遮罩延長 6.5 cm，轉角遮罩重疊 5 mm，避免容差縫隙。尚未瀏覽器驗證，未合併窗框。

### Preview 7 Fix 5
落地窗分片起始端 min/max/center，平面與模型共用分片，舊縱向窗保留原模型方向。轉角遮罩增加重疊，實際渲染待驗證。

### Preview 7 Fix 6
落地窗分片起始端改為相連式按鈕；平面選取窗戶時顯示，依軸向更新文字與選取狀態，透過 change() 記錄變更並重繪。


### Preview 7 Fix 7
平面格線與地毯共用 config.carpetTile（0.5 m）及 carpetOrigin（-7.5, -4）；擴充地板不改變格線原點。天花板 tile 維持 2/3 m，家具與地板擴充尺寸不變。

## Review 12 Preview 8

- 兩款四組三孔延長線可在桌上和桌下切換，新增插拔、占用、總開關及獨立開關。
- 加入筆電電源線與變壓器、24／32 吋螢幕電源和 HDMI、供電及訊號顯示，以及穿線孔與桌下線槽走線。
- 接線隨設備移動、旋轉及換層更新，移除設備釋放連線。整桌複製保有同桌接線。
- IndexedDB 與 JSON 支援同座位線路，延續 schemaVersion 1。ZIP 附固定版本 Three.js。Fix 7 地毯格線與 start.bat 沿用。

### Preview 8 Fix 1

Preview 8 Fix 1：桌下固定插座移至桌後踢腳板，插座中心離地 10 cm。延長線依新端點走線，座位細部「桌下」檢視也顯示踢腳板插座。

### Preview 8 Fix 2

踢腳板插座改為左側上下兩個扁孔、右側接地孔，電源插頭同步轉向。

### Preview 8 Fix 3

移除桌下灰色線槽模型。圓形穿線孔、桌後踢腳板插座及動態接線保留。

### Preview 8 Fix 4

- 新增可放置、拉伸、旋轉及翻轉的雙扇大門，預設寬度 2 m。
- 落地窗改為透明玻璃，移除藍色底板。

### Preview 8 Fix 5

大門門扇框厚 10 公分、固定外框深 16 公分，玻璃嵌在門框內，雙側把手按新厚度調整。

### Preview 8 Fix 6

大門鉸鏈往門洞內縮並移到開門側。門扇和把手在直角牆交接處留有空間，平面圖依實際鉸鏈位置繪製開門弧線。

### Preview 8 Fix 7

補齊已吸附的直角牆外角，牆體頂面、外側與碰撞範圍在接點連續。

### Preview 8 Fix 8

上帝視角可繞到地面下方仰視。地毯只從上方顯示，從下方可查看桌底。第三人稱鏡頭可抬頭或低頭，方向箭頭略高於地毯並保留場景遮擋。

### Preview 8 Fix 9

提高室內補光，加入牆面、家具與地毯的柔邊陰影。門框上方補齊至天花板的同色牆面。

### Preview 8 Fix 10

左右桌型的桌腳改為上窄下寬的灰色圓形腳座。

### Preview 8 Fix 11

依正面、側面和背面三張照片重建辦公椅。加入深藍弧形網背、圓角座墊、白色背框與弧形腰托、獨立頭枕支架、斜扶手及五爪雙輪底座。

### Preview 8 Fix 12

桌腳圓形腳座改為黑色，直徑由 7 公分縮為 6 公分。

### Preview 8 Fix 13

- 修正椅背接縫與椅身下半部的零件交疊，重做銀色支腳及可轉向、可滾動的腳輪。
- 重排場景工具列與辦公室配置器，平面圖新增縮放與平移。
- 以 Fuji Xerox ApeosPort-V C3376 的機身比例及照片細節取代初期簡化影印機模型。

### Preview 8 Fix 14

重排座位細部視窗並移除粗黑外框。新增可通行的門外雙色地磚，支援獨立配色及每道門的延伸深度。

### Preview 8 Fix 15

新增延長線插座對接圖，電源、HDMI 與開關分區。螢幕與輸入設備各自分組，新增直立、升降、支臂及兩款文件收納。

### Preview 8 Fix 16

門外預設地磚改為單色。新增 25 公分格線的範圍填色，支援全格、兩種對角切法、實木、兩個地磚色和還原底面。

### Preview 8 Fix 17

地面鋪設新增水平半格、垂直半格及 12.5 公分小方格，舊版對角鋪設可直接載入。

### Preview 8 Fix 18

新增城市、山景、公園及海景四種背景，支援日夜與獨立的無邊界地板設定。

### Preview 8 Fix 19

移除公園與海景選項。城市改為高樓窗景，降低樓群密度，所有屋頂位於室內視線下方，並加入街道及綠地。靠近落地窗才顯現。

### Preview 8 Fix 20

城市窗景在窗邊更早顯現，遠處街道、綠地和低樓在往窗外稍微下看時更清楚。第三人稱也會依角色位置判斷距離。巡覽按鈕回到視角工具列。

### Preview 8 Fix 21

修正上帝視角城市背景全空的問題，顯示較淡的低樓、街道與綠地。調整樓群分布，辦公室留在畫面主體。

### Preview 8 Fix 22

移除視距霧並保留地板外緣漸隱。城市全景加上沿用目前地板範圍的樓身外牆。

### Preview 8 Fix 23

城市全景將樓身頂端接齊地板，無邊界地板在樓身外緣的延伸漸隱縮到 24 公分。

### Preview 8 Fix 24

上帝視角取消邊緣淡出，重做樓身玻璃帷幕與城市街廓。辦公椅新增可拆頭枕及氣壓升降，支援碰撞檢查與配置儲存。

### Preview 8 Fix 25

疏開城市街廓和周邊樓群，移除城市全景的灰白淡化。樓身接至街面並補上地面層，全景初始視角納入完整樓身。

### Preview 8 Fix 26

修正混載舊相機模組時出現 setOverviewBuilding is not a function 的啟動錯誤。入口、樣式及相關模組連結加入版本標記。

### Preview 8 Fix 27

行道樹改為接地的樹幹與多叢樹冠。樹形、高度及受光各有差異，地面保留樹影。包含 Fix 26 的 IIS 啟動相容修正。

### Preview 8 Fix 28

依照片重做樓身外觀，加入金棕色水平飾帶、深藍直立玻璃區與退縮立面，隨地板大小和外輪廓重建。

### Preview 8 Fix 29

依近照將樓身每層木色飾帶改成八根分開的橫向格柵，保留可看見後方玻璃的間隙，加入深色固定件與木色深淺。

### Preview 8 Fix 30

依近照整體重調樓身立面。外挑樓板和木色格柵形成連續水平帶，轉角格柵接合。縮短玻璃窗帶，加深中央退縮區。樓身隨地板輪廓伸縮。

### Preview 8 Fix 31

一樓改用退縮玻璃大廳、灰色石柱與深色簷底，增加入口門框及把手。樓上玻璃改用平滑一致的藍灰反射。

### Preview 8 Fix 32

新增可獨立編輯的樓層、可在平面圖拖出範圍的電梯井與樓梯間，以及 3D 樓層切換。大門開關加入鉸鏈動畫，牆角以柔和的明暗差呈現。原有單層配置、地毯與座位接線繼續支援。

重設與效能移入視角設定，加入右上角關閉及底部儲存、取消。3D 拍照移到主選單，可直接下載目前視角的 PNG。

## Preview 8 fix 33
- 獨立地毯定位座標、角落基準及公分偏移，平面與 3D 共用；樓地板格不變。
- 新增拼接牆、霧面玻璃（下方 50 cm 透明）、單扇會議室門、左右卡機及 0–2 個上方關閉式排氣扇外觀。
- 柱子使用程序式垂直牆紙紋路。新元件沿用端點吸附。
- 已執行 JS 語法及 Node 單元測試；未執行瀏覽器 WebGL 驗收。排氣扇為靜態外觀，門與卡機為同一配置元件。

## Preview 8 fix 34
- 五模式圖示、地毯拖曳與九宮格定位、地磚接縫偏移、平面選取方向鍵微調。
- 地磚偏移納入樓層配置驗證與 3D shader；保留舊配置預設值。

## Preview 8 fix 35
- 修正會議室門方向及平面弧線，新增走道側設定與方向測試。

## Preview 8 fix 36
- 新增 effectiveFootprint 與 footprintPerimeter，支援非整格裁切及消除內部共用邊。
- 下層帷幕、裝飾條與其他樓層輪廓採有效建築範圍。
- 硬邊模式下手動鋪設材質不再繞過外部裁切（保留既有入口地磚特例）。
- 新增有效輪廓測試；未執行瀏覽器渲染測試。

## Preview 8 fix 37
- 拼接牆、落地窗共用可自訂分片間距（10–500 cm，預設 100 cm），平面圖與 3D 使用相同分片算法，保留起始端及既有儲存欄位。平面圖輸入有效數值即更新。

## Preview 8 fix 38
- 新增專案首頁、基本範本、匯入與關閉專案流程；移除預設大型辦公室載入。
- 新增範本測試。

## Preview 8 fix 39
- 首頁卡片、L 型桌椅圖示、磁碟片存檔計數與多專案操作。存檔縮圖暫用共用桌椅圖示。

## Preview 8 fix 40
- 統一網站圖示；關閉專案改為返回首頁。
- 共用主題 Dialog 取代原生 confirm/prompt；加入未套用修改離開確認、刪除樓層及重置確認。
- JS 語法及既有 23 個 Node 測試腳本通過；瀏覽器互動待驗證。

## Preview 8 fix 41
- 存檔卡片整體 hover，三點選單獨立。
- 首頁依各存檔最底層有效樓地板與家具、門窗即時產生平面縮圖，不另存圖片。


## Preview 8 fix 42
- 存檔清單改用共用立體辦公樓圖示（56 × 56 px），不再即時繪製平面縮圖。
- 修正開啟存檔按鈕繼承全域固定高度造成的圖片溢出，保留整張卡片 hover 與獨立三點選單。
- 首頁主圖示、favicon、存檔資料不變。

## Preview 8 fix 43
- 首頁桌椅圖示改為獨立透明 3D 預覽，支援拖曳旋轉、慣性、雙擊復位及方向鍵。靜止不渲染，離開首頁釋放 WebGL；失敗時保留原圖。

## Preview 8 fix 44
- 建立辦公室改用共用 Dialog，輸入名稱及確認基本範本後才建立存檔；取消不修改資料。
- 移除首頁內嵌範本，限制縮圖尺寸，開啟建立視窗時停止首頁旋轉慣性。

## Preview 8 fix 45
- 首頁桌椅彩蛋最後一次操作後閒置 30 秒，自動沿最短路徑平滑復位（1.2 秒）；再次操作取消復位。Dialog 開啟暫停，關閉後重新計時；離開首頁清除計時器。減少動態效果設定下直接復位。

## Preview 8 fix 46
- 平面配置支援單選與群組複製、跨樓層貼上、預覽、方向鍵及取消；剪貼簿僅在編輯器工作階段有效。

## Preview 8 fix 47
- 平面配置新增磁吸與輔助線開關、拖曳及貼上對齊、附近走道尺寸比較。Alt 暫停磁吸。
- 走道以平面矩形外緣估算，不含座位細部活動範圍。


## Preview 8 fix 48｜跨樓層設施基礎
- Favicon 改用 project-building.png，首頁桌椅不變。
- 電梯與樓梯分類改為跨樓層設施，選取時顯示共用樓層範圍。
- 各樓層獨立 floorCells；全棟共用 X/Z 公尺座標，樓層高度暫維持 3.2m。facilityCoverage 統一檢查設施覆蓋及家具衝突；既有 JSON 格式不變。
- 本階段仍為全棟貫穿設施；指定服務樓層、動態屋頂及局部匯入匯出留待後續。

## Preview 8 fix 49｜版本資訊
- 瀏覽器 Title、首頁版號與版本說明共用 version.js。
- 首頁版號可開啟共用 Dialog，歷史紀錄直接讀取 CHANGELOG.md。
- JSON 匯出附加 appVersion，schemaVersion 不變；舊版匯入維持相容。

## Preview 8 fix 50
- 各樓層有效輪廓生成外牆、樓板及露出屋頂；保留原本城市背景基座。
- 新增大樓外觀切換；一般全景保留上層輪廓與下層外觀。
- appVersion 更新為 fix 50；資料格式不變。

## Preview 8 fix 51
- 大樓外觀沿用既有基座立面 shader、窗格與木質大型飾條，不再使用白牆及淺藍玻璃的簡化外殼。
- 露出屋頂新增女兒牆及壓頂；最高樓層電梯井新增突出機房意象。
- appVersion 更新為 fix 51；服務樓層設定尚未變更。

## Preview 8 fix 54
- 樓層維持 3.2m，室內淨高 2.6m，樓板結構區 0.6m。木飾條位於樓板下方結構區，不遮窗；露出屋頂同樣加上結構區與飾條。appVersion 更新，存檔格式不變。


## Preview 8 fix 63.2.18
- 四個主要面板背景改為 80% 不透明度（20% 透明），沿用日夜主題色；文字、控制項與內部區塊不變。

## Preview 8 fix 63.2.33
- 地面配置整合磁磚、地毯與實木；新增獨立範圍、擴充、扣除及格線原點。
- 舊地面可轉為保留原材質的區域。

## Preview 8 fix 63.2.41
- 新增樓層自訂區域、標識及配置器介面調整。

## P5.25
- Real model preparation counts; indeterminate progress for other stages.
- Adaptive sort CSS and camera transition; exterior fade and plaza removal require browser validation. Deferred floor synchronization still rebuilds when entering overview after exterior floor change.


P5.27：首頁恢復 office-layout 指定專案、記錄各專案樓層；模式轉場改用已渲染畫格累計時間，反向切換延續透明度。Pending Approval；瀏覽器待驗證。

## P5.42.20
Publish sample manifest before thumbnail rendering; preserve list on render failure.
