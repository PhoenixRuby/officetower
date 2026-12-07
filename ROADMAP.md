# 任務狀態矩陣

| 功能名稱 | TODO | In Progress | Done | Pause | Blocked | Pending Approval | Cancel |
|---|---|---|---|---|---|---|---|
| P5.33 Shader 動態預熱與轉場 |  | | | | | ✓ | |
| P5.34–37 階段效能優化 | | | | | | ✓ | |
| P5.38 GLB 規範及驗證 | | | | | | ✓ | |
| P5.39–50 模型資源化及通用優化（見 MODEL-MIGRATION.md） | ✓ | | | | | | |
| P5.20 載入視窗字級及主題進度條 | | | | | | ✓ | |
| P5.19 大樓設定版型 | | | | | | ✓ | |
| P5.19 電梯井與樓梯間工具 | | | | | | ✓ | |
| P5.18 彩蛋 GLB 初始化 | | | | | | ✓ | |
| P5.18 快速切換反白及大樓設定 | | | | | | ✓ | |
| P5.17 樓層選單與共用 UI | | | | | | ✓ | |
| P5.17 封面與樓層縮圖 | | | | | | ✓ | |
| P5.16 樓層名稱與管理入口 | | | | | | ✓ | |
| P5.16 共用 UI 與首頁卡片修正 | | | | | | ✓ | |
| P5.16 逐樓層縮圖快取 | | | | | | ✓ | |
| P5.15 首頁 Logo 彩蛋恢復 | | | | | | ✓ | |
| P5.15 樓層選擇與命名 | | | | | | ✓ | |
| P5.15 新增／複製樓層 RWD | | | | | | ✓ | |
| P5.15 每層獨立立體縮圖 | ✓ | | | | | | |
| P5.14 手機首頁與選單互動 | | | | | | ✓ | |
| P5.13 首頁卡片下拉選單 | | | | | | ✓ | |
| P5.12 首頁寬螢幕置中 | | | | | | ✓ | |
| 文件分類架 GLB 遷移 |  |  | ✓ |  |  |  |  |
| 三層櫃 GLB 遷移 |  |  | ✓ |  |  |  |  |
| 辦公椅 GLB 遷移 |  |  |  |  |  | ✓ |  |
| 辦公桌隔板修正 |  |  | ✓ |  |  |  |  |
| P5.4 編輯器介面 |  |  |  |  |  | ✓ |  |
| P5.5 捲軸及區域文字 |  |  |  |  |  | ✓ |  |
| P5.5 建議配色名稱與操作圖示 | ✓ |  |  |  |  |  |  |
| P5.6 地材設計器與樓層地材庫 |  |  |  |  |  | ✓ |  |
| P5.6 平面及 Shader 配色 |  |  |  |  |  | ✓ |  |
| P5.6 專案跨樓層共用地材庫 | ✓ |  |  |  |  |  |  |
| P5.6 3D 預覽及材質紋理 | ✓ |  |  |  |  |  |  |
| P5.7 白天天空漸層 | | | | | | ✓ | |
| P5.7 版本資訊與任務矩陣 | | | | | | ✓ | |
| P5.9 Resize 合併與效能事件 | | | ✓ | | | | |
| P5.8 Dialog 標題及選單排版 | | | | | | ✓ | |
| P5.8 場景暫停與延後 resize | | | | | | ✓ | |
| 辦公桌 GLB 遷移 | ✓ |  |  |  |  |  |  |
| 影印機 GLB 遷移 | ✓ |  |  |  |  |  |  |
| 碎紙機 GLB 遷移 | ✓ |  |  |  |  |  |  |
| 人物坐下與起身 | ✓ |  |  |  |  |  |  |
| 逃生疏散模擬 | ✓ |  |  |  |  |  |  |
| P5.10 首頁響應式及載入進度 | | | | | | ✓ | |
| P5.11 大樓圖示裁切 | | | | | | ✓ | |
| P5.10 Resize LOD 修正（本次報告） | | | ✓ | | | | |
| P5.10 引擎跨首頁重用 | ✓ | | | | | | |

交付不等於驗收；每列只勾一項。

| P5.11 立體縮圖拍攝與快取 | | | | | | ✓ | |

## 歷史紀錄
# 遷移進度
63.2.88 天花板、63.2.89 地面已註冊；63.2.90 工程化目錄、建置與規範。下一步區域、冷氣迴路、照明迴路、平面、樓地板逐一遷移。模型另開階段：建立統一註冊/載入/快取及增量 exporter，選固定模型試點，驗證後逐一遷移，最後處理複雜互動與參數化模型。V 字底座、排煙口仍待處理；逃生疏散待配置器與效能穩定後再實作。每次只改一個可驗證範圍。

v6.0.0-preview.1：registry、主場景相容路由及版本升級。preview.2：GLB 增量建置與快取；preview.3 起先選無專屬互動的固定模型，再逐一遷移三層櫃、椅子、紙張、紙箱、影印機等。嵌入式配件、環境及人物預覽仍走原路徑，後續逐一接入。人物坐下、跨物件管理及 Anchor 實作另行驗證。

preview.2：BAT、Node server、靜態 GLB 試點建置與快取完成；正式模型清單仍空，preview.3 再遷移第一個模型。


## preview.3
直立文件分類架 fileSorter 為唯一已遷移模型。src/js/models/fileSorter/model.js 為建模原始碼，index.js 為執行入口；scripts/model-build-list.mjs 註冊建置，cache/models/fileSorter/model.glb 保留，site/js/models/fileSorter/ 只部署 index.js 與 model.glb。app.js 啟動預載；seat-accessories.js 依 registry 路由，主場景、座位預覽共用模板。objects/model-loader.js 僅支援本專案靜態 exporter 子集，不是通用 GLTFLoader；共享幾何及材質保留至頁面結束，實例 transform 獨立。未新增 LOD 檔案，沿用既有 LOD。其他模型與互動未遷移；瀏覽器/GPU 實測待驗證。

P4 三層櫃 GLB 及 HTTP 快取已實作，瀏覽器驗收待確認；下一階段辦公椅。

P4.1: shared desk side support correction; browser acceptance pending. P5 unchanged.

P5：辦公椅 src/js/models/chair/{model,index,materials,behavior,state}.js；GLB 幾何/UV/命名節點及 extras，原布料 DataTexture、透明網布及 Matcap 由 materials.js 還原，GLB 單獨檢視不等於最終材質。座高、頭枕、腳輪沿用原行為；seat_anchor 隨座高，approach_anchor 朝 -Z；人物坐下與起身尚未實作。沿用現有 LOD，瀏覽器/GPU 待驗證。


- P5.21 左右面板捲軸一致化：Pending Approval。

- P5.26：app.js 初次場景建模分批回報，layout/loading-progress.js 與 css/loading-progress.css 固定載入 UI；一般配置更新維持同步。Pending Approval。


P5.27：首頁恢復 office-layout 指定專案、記錄各專案樓層；模式轉場改用已渲染畫格累計時間，反向切換延續透明度。Pending Approval；瀏覽器待驗證。


P5.28：同樓層鏡頭定位插值（camera.js / app.js），Pending Approval；瀏覽器待驗證。

P5.29：core/building-fade.js 管理暫時材質與像素覆蓋，app.js 同步屋頂、樓層與陰影；600ms 期間更新陰影，結束恢復原材質。Pending Approval。

P5.29 轉場：Done（使用者驗收）。P5.30 觀看模式單選：Pending Approval；辦公桌 GLB 遷移延後。

P5.32：轉場材質閒置分批提交（KHR_parallel_shader_compile；非 GPU 完成保證），效能 JSON 新增快取、轉場、重建、Shader 錯誤及陰影／非陰影呼叫。Pending Approval；瀏覽器待驗證。

P5.34: 通用投影 LOD 與保守視錐剔除；P5.35 辦公桌模型合併，P5.36 影印機，P5.37 碎紙機，P5.38 陰影，P5.39 整體驗證。牆壁遮擋剔除待獨立驗證。

- P5.42.11 其他樓層日夜同步：Pending Approval（待畫面驗收）。
