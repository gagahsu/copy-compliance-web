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
  enabled: boolean;
}
