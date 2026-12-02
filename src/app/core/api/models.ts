/**
 * 所有 API 的請求與回應型別都集中在這個檔案。
 * 欄位名稱必須和後端 copy-compliance-api/docs/SPEC.md 完全一致。
 */

/** 品類（GET /api/v1/categories 回傳陣列中的一筆） */
export interface Category {
  id: number;
  code: string;
  name: string;
  legalSummary: string | null;
  brandGuide: string | null;
  /** 圖片風格規範：產生商品圖 prompt 時使用 */
  imageStyleGuide: string | null;
  /** 圖片檢核規範：禁止出現的畫面元素，每行「元素｜等級｜依據｜理由」；null 時只檢核圖上文字 */
  imageCheckGuide: string | null;
  enabled: boolean;
}

/** 角色（後端 SPEC 第 2 節） */
export type Role = 'BUYER' | 'REVIEWER' | 'ADMIN';

/** 使用者（GET /auth/me） */
export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

/** POST /auth/login 請求 */
export interface LoginRequest {
  email: string;
  password: string;
}

/** POST /auth/login 回應 */
export interface LoginResponse {
  token: string;
  user: User;
}

/** 後端統一的錯誤格式（後端 SPEC 7.1） */
export interface ErrorResponse {
  code: string;
  message: string;
  details: Record<string, string>;
}

/** 分頁回應（page 從 0 開始） */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** 商品（GET /products/{id}） */
export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  spec: string | null;
  ingredients: string | null;
  origin: string | null;
  sellingPoints: string[];
  channel: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

/** POST /products、PUT /products/{id} */
export interface ProductRequest {
  categoryId: number;
  name: string;
  spec: string | null;
  ingredients: string | null;
  origin: string | null;
  sellingPoints: string[];
  channel: string;
}

/** 文案模板（GET /templates） */
export interface CopyTemplate {
  id: number;
  categoryId: number;
  categoryName: string;
  channel: string;
  templateBody: string;
  fewShotExamples: string[];
  version: number;
  enabled: boolean;
}

/** 風險等級（ALLOW 是規則庫的白名單，不會出現在檢核結果） */
export type RiskLevel = 'HIGH' | 'MEDIUM' | 'HINT';

/** 偵測來源：RULE 規則比對、LLM AI 語意判斷 */
export type Detector = 'RULE' | 'LLM';

/** 檢核結果出自哪裡：TEXT 文案、IMAGE_TEXT 商品圖上的文字、IMAGE_ELEMENT 商品圖的畫面元素 */
export type FindingSource = 'TEXT' | 'IMAGE_TEXT' | 'IMAGE_ELEMENT';

/**
 * 一筆檢核結果，end 不含。start、end 依 source 而定：
 * TEXT 是 fullText 的 UTF-16 位置、IMAGE_TEXT 是 imageText 的位置、IMAGE_ELEMENT 沒有位置（0）
 */
export interface Finding {
  id: number;
  matchedText: string;
  start: number;
  end: number;
  riskLevel: RiskLevel;
  source: FindingSource;
  detector: Detector;
  legalBasis: string;
  reason: string;
  suggestion: string | null;
}

/** 文案狀態（後端 SPEC 第 6 節） */
export type CopyStatus = 'DRAFT' | 'CHECKED' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

/** 文案來源 */
export type CopySource = 'GENERATED' | 'IMPORTED';

/** 高 / 中 / 提示各幾筆 */
export interface RiskSummary {
  high: number;
  medium: number;
  hint: number;
}

/**
 * 文案版本內容。fullText 由後端組好，標色直接使用；imagePrompt 還沒產生時為 null。
 * hasImage：有沒有附商品圖（圖片本體另外下載）；imageText：檢核時讀出的圖上文字，沒有圖或還沒檢核為 null
 */
export interface VersionContent {
  versionNo: number;
  title: string;
  bullets: string[];
  description: string;
  fullText: string;
  imagePrompt: string | null;
  hasImage: boolean;
  imageText: string | null;
  createdAt: string;
}

/** 檢核結果 */
export interface CheckResult {
  summary: RiskSummary;
  submittable: boolean;
  findings: Finding[];
}

/** 審核紀錄 */
export interface ReviewLog {
  id: number;
  reviewerName: string;
  action: 'APPROVE' | 'REJECT';
  comment: string | null;
  createdAt: string;
}

/** GET /copies/{id}。check 在 DRAFT 時為 null（最新版本還沒檢核完成） */
export interface CopyDetail {
  id: number;
  productId: number;
  productName: string;
  source: CopySource;
  status: CopyStatus;
  currentVersion: VersionContent;
  check: CheckResult | null;
  reviewLogs: ReviewLog[];
}

/** GET /copies 列表的一列 */
export interface CopySummary {
  id: number;
  productId: number;
  productName: string;
  source: CopySource;
  status: CopyStatus;
  currentVersion: number;
  title: string | null;
  createdByName: string;
  updatedAt: string;
  summary: RiskSummary;
}

/** POST /copies/generate */
export interface GenerateCopyRequest {
  productId: number;
  templateId: number;
}

/** 文案內容：標題、三點賣點、描述（POST /copies/{id}/versions） */
export interface CopyContent {
  title: string;
  bullets: string[];
  description: string;
}

/** POST /copies/import */
export interface ImportCopyRequest extends CopyContent {
  productId: number;
}

/** GET /copies/{id}/versions 的一筆：版本內容與風險筆數 */
export interface VersionSummary {
  version: VersionContent;
  summary: RiskSummary;
}

/** POST /copies/{id}/review。退回時 comment 必填 */
export interface ReviewRequest {
  action: 'APPROVE' | 'REJECT';
  comment: string | null;
}

/** POST /categories、PUT /categories/{id} */
export interface CategoryRequest {
  code: string;
  name: string;
  legalSummary: string | null;
  brandGuide: string | null;
  /** 圖片風格規範：產生商品圖 prompt 時使用 */
  imageStyleGuide: string | null;
  /** 圖片檢核規範：禁止出現的畫面元素，每行「元素｜等級｜依據｜理由」；null 時只檢核圖上文字 */
  imageCheckGuide: string | null;
  enabled: boolean;
}

/** 規則比對方式 */
export type MatchType = 'KEYWORD' | 'REGEX';

/** 規則的風險等級，多一個 ALLOW（白名單） */
export type RuleRiskLevel = RiskLevel | 'ALLOW';

/** 法規規則（GET /rules） */
export interface Rule {
  id: number;
  categoryId: number;
  categoryCode: string;
  ruleCode: string;
  matchType: MatchType;
  pattern: string;
  riskLevel: RuleRiskLevel;
  legalBasis: string;
  reason: string;
  suggestion: string | null;
  enabled: boolean;
}

/** POST /rules、PUT /rules/{id} */
export type RuleRequest = Omit<Rule, 'id' | 'categoryCode'>;

/** POST /rules/import 的結果 */
export interface RuleImportResult {
  successCount: number;
  failureCount: number;
  failures: { line: number; reason: string }[];
}

/** POST /templates、PUT /templates/{id} */
export type TemplateRequest = Omit<CopyTemplate, 'id' | 'categoryName' | 'version'>;
