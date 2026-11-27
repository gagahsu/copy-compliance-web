# copy-compliance-web 前端規格書

版本：v0.1（POC）
技術：Angular 19
API 契約：`copy-compliance-api/docs/SPEC.md`（資料欄位、錯誤碼、狀態機以後端為準）

## 1. 目標

讓不熟悉 AI 與法規的採購人員，用表單就能產出一致的商品文案，並在畫面上清楚看到哪裡有法規風險、為什麼、該怎麼改。

## 2. 角色與選單

| 選單 | BUYER | REVIEWER | ADMIN |
| --- | :---: | :---: | :---: |
| 商品 | ✓ | | ✓ |
| 我的文案 | ✓ | | ✓ |
| 待審核 | | ✓ | ✓ |
| 後台：品類 | | | ✓ |
| 後台：法規規則 | | | ✓ |
| 後台：文案模板 | | | ✓ |

登入後依角色導向首頁：BUYER → 我的文案、REVIEWER → 待審核、ADMIN → 我的文案。

## 3. 路由

| 路徑 | 頁面 | 角色 |
| --- | --- | --- |
| `/login` | 登入 | 公開 |
| `/products` | 商品列表 | BUYER、ADMIN |
| `/products/new`、`/products/:id/edit` | 商品表單 | BUYER、ADMIN |
| `/copies` | 文案列表 | BUYER、ADMIN |
| `/copies/new?productId=` | 新增文案（生成或匯入） | BUYER、ADMIN |
| `/copies/:id` | 文案編輯器 | BUYER、ADMIN |
| `/copies/:id/versions` | 版本紀錄 | 全部 |
| `/review` | 待審清單 | REVIEWER、ADMIN |
| `/review/:id` | 審核頁 | REVIEWER、ADMIN |
| `/admin/categories` | 品類維護 | ADMIN |
| `/admin/rules` | 規則維護 | ADMIN |
| `/admin/templates` | 模板維護 | ADMIN |

未登入一律導向 `/login`；角色不符顯示「無權限」頁。

## 4. 頁面規格

### 4.1 登入

- 欄位：email、密碼。
- 成功後把 token 存在 `sessionStorage`，並呼叫 `/auth/me` 取得角色。
- 失敗顯示「帳號或密碼錯誤」，不說明是哪一個錯。

### 4.2 商品表單

| 欄位 | 元件 | 驗證 |
| --- | --- | --- |
| 品類 | 下拉（`GET /categories`） | 必填 |
| 品名 | 文字 | 必填，100 字內 |
| 規格 | 文字 | 200 字內 |
| 成分 | 多行文字 | |
| 產地 | 文字 | 50 字內 |
| 賣點 | 動態列表，可新增／刪除 | 至少 1 點、最多 5 點，每點 50 字內 |
| 目標通路 | 下拉 | 必填 |

儲存後提供兩個按鈕：「用模板生成文案」、「匯入現成文案」。

### 4.3 新增文案

- **生成**：選擇模板（依品類與通路篩選）→ 按「生成」→ 顯示 loading（最長可能 15 秒，需有進度提示與可取消）→ 完成後跳轉文案編輯器。
- **匯入**：表單填標題、三點賣點、描述，或上傳 `.txt` 自動帶入描述欄 → 按「匯入並檢核」→ 跳轉文案編輯器。

### 4.4 文案編輯器（核心頁）

版面分左右兩欄（手機版改為上下）：

**左欄：文案**
- 上方狀態列：文案狀態、版本號、來源（生成／匯入）。
- 檢核摘要：高 / 中 / 提示各幾筆，用風險色標示。
- 標色檢視：以 `cc-highlighted-text` 元件顯示 `fullText`，風險片段依等級標底色，點擊片段會在右欄定位到對應說明。
- 「編輯」切換為表單模式（標題、三點賣點、描述），按「儲存新版本」呼叫 `POST /copies/{id}/versions`，後端會自動重新檢核。

**右欄：檢核結果清單**
- 依出現位置排序，每筆顯示：風險標籤、命中文字、條文依據、理由、改寫建議、偵測來源（規則／AI 判斷）。
- 「採用建議」：把該片段替換為建議文字後，自動存成新版本並重新檢核。若改寫建議是說明而不是可直接替換的句子，按鈕改為「複製建議」。判斷方式：建議剛好寫成 `改為「詞句」` 才可直接替換（後端 SPEC 7.3）。

**底部操作列**

| 按鈕 | 顯示條件 | 可按條件 |
| --- | --- | --- |
| 重新檢核 | 狀態 DRAFT | 永遠 |
| 送審 | 狀態 CHECKED | `check.submittable` 為 true；否則按鈕 disabled，滑過提示「仍有高風險詞句，需修改後才能送審」 |
| 匯出 | 狀態 APPROVED | 永遠 |

狀態為 REJECTED 時，頁面頂端顯示退回理由（取最新一筆 `reviewLogs`）。

頁面底部固定顯示免責聲明。

### 4.5 版本紀錄

- 列出所有版本：版本號、建立時間、高／中風險數。
- 選兩個版本可並排比較（POC 可只做並排，不做逐字差異）。

### 4.6 待審清單與審核頁

- 待審清單：`GET /copies?status=SUBMITTED`，欄位：品名、送審人、送審時間、中風險數。
- 審核頁：唯讀的標色檢視＋檢核結果清單，加上「核准」「退回」按鈕。
- 退回必填理由，彈出對話框輸入。

### 4.7 後台

- **品類**：列表＋表單（代碼、名稱、法規摘要、品牌規範、啟用）。
- **法規規則**：依品類篩選的表格，可搜尋 pattern；新增／編輯表單；CSV 匯入（上傳後顯示成功與失敗筆數及失敗原因）。
- **文案模板**：依品類與通路篩選；編輯 `template_body` 時顯示可用佔位符（`{{name}}`、`{{spec}}`、`{{ingredients}}`、`{{origin}}`、`{{sellingPoints}}`、`{{channel}}`）。

## 5. 共用元件

### 5.1 `cc-highlighted-text` 標色元件

輸入：

```ts
text = input.required<string>();          // fullText
findings = input<Finding[]>([]);
activeFindingId = input<number | null>(null);
findingClick = output<number>();
```

切割規則：

1. findings 依 `start` 排序。
2. 從 0 開始，依序切出「一般片段」與「風險片段」。
3. 後端保證 findings 不重疊；若仍遇到重疊，後面那筆的起點調整為前一筆的 `end`，並在 console 警告。
4. `start` / `end` 是 UTF-16 index，直接使用 `String.prototype.slice`，不要用 `Array.from` 或展開運算子切字串（emoji 會錯位）。
5. 換行字元 `\n` 以 CSS `white-space: pre-wrap` 呈現。
6. 用樣板 `@for` 輸出 `<span>`，不用 `innerHTML`。

### 5.2 其他

| 元件 | 用途 |
| --- | --- |
| `cc-risk-badge` | 風險標籤（HIGH 高風險／MEDIUM 中風險／HINT 提示） |
| `cc-status-badge` | 文案狀態標籤 |
| `cc-disclaimer` | 免責聲明 |
| `cc-confirm-dialog` | 確認與輸入理由對話框 |

## 6. 視覺規則

| 等級 | 標色 | 說明文字 |
| --- | --- | --- |
| HIGH | 紅色底 | 高風險：涉及醫療效能，必須修改 |
| MEDIUM | 橘色底 | 中風險：可能不實、誇張或易生誤解，建議修改 |
| HINT | 黃色底線 | 提示：需備妥佐證資料 |

顏色不可是唯一的辨識方式，標色片段旁或 tooltip 需有文字標籤。

| 狀態 | 中文 |
| --- | --- |
| DRAFT | 草稿 |
| CHECKED | 已檢核 |
| SUBMITTED | 審核中 |
| APPROVED | 已核准 |
| REJECTED | 已退回 |

## 7. 錯誤處理

由 HTTP 攔截器統一處理：

| 後端 code | 前端行為 |
| --- | --- |
| `UNAUTHORIZED` | 清除 token，導向登入頁 |
| `FORBIDDEN` | 顯示「無權限」 |
| `VALIDATION_ERROR` | 把 `details` 對應到表單欄位錯誤 |
| `INVALID_STATE` | 提示訊息並重新載入文案 |
| `HIGH_RISK_EXISTS` | 提示「仍有高風險詞句」 |
| `LLM_BAD_RESPONSE` | 提示「AI 回應異常，請再試一次」 |
| `LLM_RATE_LIMITED` | 提示「AI 服務忙碌中，請稍後再試」 |
| 其他 | 顯示後端 `message` |

## 8. 驗收

| 項目 | 標準 |
| --- | --- |
| 標色正確 | 驗收測試集 30 篇，標色位置與後端 findings 完全一致，含 emoji 與全形字 |
| 送審限制 | 有 HIGH 時送審按鈕 disabled |
| 採用建議 | 一鍵採用後產生新版本並重新檢核 |
| 角色 | 各角色只看到自己的選單；直接輸入網址會被擋 |
| 審核 | 退回必填理由，採購端可看到理由並修改重送 |
| 品類通用 | 後台新增品類後，商品表單下拉立即可選，不需改程式 |
| 響應式 | 手機寬度可完成「匯入 → 檢核 → 採用建議 → 送審」 |

## 9. 免責聲明文字

> 本系統的檢核結果僅供風險提示，不構成法律意見。「未標示風險」不代表一定合法，最終仍需人工確認。
