# 測試
Node 22+，npm test 執行 tests/*.mjs；npm run test:performance 執行三個效能邏輯測試；sh tests/check.sh 檢查 JS 語法。npm run verify 建置並執行測試，任何失敗回傳非零。既有 Windows Edge 測試 tests/browser-preview8.cjs 使用 Node server 指向 site/，需本機 Edge。未執行瀏覽器測試不可聲稱畫面正常。
63.2.90 實測 32/41 通過；既有九項失敗：accessories、camera-angles、ceiling-footprint、door-tiles、entrance-door、floor-surface、levels、scenery、seat-wiring。完整輸出見 tests/result.txt。不可為通過而刪除測試。

v6.0.0-preview.1：33/42 通過（新增 model-registry 測試通過，原九項失敗不變）；效能邏輯 3/3、JS 語法、建置比對通過。瀏覽器及 GPU 未實測；v6 provider 尚無實際模型可驗證。

preview.2：34/43 通過，原九項失敗不變；新增 GLB fixture 測試驗證 header、命名節點、快取命中、依賴變更、損壞修復及強制重建。效能 3/3，JS 語法及 HTTP HTML/JS 200 通過。Windows BAT、瀏覽器 WebGL、GPU 未實測。

preview.3：35/44 功能測試通過，九項既有失敗不變；file-sorter-glb 驗證模型尺寸/材質/姿態、單次載入、資源共享、獨立 transform、deskFactory 配件路由。效能邏輯 3/3；Windows、WebGL、GPU 未實測。

P4: npm run build passed (CACHE fileSorter, CACHE cabinet on repeat); npm test 37/46, same nine existing failures; new cabinet-glb and http-cache tests passed. npm run test:performance 3/3. Windows/browser/GPU acceptance pending. HTTP test requires built site (run build first).

P4.1: build passed (both GLB CACHE); npm test 38/47, nine existing failures; shared desk support test covers four rotations, short/long sides and restoration; performance 3/3. Browser visual acceptance pending.

P4.4: build passed; regression 38/47; performance 3/3; upper junction structural test covers four rotations and separation. Browser appearance not verified.

P5：辦公椅 src/js/models/chair/{model,index,materials,behavior,state}.js；GLB 幾何/UV/命名節點及 extras，原布料 DataTexture、透明網布及 Matcap 由 materials.js 還原，GLB 單獨檢視不等於最終材質。座高、頭枕、腳輪沿用原行為；seat_anchor 隨座高，approach_anchor 朝 -Z；人物坐下與起身尚未實作。沿用現有 LOD，瀏覽器/GPU 待驗證。

P5.3：Node build 成功，功能 38/47，效能邏輯 3/3；未執行瀏覽器實測。失敗：accessories、camera-angles、ceiling-footprint、door-tiles、entrance-door、floor-surface、levels、scenery、seat-wiring。新增 UI 操作須人工驗收，尚未有瀏覽器自動化測試。

P5.6：build 成功，3 個 GLB cache hit；功能測試 38/48 passed，效能 3/3 passed。失敗項目：FAIL accessories.mjs FAIL camera-angles.mjs FAIL ceiling-footprint.mjs FAIL door-tiles.mjs FAIL entrance-door.mjs FAIL floor-surface.mjs FAIL levels.mjs FAIL scenery.mjs FAIL seat-wiring.mjs FAIL version.mjs 。未執行瀏覽器或 GPU 實測；地材 Shader 視覺待驗收。

P5.7：build 成功、3 個 GLB cache hit；功能 39/48（version 測試恢復通過），效能 3/3。Markdown 任務表格及 HTML 跳脫檢查通過。瀏覽器/GPU 未實測。

## P5.8
Node build 通過，GLB cache 3/3；全測試 40/49，既有失敗：accessories、camera-angles、ceiling-footprint、door-tiles、entrance-door、floor-surface、levels、scenery、seat-wiring。新增 render-suspension 測試通過（多 Dialog、延後 resize、恢復、Live）；原效能測試 3/3。尚未實際瀏覽器/GPU 驗證，待使用者驗收。


## P5.9
P5.9：新增 Resize debounce、Dialog 重疊與事件順序測試；瀏覽器/GPU 待驗收。

### P5.10
- build 成功，三個 GLB cache 命中；功能回歸 40/49（既有失敗），效能 3/3。
- 未進行瀏覽器、手機及 GPU 實測；首頁縮圖為 Canvas 平面圖，載入百分比為工作階段權重，返回首頁以重新載入文件釋放場景，尚未跨頁重用引擎。

P5.11：建置成功、GLB 快取 3/3；功能測試 41/50（既有九項失敗）；效能 3/3。縮圖新增模擬 GPU 失敗時狀態復原測試，實際 WebGL 未驗證。

## P5.12
- 首頁共用置中容器（1440px），保留手機單欄。功能測試 41/50，既有九項未通過；效能測試 3/3。瀏覽器視覺驗收待確認。

## P5.13
首頁卡片下拉選單獨立模組與樣式；建置通過、GLB cache 3/3、功能 41/50（九項既有失敗）、效能 3/3。瀏覽器排版與鍵盤操作待驗收。

## P5.14
建置通過，GLB cache 3/3；功能 41/50（九項既有失敗），效能 3/3。手機 320/375/767px 搜尋排序同列、卡片時間靠左、右上選單、版本背景及桌面 Hover/刪除警示待瀏覽器驗收。


## P5.15
P5.15：驗證樓層命名儲存、複製／覆寫、手機版排列及 Logo 互動。每層獨立立體縮圖尚未完成。

P5.16：需人工驗證樓層名稱 Enter/ESC、管理樓層入口、卡片行高、透明度 Slider、選單 Hover、逐樓層縮圖。

## P5.17
- Build 通過，GLB cache 3/3，功能 40/50，效能 3/3。瀏覽器與 IndexedDB 實際操作待驗證。

P5.18：驗證首次拖曳 Logo、樓層反白、大樓設定確認與復原。

### P5.19
- Build: pass, GLB cache 3/3. Regression: 40/50; performance: 3/3.
- Browser validation attempted with Chromium; navigation blocked by administrator policy. Actual layout and facility drag require user verification.

P5.20：建置通過、GLB 快取 3/3、功能 40/50、效能 3/3；載入視窗 CSS 與 HTML 已更新，實際瀏覽器外觀待驗收。

P5.29：build 通過；回歸 41/51（新增 building-fade 測試通過）；效能 3/3。失敗：accessories、camera-angles、ceiling-footprint、chair、door-tiles、entrance-door、floor-surface、levels、scenery、seat-wiring。JS 語法以 node --check 檢查（check.sh 原有 CRLF 無法直接在 Linux 執行）。未執行 WebGL 瀏覽器實測；像素遮罩與陰影效果待驗收。跨樓層待同步流程未修改。

P5.30：build 通過；回歸 42/52（新增 view-selection 通過，既有 10 項失敗同 P5.29）；效能 3/3；app.js 語法通過。瀏覽器實際連點與反向轉場待驗收。

P5.31: build passed; regression 42/52 (10 existing failures); performance 3/3; building-fade test covers scoped names, variant reuse and disposal. Browser GLSL compilation and GPU performance pending.

P5.32：轉場材質閒置分批提交（KHR_parallel_shader_compile；非 GPU 完成保證），效能 JSON 新增快取、轉場、重建、Shader 錯誤及陰影／非陰影呼叫。Pending Approval；瀏覽器待驗證。

P5.33：Node 22.16.0；build 通過，GLB cache 3/3；回歸 42/52（既有 10 項失敗同 P5.29）；效能 3/3。新增分批、暫停、取消、候選去重、HDR target 復原、例外復原及未截斷轉場時間測試。未執行真實 WebGL/GPU；首次切換、Shader 完成及陰影／特殊 pass 覆蓋待使用者驗證。錄製請比較 shader-warmup-*、shader-render-growth、transition-end、initialCache.shaderWarmup 與首次渲染提交時間。

## P5.33.1
- 跨樓層同步後啟動轉場，首幀後計時；單幀進度上限 120ms（862ms 阻塞測試）。
- 真實 GPU、跨樓層畫面與鏡頭連續性待基準筆電驗證。
- 完整場景重建及快取釋放仍保留，後續另行優化。

### P5.34
- furniture-lod: static offscreen group culling, restoration, shadow protection and visible group checks.
- Build and model cache 3/3; performance 3/3; regression 42/52 (same ten baseline failures). Browser/GPU visual verification pending.
- Log samples: lod.culledRoots, culledMeshes, shadowProtected, hiddenMeshes, switches. Compare same viewport and camera path. No occlusion queries or new mesh assets in this release.

## P5.37
Render-only desk box instancing; original visibility restored after rendering. Existing divider dot instances omitted at far distance. Test: node tests/desk-batch.mjs. Browser GPU verification pending.

P5.42.11：build 通過；回歸 51/61（原 10 項失敗同 P5.29），效能 3/3；新增其他樓層日夜 scope 回歸測試。WebGL/GPU 待驗收。
