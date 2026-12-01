import { CopyStatus, RiskLevel } from '../core/api/models';

/** 風險等級的顯示文字（前端 SPEC 第 6 節）。這是畫面用語，不是法規內容 */
export const RISK_LABELS: Record<RiskLevel, { short: string; description: string }> = {
  HIGH: { short: '高風險', description: '高風險：涉及醫療效能，必須修改' },
  MEDIUM: { short: '中風險', description: '中風險：可能不實、誇張或易生誤解，建議修改' },
  HINT: { short: '提示', description: '提示：需備妥佐證資料' },
};

/** 文案狀態的中文 */
export const STATUS_LABELS: Record<CopyStatus, string> = {
  DRAFT: '草稿',
  CHECKED: '已檢核',
  SUBMITTED: '審核中',
  APPROVED: '已核准',
  REJECTED: '已退回',
};
