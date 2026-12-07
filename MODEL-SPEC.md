# GLB 模型資源規範 v1（P5.38）
固定物件以 glTF 2.0 GLB 交付；可變尺寸建築及線材保留參數化組裝。原始建模 JS 保留在 src/js/models/<id>/model.js，建置快取 cache/models/<id>/，部署 site/js/models/<id>/。既有 registry ID、儲存格式、座標與互動契約不得變更。

## 新模型契約
- 公尺、Y 向上；新模型底部中心原點，正面方向需明確宣告並由 adapter 對齊現有座標。舊模型不強制改原點（椅子現有 bounds 包含負 Y）。
- manifest.json 描述 id、版本、尺寸、正面、完整模型、可選 LOD、活動節點及碰撞。manifest.schema.json 是新資源規格草案；本版尚未接入 runtime 或 JSON Schema 驗證器。
- 活動節點、互動 anchor 必須唯一且穩定；一般靜態節點允許重名但報告列出。保留 pivot、局部 transform、可換色材質及透明順序。碰撞與渲染分離。
- 轉換前後比較外觀、材質、尺寸、節點、互動及資料相容性。現有 exporter/loader 僅支援靜態子集；不支援特性必須明確拒絕或先擴充，不可靜默丟棄。椅子特殊材質仍由 JS 還原。

## 效能建置契約
- 保留 P5.32–37 材質快取、shader 預熱、細節剔除、櫃子/椅子 proxy、桌子批次策略；本版不更換 runtime。
- 建置階段優先共用幾何/材質、合併同材質且同互動/陰影/透明/淡入淡出語義的固定零件；不可跨活動節點合併。
- LOD0 保留完整造型；LOD1/2 可選預先生成，維持原點、尺寸、輪廓、材質與必要活動節點。動態切換以畫面像素及遲滯為依據，操作中恢復完整模型。
- 每次建置輸出 MODEL-METRICS.json：GLB bytes、primitive、triangle、材質索引、節點、保守 bounds、重名。這不是實際 draw calls 或 GPU 成本。先建立每模型基準，再設定合理預算；不強制任意面數上限。
- 驗證器檢查本專案 GLB 子集、hash、結構、accessor 範圍及必要節點；非完整 Khronos 驗證器，不證明視覺、pivot 或碰撞正確。後續擴充 LOD/manifest 驗證及通用 loader。

- 組裝件保留真實接縫；避免可見共平面重疊，近距離移動驗證不得閃爍。
