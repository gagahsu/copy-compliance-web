# CLAUDE.md

這份文件給 Claude Code 在此 repo 工作時參考。前端規格見 `docs/SPEC.md`；API 契約以後端 repo `copy-compliance-api/docs/SPEC.md` 為準，有衝突時以後端規格為準。

## 專案概要

商品文案生成＋法規檢核系統的前端。Angular 19（standalone components、Signals）、TypeScript strict、Angular Material 19。後端是 Spring Boot 4.2（另一個 repo）。

產生程式碼時使用 Angular 19 的寫法，不要用舊版範例：

- 元件預設就是 standalone，不需寫 `standalone: true`，也不建立 NgModule。
- 輸入輸出用 `input()`、`output()` 函式，不用 `@Input()`、`@Output()` 裝飾器。
- 依賴注入用 `inject()`，不用建構子注入。
- 樣板用 `@if`、`@for`，不用 `*ngIf`、`*ngFor`。
- 不要使用 Angular 19 之後才推出的 API。

這是教學專題，開發者是程式經驗有限的學生。寫程式時優先選擇清楚易讀的寫法，不要為了精簡使用過於進階的 RxJS 組合；新增檔案或調整結構時，用中文簡短說明原因。

## 常用指令

```bash
npm start                 # 開發伺服器（含 /api proxy）
npm test                  # 單元測試
npm run build             # 正式建置
ng generate component features/copies/copy-editor   # 產生元件
```

## 架構原則（必須遵守）

1. **前端不呼叫 LLM**：所有生成與檢核都呼叫後端 API，前端不放任何 API key。
2. **API 型別集中**：所有請求與回應型別定義在 `core/api/models.ts`，欄位名稱與後端 SPEC 完全一致。不要在元件裡臨時定義 API 型別。
3. **HTTP 只在 service**：元件不直接注入 `HttpClient`，一律透過 `core/api/` 下的 service。
4. **標色用後端的 `fullText`**：風險標色以 `currentVersion.fullText` 搭配 findings 的 `start`、`end` 切割，**不要**在前端自己把標題、賣點、描述組成字串再對位置。
5. **品類通用**：品類、風險等級說明、通路選項都從 API 取得，不要寫死 `FOOD` 或任何法規詞句。
6. **權限雙重檢查**：路由用 guard 擋角色，按鈕也依角色與文案狀態控制；但真正的權限由後端決定，前端只是體驗。
7. **安全插入文字**：標色元件用 Angular 樣板綁定（插值）產生片段，**不要**用 `innerHTML` 拼接使用者文案。

## 程式碼慣例

- 一律使用 standalone components，不建立 NgModule。
- 新的控制流語法（`@if`、`@for`），`@for` 必須有 `track`。
- 狀態優先用 Signals；只在處理 HTTP 串流時使用 RxJS。
- 表單用 Reactive Forms，驗證規則與後端一致（必填、長度、賣點最多 5 點）。
- 檔名 kebab-case、類別 PascalCase；元件 selector 前綴 `cc-`。
- 註解與 commit message 用繁體中文。
- 錯誤由攔截器統一處理：401 導回登入、403 顯示無權限、其他依後端 `code` 顯示中文訊息。

## 測試

- service 測試用 `HttpTestingController`，不打真實後端。
- 標色元件必須測試：多筆不重疊 finding、相鄰 finding、含 emoji 與全形字的文字、空 findings。

## Git

- 分支：`main`（可 demo）、`develop`（整合）、`feature/<功能>`。
- 透過 Pull Request 合併到 `develop`，至少一位組員 review。
- Commit 格式：`<類型>: <說明>`，類型用 `feat`、`fix`、`refactor`、`test`、`docs`、`style`、`chore`。

## 不要做的事

- 不要修改 API 路徑或欄位名稱來配合前端；需要調整時請先提出，由後端規格變更。
- 不要新增 SPEC.md 範圍外的頁面或功能。
- 不要為了讓測試通過而刪除或弱化測試。
