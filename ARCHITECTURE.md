## Preview 8 fix 63.2.17

- appVersion 63.2.17：預設觀看模式改為相連單選按鈕，保留原有儲存與取消行為。

## Preview 8 fix 63.2.16

- appVersion 63.2.16：預設大樓外觀；設定可選全景或上次觀看模式，使用 localStorage 儲存，沿用各模式預設視角。

## Preview 8 fix 63.2.15

- appVersion 63.2.15：設定內新增全景、大樓外觀獨立預設視角；localStorage 即時儲存環繞參數，重設及雙擊控制旋鈕套用，恢復原始預設可清除。

## Preview 8 fix 63.2.14

- appVersion 63.2.14：大樓外觀近水平樓層視角、偏左構圖、右鍵及雙指平移；全景維持原本視角。

## Preview 8 fix 63.2.12

- appVersion 63.2.12：固定夜間全域環境光；室內材質獨立補光，地板獨立亮度，夜間室外不接收室內方向光陰影。

## Preview 8 fix 63.2.9

- 遠景夜間窗戶網格減半，窗戶寬高加倍，亮燈約 20%，恢復原亮度與暖色；選單沿用 63.2.7。保留建築隨機序列及白天背景。

## Preview 8 fix 63.2.7

- appVersion 63.2.7：外牆外側使用低調藍灰色材質，室內牆色不變；主選單改半透明圓角 hover、短底線及平滑過渡，保留背景與未配置樓層關燈效果。

## Preview 8 fix 63.2.4

- appVersion 63.2.4：未配置樓層亮燈窗改均勻暖白色，保留窗簾、窗框及亮暗分布；移除窗內垂直與水平光斑，不改城市背景或全域 Bloom。

## Preview 8 fix 63.2.3

- appVersion 63.2.3：移除天花板額外暖黃點光源，燈板改中性白光及低強度 HDR；沿用既有均勻環境照明，不改室外背景、全域 Bloom 或天花板裁切。

## Preview 8 fix 63.2.2

- appVersion 63.2.2：天花板依有效樓層輪廓裁切，邊界不足整格改為裁切面板，不生成設備；保留背景與日夜主題。

## Preview 8 fix 63.2.1

- appVersion 63.2.1：五種 2D 配置畫布與座位預覽背景支援夜間主題；保留材質設定及主場景背景。

## fix 63.2 UI 主題

`css/theme.css` 集中 UI 色票，沿用 body 的 `night-theme` 狀態；不控制 Three.js 場景、材質或照明。

## Preview 8 fix 57

- 右下預設視角；統一樓板飾條背板及未配置樓層全高窗面，固定種子分組捲簾；appVersion 更新。

## Preview 8 fix 55

- 屋頂外側木飾條沿用原有木條尺寸與間距，向上增加至女兒牆壓頂；一般樓層不變。
- appVersion 更新至 55。

# 架構
index.htm 僅 DOM 與 ES module 入口；css/main.css 負責介面。js/app.js 組裝 renderer、scene、燈光、控制與效能。js/config.js 集中公尺尺寸與視距。core/engine.js 固定依賴版本並支援本地優先；core/camera.js 管理全景／漫遊、觸控與方向控制。environment/carpet.js GPU shader；environment/ceiling.js InstancedMesh 共用盒體，燈具規則沿用 v4 row%2===0 && (col-row/2)%2===0，風扇與通風口優先。

後續建立 models/、layout/、storage/、features/，不要將模型及業務邏輯塞回 app.js。模型工廠回傳 Group 與互動部件；registry 依穩定 ID 管理，配置 schemaVersion 1，物件 type/variant/x/z/rotation；IndexedDB 存配置與縮圖，LocalStorage 存偏好。碰撞與隔板依實際幾何邊界，不依地毯格線。保留 v4 操作邏輯，逐項移植驗證。

## Stage 02
`js/models/office-desk.js` 提供模型工廠、共用 box geometry/material、鍵盤 instancing、抽屜動畫與點擊動作。`js/layout/default-layout.js` 提供 v4 排列及同排隔板規則；Stage 03 將改為通用配置資料及吸附。app.js 以 Raycaster 選取可見物件。

## Stage 03
`layout/geometry.js`：公尺座標、旋轉矩形、碰撞、端點吸附及共線邊緣。`layout/adjacency.js`：重建隔板可見性。`layout/editor.js`：2D Canvas 草稿、歷史、配置管理。`storage/layouts.js`：schemaVersion 1 驗證、IndexedDB 交易、下載。app.apply 重建桌群，共用模型工廠；配置不包含遊玩狀態。未來設備需擴充 geometry 與 validate 的類型分派。

## Stage 04
`models/equipment.js` 提供設備工廠，與辦公桌共用配置入口；`geometry.js` 設備矩形 footprint；camera.tick(dt) 處理連續鍵盤及跳躍，carpet shader 依模式選擇淡出。

Stage 05：camera.js 管理 overview/walk/third、共用漫遊位置、Pointer Lock、跳躍與跟隨距離；app.js 管理角色、準星、距離剔除及全景巡覽。角色與配置資料分離，不匯出角色狀態。

## 鏡頭驗收修正
鏡頭控制器管理 paused、bob、實體鍵盤 code；偏好使用 office-sensitivity / office-bob。動畫時間統一使用 performance.now()。

Review02: cameraController.setObstacles 接收配置矩形；人物碰撞半徑 0.24m，地面箭頭由 app 管理。

- `environment/windows.js`：邊界模型及碰撞矩形；配置 JSON 的 edges 記錄邊界。

### Stage 05 Review 04
邊界選取、拖曳、旋轉、複製、刪除、牆壁端點調整及端點吸附；舊配置補上邊界 ID。相鄰同向窗框去重。尚待瀏覽器驗證。

Review 05：新窗模組寬 0.9 m，舊邊界保留原長度；漫遊輸入由 window 捕獲並依實體鍵記錄。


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
新增 chair.js、座位 parts、palette、floorBounds；仍為矩形範圍及數字式子物件編輯。

- Review 12 第二次預覽：多選集合與框選；3D 捕獲階段物件拖曳優先於鏡頭。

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

## Review 12 Preview 8｜座位接線

配置維持 schemaVersion 1。每張 officeDesk 可選擇性儲存 wiring，含 power 陣列（device、strip、socket，插座索引由 0 起）、switches（總開關布林值或四組獨立布林值）、hdmi（同桌螢幕 ID 或 null）。筆電沿用 laptop 這個座位內 ID。舊資料可省略 wiring。驗證保留有效接線，清除隱藏或不存在設備的引用及重複占用。整桌複製以座位為範圍複製 parts 和 wiring，單件複製分配新 ID。

`layout/seat-wiring.js` 管理占用、接線正規化及供電狀態。座位細部由 `layout/seat-wiring-controls.js` 操作同一份草稿，座位套用進入配置器歷史，再走既有 IndexedDB 和 JSON 流程。取消座位或配置編輯沿用既有草稿邊界。

`models/seat-cables.js` 使用桌本地座標和設備的位置及旋轉計算插頭、變壓器及線路。主場景與細部共用模型。路徑依設備位置、接線狀態或檢視圖層更新，線段共用幾何且不參與設備碰撞。穿線孔的座標共用桌子模型常數。

### Preview 8 Fix 1

桌後踢腳板插座模型與延長線端點共用 seat-cables.js 的 outletY、outletZ 和 outletOffsets。桌上延長線經圓形穿線孔下行，桌下延長線沿踢腳板高度接到固定插座。

### Preview 8 Fix 4

大門沿用 edges 的位置、軸向、長度及 floorSide。entrance-door.js 建立各自可開關的兩片門扇，門扇轉向時更新漫遊碰撞範圍。落地窗玻璃材質設為透明，場景背景由配置的 sky 設定控制。

### Preview 8 Fix 13

平面縮放使用 plan-viewport.js 維持游標下的平面座標，配置與 JSON 保持原世界座標。椅子移動後由共用 partMover 根據各腳輪實際位移更新轉向與滾動。C3376 外型與互動組裝位於 models/copier.js。

### Preview 8 Fix 14

door-tiles.js 根據大門的外側、長度與 tileDepth 產生地磚矩形，供平面圖、地板材質與漫遊通行共用。配色儲存為 palette.tileA 和 palette.tileB，與地毯配色分開。

### Preview 8 Fix 15

插座圖沿用原本座位 wiring 的設備 ID、插座索引及開關狀態。螢幕新增 orientation、stand、height，舊配置沿用橫向固定式。電源與 HDMI 線材端點取自會隨面板移動的模型連接埠。

### Preview 8 Fix 16

手動鋪設儲存在 floorSurface。每格記錄上、右、下、左四個三角區的材質，兩種對角切法各由相鄰兩區組成。平面圖、3D 材質和漫遊使用同一份格子資料。

### Preview 8 Fix 17

地面格資料擴充為八個三角區，可組成對角半格、水平半格、垂直半格和四分之一格。舊版四區資料載入時展開，每兩個材質索引共用一個貼圖色彩通道。

### Preview 8 Fix 18

scenery.js 依鏡頭方向繪製離線背景，不改動室內幾何。配置新增 scenery 欄位，沿用 sky 管理日夜。地板裁切與漸隱仍由地板材質控制。

### Preview 8 Fix 22

building-body.js 依 floorCells 的外周建立樓身外牆，室內平面與碰撞仍沿用配置。樓身僅在城市全景且鏡頭於地面上方時出現。地板漸隱只取決於與配置邊界的距離。

### Preview 8 Fix 24

上帝視角一律使用地板裁切。城景街廓與樓身材質分開繪製。椅子座高及頭枕狀態儲存在 parts.chair 的 seatHeight 與 headrest，座高改動沿用家具碰撞檢查。

### Preview 8 Fix 25

城市地面與樓身共用 cityStreetLevel，街廓中心對準配置，中央街廓寬度隨樓板範圍擴張。全景以縮放距離調整視點高度，遠看可容納完整樓身，近看對準辦公室。

### Preview 8 Fix 28

buildingFacadeRuns 合併同側連續的外周線段，依各段長度分配玻璃、退縮區及水平飾帶。樓頂仍和 floorCells 對齊，樓底接到城市街面。

## Preview 8 Fix 32

`layout/levels.js` 將一樓保留在 schemaVersion 1 的配置根節點，額外樓層寫入 `upperFloors`，共用模組寫入 `verticals`。樓層間距 3.2 m。配置器的井道與樓梯間透過平面拖曳建立及調整。驗證會檢查各層的地板範圍、家具及模組占用。

`environment/vertical-modules.js` 依平面範圍生成電梯井、樓梯和上下樓按鈕。相機切換至相鄰樓層入口，其他樓層在全景顯示輪廓。高樓層地板依模組範圍挖空，下方天花板以整格移除。

`environment/entrance-door.js` 依畫面時間更新門扇鉸鏈，移動期間同步更新碰撞與陰影。`environment/windows.js` 依牆面方向分配同色系明暗，轉角補塊使用相同的面材質。

`core/view-settings.js` 管理視角設定的暫存及儲存，沿用現有 LocalStorage 鍵名。3D 主選單直接從 WebGL 畫布匯出 PNG，平面圖匯出仍由配置器處理。


## Preview 8 fix 48｜跨樓層設施基礎
- Favicon 改用 project-building.png，首頁桌椅不變。
- 電梯與樓梯分類改為跨樓層設施，選取時顯示共用樓層範圍。
- 各樓層獨立 floorCells；全棟共用 X/Z 公尺座標，樓層高度暫維持 3.2m。facilityCoverage 統一檢查設施覆蓋及家具衝突；既有 JSON 格式不變。
- 本階段仍為全棟貫穿設施；指定服務樓層、動態屋頂及局部匯入匯出留待後續。

### 程式版本（fix 49）
`js/version.js` 管理 APP_VERSION、顯示文字及匯出來源版本；`js/layout/version-info.js` 負責首頁共用 Dialog。資料 schemaVersion 獨立管理。index.htm 保留靜態 Title 與版號作為 JS 載入前的備援，發布時同步更新及調整 cache query。

fix 50：dynamic-building.js 由 effectiveFootprint 計算各樓層外牆、相鄰樓層差集屋頂及懸挑範圍；衍生網格不寫入存檔。

## fix 53
buildingSettings {first,total} 為專案層級可選欄位；內部 level 保持連續且從零起算。exteriorFloors 產生無家具的外觀占位樓層，不寫入實際樓層資料。

## Preview 8 fix 54
- 樓層維持 3.2m，室內淨高 2.6m，樓板結構區 0.6m。木飾條位於樓板下方結構區，不遮窗；露出屋頂同樣加上結構區與飾條。appVersion 更新，存檔格式不變。


## fix 56
城市舊專案預設六個未配置下層（不修改存檔），所有外觀樓層統一 3.2 m；屋頂使用完整外圍飾條。

### Preview 8 fix 58
全景 cutaway 共用目前樓層的樓板及飾條網格；不複製補牆及屋頂。未配置樓層 Shader 夜間採低亮度窗簾、窗框及玻璃，白天不變。


### Preview 8 fix 59

未指定實際樓層時以 1F 起算，總樓層等於配置樓層數。未配置立面 Shader 使用深灰藍玻璃基色與微弱捲簾色差，夜間色差更低。

## Preview 8 fix 63.2.5

- appVersion 63.2.5：未配置樓層夜間亮燈窗簾沿用窗戶基色，僅降低 4% 線性色值；保留白天、亮暗分布及背景。


## Preview 8 fix 63.2.6

- appVersion 63.2.6：未配置樓層夜間窗戶一律不開燈，保留低對比窗簾、白天配色及城市背景。



### fix 63.2.10
白天樓層導航獨立淺色底板、深色文字與低對比分隔線；夜間導航與場景不變。

### fix 63.2.11

夜間室內不透明材質停用天空環境反射與霧色，玻璃保留反射；調整共用方向光為淡冷白，開燈補足中性環境光。白天材質設定恢復。


## Preview 8 fix 63.2.18
- 四個主要面板背景改為 80% 不透明度（20% 透明），沿用日夜主題色；文字、控制項與內部區塊不變。
