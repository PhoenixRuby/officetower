# 功能定位索引（實際路徑均相對 src/js/）
|需求|入口 / 相關模組|
|---|---|
|應用啟動、場景、渲染排程|app.js、core/engine.js|
|編輯器註冊|app.js、editor/editor-manager.js、editor/editor-base.js|
|天花板配置|editor/panels/ceiling-editor.js、layout/ceiling-layout.js、environment/ceiling.js|
|地毯地磚|editor/panels/ground-editor.js、layout/ground-regions.js、layout/floor-surface.js、layout/carpet-position.js、environment/carpet.js|
|自訂區域|editor/panels/region-editor.js、layout/regions.js、layout/departments.js、environment/departments.js|
|冷氣與照明迴路|editor/panels/circuit-editor-base.js、layout/editor.js、layout/light-circuits.js、environment/light-panels.js、environment/lighting.js|
|平面、樓地板|layout/editor.js、layout/floor-grid.js、layout/geometry.js、layout/levels.js、layout/plan-viewport.js|
|辦公桌、隔板、三層櫃|models/office-desk.js、layout/seat-detail.js、layout/adjacency.js|
|辦公椅、輪子|models/chair.js、core/part-collision.js|
|螢幕、鍵盤、延長線|models/seat-monitor.js、models/seat-accessories.js|
|桌面插座及電線|models/seat-cables.js、layout/seat-wiring.js、layout/seat-wiring-controls.js|
|影印機、碎紙機、紙箱、筆電|models/copier.js、models/equipment.js|
|人物、腳掌|models/avatar.js、models/avatar-foot.js；素材 src/assets/models/avatar/|
|第一、第三人稱及視角|core/camera.js、core/input.js、core/view-settings.js、core/startup-view.js|
|牆窗門|environment/windows.js、environment/wall-joins.js、environment/meeting.js、environment/entrance-door.js、layout/edges.js|
|大樓及日夜|environment/building-body.js、environment/dynamic-building.js、environment/scenery.js、environment/surroundings.js、environment/lighting.js、app.js|
|儲存、匯入匯出|storage/layouts.js、layout/project-dialog.js、layout/project-template.js、version.js|
|效能|core/furniture-lod.js、core/render-performance.js、core/performance-monitor.js、app.js|
|UI|src/index.htm、src/css/main.css、src/css/theme.css、layout/toolbar.js|

- `src/js/objects/model-registry.js`：模型遷移清單與來源分類。
- `src/js/objects/object-manager.js`：主場景及主人物建立的相容路由；不接管原資源生命週期。
- `scripts/model-status.mjs`：建置時生成 `MODEL_STATUS.md`。

preview.2：scripts/build-models.mjs（Hash/快取）、glb-export.mjs（靜態子集）、model-build-list.mjs（建置清單）、dev.mjs（Node HTTP）、clean.mjs（清除 site）。


## preview.3
直立文件分類架 fileSorter 為唯一已遷移模型。src/js/models/fileSorter/model.js 為建模原始碼，index.js 為執行入口；scripts/model-build-list.mjs 註冊建置，cache/models/fileSorter/model.glb 保留，site/js/models/fileSorter/ 只部署 index.js 與 model.glb。app.js 啟動預載；seat-accessories.js 依 registry 路由，主場景、座位預覽共用模板。objects/model-loader.js 僅支援本專案靜態 exporter 子集，不是通用 GLTFLoader；共享幾何及材質保留至頁面結束，實例 transform 獨立。未新增 LOD 檔案，沿用既有 LOD。其他模型與互動未遷移；瀏覽器/GPU 實測待驗證。

P4：src/js/models/cabinet/{model,index,behavior,state}.js；src/js/objects/model-versions.js 為建置生成版本表的來源佔位；scripts/dev.mjs HTTP 快取；tests/cabinet-glb.mjs、tests/http-cache.mjs。

P4.1: `layout/adjacency.js` coordinates shared side supports; `models/office-desk.js` exposes support meshes and shared rounded posts. `tests/desk-shared-support.mjs` verifies adjacency and restoration.

P4.4: upper panel end caps and connector geometry in models/office-desk.js; endpoint insets/reset in layout/adjacency.js.

P5：辦公椅 src/js/models/chair/{model,index,materials,behavior,state}.js；GLB 幾何/UV/命名節點及 extras，原布料 DataTexture、透明網布及 Matcap 由 materials.js 還原，GLB 單獨檢視不等於最終材質。座高、頭枕、腳輪沿用原行為；seat_anchor 隨座高，approach_anchor 朝 -Z；人物坐下與起身尚未實作。沿用現有 LOD，瀏覽器/GPU 待驗證。

P5.3：src/js/layout/editor.js 暫管板面顯示選項、畫布尺寸/輔助線及家具放置預覽；ground-editor.js 管理地材區域資料及舊資料轉換；toolbar.js 管理工具圖示。後續遷移各板面時應將 annotation 繪製抽至 editor-base，板面提供資料。src/index.htm 配色入口分至地材/空間，景色光線不再顯示於配置器。

## P5.6 地材設計器
- `src/js/editor/dialogs/material-designer/editor.js`：`openMaterialDesigner(base,create=false)`，Dialog 建立、表單、儲存、複製、刪除；關閉移除 DOM。
- `preview.js`（同目錄）：`preview(canvas,m)` 繪製平面預覽。
- `src/js/materials/material-library.js`：`normalizeMaterial(m)`、`normalizeLibrary(list)`、`getMaterial(d,id)`、`saveMaterial(d,m)`、`cellColor(m,x,z)`、`packMaterial(T,m)`；資料驗證、查找、更新引用尺寸、配色與 GPU 資料。
- `ground-editor.js`：入口、區域材質選擇、平面繪製；`ground-regions.js`：新增區域時採用自訂尺寸。
- `app.js` configureFloorSurface → `environment/carpet.js`：共用既有地面 Shader，6 texels/region，不新增地磚 Mesh。
- `storage/layouts.js`、`layout/regions.js`、`layout/levels.js`：儲存驗證、區域 ID、樓層複製。
- CSS 暫放 `src/css/main.css`；HTML 由 Dialog 模組建立。地材庫目前以樓層為範圍。

## P5.7 版本資訊
- `src/js/layout/version-info.js`：`initVersionInfo()` 建立獨立 Dialog，左側文件選單、右側非同步讀取及渲染；版本資訊由 `splitChangelog(source)` 取得。
- `src/js/layout/markdown.js`：`renderMarkdown(source)` 回傳安全 HTML，支援標題、清單、表格、粗體、程式碼；不執行原始 HTML。
- `src/css/version-info.css`：專屬雙欄、表格捲動、日夜樣式。
- `scripts/build.mjs`：複製並驗證公開文件 CHANGELOG、ROADMAP、MODULE_MAP、KNOWN_ISSUES、TESTING。
- `src/js/environment/scenery.js`：白天背景上方藍天漸層，夜間保留既有方向漸層。

## P5.8 場景渲染暫停
`src/js/core/render-suspension.js`：`createRenderSuspension(getDialogs, applySize, invalidate)` 回傳 `isPaused()`、`resize()`、`tick()`。app.js 在主迴圈及 resize 使用；Dialog 以 `data-scene-render` 宣告 pause / preview-only / live（預設 live）。版本資訊與地材設計器已接入。`layout/version-info.js` 與 `css/version-info.css` 負責圖示及雙欄樣式。


## P5.9
`src/js/core/render-suspension.js`: createRenderSuspension(getDialogs, applySize, invalidate, {now,delay,event}); resize(true) 初始化，resize() 延後，tick() 釋放，isPaused() 判斷。performance-monitor.js 的 event(type,detail) 記錄事件。

### P5.10
- `layout/home-page.js`：首頁入口、專案操作、搜尋排序；選取後才動態載入 app。
- `layout/loading-progress.js`：載入階段進度。
- `css/home-page.css`：首頁響應式版型。
- `core/performance-monitor.js`：錄製 ID、結束時間。


## P5.11
`layout/project-thumbnail-capture.js`：captureProjectThumbnail(T,renderer,scene,options)，離屏正交拍攝目前樓層、恢復場景與 renderer 狀態。`storage/layouts.js`：saveThumbnail(id,image,revision,level)，以 updatedAt 防止過期覆寫；首頁讀取靜態圖，無圖時使用原平面預覽。

- P5.12：`src/css/home-page.css` 的 `.home-shell` 管理首頁雙欄置中與 1440px 上限；手機版維持單欄。

- P5.13：`layout/project-menu.js` 的 `createProjectMenu()` 回傳 `{element, addAction(label, fn)}`，管理卡片選單圖示、開關及焦點；樣式在 `css/home-page.css`。

P5.14：home-page.css 管理 768px 以下搜尋、卡片、版本資訊；home-page.js 移除搜尋切換並將選單移出 footer；project-menu.js 建立獨立分隔線。


## P5.15
`src/js/layout/floor-dialogs.js`: `pickFloor(layout, activeFloor, onRename)` 選擇及重新命名；`floorCopyDialog(layout, activeFloor, onApply)` 建立／覆寫並回傳完成狀態。`src/css/floor-dialogs.css` 管理版面。`home-page.js` 按需啟動 `home-logo.js`。

### P5.16
- `layout/floor-heading.js`：樓層名稱原地編輯，透過 editor change/undo/save。
- `layout/floor-dialogs.js`：選擇樓層與新增／複製入口。
- `storage/layouts.js`：本機逐樓層縮圖快取。

## P5.17
- `thumbnail-display.js`：樓層縮圖、缺圖浮水印及首頁封面樓層標示。

P5.18：floor-dialogs.js 管理大樓起始及總樓層；home-logo.js 提供 prepareLogo。

- P5.19: `layout/floor-dialogs.js` + `css/floor-dialogs.css` own compact building settings and live floor mapping. `layout/editor.js` retains cross-floor facility tool state and pointer handling; `layout/levels.js` retains shared placement validation.

- 載入辦公室：`layout/loading-progress.js` 管理進度；`src/css/loading-progress.css` 管理緊湊版型及跨瀏覽器進度條；使用 `assets/project-building.png`。

- P5.21：平面配置左右捲軸共用 `src/css/theme.css` 的 `#editor :is(.editor-sidebar,.editor-right)`。

- P5.26：app.js 初次場景建模分批回報，layout/loading-progress.js 與 css/loading-progress.css 固定載入 UI；一般配置更新維持同步。Pending Approval。


P5.27：首頁恢復 office-layout 指定專案、記錄各專案樓層；模式轉場改用已渲染畫格累計時間，反向切換延續透明度。Pending Approval；瀏覽器待驗證。


P5.28：同樓層鏡頭定位插值（camera.js / app.js），Pending Approval；瀏覽器待驗證。

P5.29：core/building-fade.js 管理暫時材質與像素覆蓋，app.js 同步屋頂、樓層與陰影；600ms 期間更新陰影，結束恢復原材質。Pending Approval。

P5.30：app.js selectView(target) 統一四個觀看模式按鈕；mode() 保留原轉場與初始化流程。

P5.32：轉場材質閒置分批提交（KHR_parallel_shader_compile；非 GPU 完成保證），效能 JSON 新增快取、轉場、重建、Shader 錯誤及陰影／非陰影呼叫。Pending Approval；瀏覽器待驗證。

P5.33：core/shader-prewarm.js 管理一般及轉場材質候選、每批最多 4 次提交／6ms 軟預算、128 節點；場景重建取消，模式切換與實際 Program 增量觸發。Three.js 原生快取決定實際 GLSL key；HDR source 另提交。GPU 完成、陰影深度及特殊 pass 組合仍待實測，單次 driver 呼叫可能超出預算。轉場首幀提交後使用未截斷時間，物理 dt 不變。


P5.38: scripts/validate-models.mjs → MODEL-METRICS.json；MODEL-SPEC.md / MODEL-MIGRATION.md。

P5.42.7: shared theme controller src/js/layout/ui-theme.js; tinted dialog tokens in theme.css; floor info styles in home-page.css.

- P5.42.11：其他樓層日夜同步：app.js buildExteriorInterior / updateSkyBlend、environment/lighting.js exteriorScope。
