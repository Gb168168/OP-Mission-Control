# OP Mission Control

以瀏覽器開啟 public/index.html 可離線操作示範名單。網站使用 /#demo 試用，所有示範操作只在記憶體中進行。

## 培訓環境

- Node 24 執行 `node backend/test.mjs`。
- Worker 入口 backend/worker.mjs，靜態目錄 public。將 /api/* 和 /health 交由 Worker 處理。
- TRAINING_DB 僅使用獨立培訓 D1。新資料庫依序套用 backend/migrations 內 SQL，已有第 1 版只需套用 0002。
- 綁定可信任的 IDENTITY RPC 服務，verifySession(cookie) 驗證登入並回傳唯一字串 ID，未登入回傳 null。以已核實的 ID 在 mission_members 配置帳號及初始最高管理者。無身分服務時 API 回覆 503，不讀取示範帳號。
- 目前提供人員名單、身分變更與帶教指派。課程、考試等模組可呼叫 public/policy.mjs 的 can，傳入伺服器讀取的人員及對象。前端內嵌同一份規則以支援離線示範，修改時同步更新。
