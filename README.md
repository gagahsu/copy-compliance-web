# copy-compliance-web

商品文案生成＋法規檢核系統的前端（Angular）。

採購人員在這裡填寫商品資料、生成或匯入文案、查看法規風險標色並採用改寫建議，再送主管審核；管理員可維護品類、法規規則與文案模板。

後端專案：[copy-compliance-api](../copy-compliance-api)

## 功能

- 登入與角色導向的選單（採購、審核主管、管理員）
- 商品資料表單（不需撰寫提示詞）
- 文案生成、匯入廠商現成文案
- 文案編輯器：法規風險標色、條文依據與理由、一鍵採用改寫
- 版本紀錄
- 送審、審核（核准／退回）、匯出定稿
- 後台：品類、法規規則（含 CSV 匯入）、文案模板維護

## 技術棧

| 項目 | 選用 |
| --- | --- |
| 框架 | Angular 19（standalone components、Signals） |
| 語言 | TypeScript（strict mode） |
| 路由與守衛 | Angular Router、functional guards |
| HTTP | HttpClient＋functional interceptors（JWT、錯誤處理） |
| 表單 | Reactive Forms |
| UI | Angular Material |
| 測試 | Angular 預設測試工具 |

## 快速開始

### 1. 前置需求

- Node.js 20 或 22 LTS
- Angular CLI 19：`npm install -g @angular/cli@19`
- 後端 `copy-compliance-api` 已在 `http://localhost:8080` 啟動

### 2. 安裝與啟動

```bash
npm install
npm start
```

開啟 <http://localhost:4200>。開發時透過 `proxy.conf.json` 把 `/api` 轉到後端，不需處理 CORS。

### 3. 預設帳號

後端種子資料內建 buyer、reviewer、admin 三個帳號，密碼見後端 `.env.example`。

### 4. 測試與建置

```bash
npm test
npm run build
```

## 專案結構

```
src/app/
├── core/          驗證、攔截器、守衛、API 型別
├── shared/        共用元件（風險標籤、免責聲明、確認對話框）
├── features/
│   ├── auth/      登入
│   ├── products/  商品列表與表單
│   ├── copies/    文案列表、文案編輯器、版本紀錄
│   ├── review/    待審清單、審核頁
│   └── admin/     品類、規則、模板維護
└── app.routes.ts
```

## 文件

- [docs/SPEC.md](docs/SPEC.md)：前端規格書（頁面、元件、標色規則）
- 教學：前後端交錯的逐步教學放在後端 repo 的 `copy-compliance-api/docs/tutorial/index.html`
- [CLAUDE.md](CLAUDE.md)：給 Claude Code 的專案開發指引
- API 規格以後端 `copy-compliance-api/docs/SPEC.md` 為準

## 免責聲明

本系統的檢核結果僅供風險提示，不構成法律意見。「未標示風險」不代表一定合法，最終仍需人工確認。
