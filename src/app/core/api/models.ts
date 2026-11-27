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
