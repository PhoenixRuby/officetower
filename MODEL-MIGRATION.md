# 模型遷移與效能驗收
P5.38：規範與建置檢查，未新增 GLB 遷移；P5.37 runtime 保留。
Registry 27 項：GLB 3（fileSorter/cabinet/chair）；待遷移家具設備 16；環境 6；外部人物 1；規劃紙張 1。環境內子設備需另盤點，不能視為精確剩餘 GLB 檔數。
依序：P5.39 共用載入/LOD 基礎；P5.40 既有三種標準化；P5.41 鍵盤/滑鼠/紙箱/文件盤；P5.42 筆電/螢幕；P5.43 延長線/面板；P5.44 碎紙機/影印機；P5.45 桌/隔板；P5.46 天花板設備；P5.47 門窗/其餘；P5.48 批次；P5.49 遮擋/陰影；P5.50 整體驗證。版本可依風險拆分。
P5.37 實測基準：平均 calls 8713、triangles 1170020、移動 FPS 10.93、CPU 106.7ms。不同操作路徑不可直接等同。
## P5.38 人工驗收
- [ ] start.bat 建置成功，版本 P5.38，首頁及既有專案可開啟。
- [ ] 三層櫃抽屜、椅子高度/頭枕、文件架外觀正常。
- [ ] 外觀/全景切換、跨樓層、第一人稱正常。
- [ ] 短錄製效能 Log（同場景同路徑），無明顯退步。
- [ ] 舊專案匯入及另存正常（勿覆蓋原始備份）。

P5.38 自動驗證：build 成功、3 GLB 驗證成功、部署 LOD import 成功、回歸 46/55（9 既有失敗）、效能測試 3/3；瀏覽器/GPU 尚待使用者驗收。manifest schema 尚未接入驗證器；未新增 LOD 生成或合併工具。

## P5.38.1
- 桌面與下隔板共平面修正、1mm 拼接縫；新增幾何測試，實機第一人稱待驗證。GLB 進度不變。

## P5.39
共用資源 descriptor、載入/實例化 API、LOD fallback 與像素選級基礎；既有三種 GLB adapter 已接入 near 路徑。尚未生成 LOD GLB，未接管場景既有動態 LOD；manifest JSON schema 完整驗證及外部 GLB 支援仍待完成。模型數量 3/19 不變。
建置成功、GLB 3/3、效能 3/3、回歸 48/57；人工驗收：啟動、三種模型互動、視角/樓層切換、短效能 Log。

## P5.40
- 三種模型各提供 model.glb / lod1.glb / lod2.glb；建置驗證 hash、面數與 primitive 數。原始 near 與互動節點保留。
- 椅子中遠距離優先使用預建合併幾何，沿用材質角色、座高、頭枕、活塞調整及原 LOD 門檻；三層櫃遠距離優先使用預建方盒。資源缺失時保留原 runtime 備援。
- 三層櫃中距離、文件架中遠距離僅產出資源，尚未接管場景切換；文件架兩層共用相同簡化策略（按材質合併，不減面）。LOD 資源目前每次建置重新生成。
- 人工驗證：椅子頭枕/座高、抽屜開合、文件架、第一人稱、遠近切換、跨樓層轉場與效能 JSON。瀏覽器實機待驗。

## P5.41
- membrane/keypad/mechanical/mouse/paperCarton/trayStack：原始 JS 保留，建置輸出 near/medium/far，場景優先使用已準備 near GLB。
- 中遠距離靜態用品合併同材質幾何，不減少面數；紙箱保留活動節點，不合併，重新綁定掀蓋與取紙事件。中遠距離資源尚未接管場景。
- 驗收：六種外觀、鍵盤按鍵排列、滑鼠滾輪、文件盤層數、紙箱掀蓋與取紙、既有專案、轉場及第一人稱。

## P5.41.5 — wiring UI refinement
- Custom device names saved through validateParts; unnamed labels hidden. Laptop size label deferred until model sizes are defined in P5.42.
- One-elbow wiring paths, explicit top/under controls, plug icon, always-visible four outlet choices, confirmation before disconnecting occupied outlet.
- Manual validation: day/night wire visibility, socket selection, naming save/reopen/export, surface movement, outlet changes. Browser visual validation pending.
- P5.42 remains the combined keyboard/mouse/receiver/port and two-mode seat editor migration.
