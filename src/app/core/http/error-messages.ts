import { HttpErrorResponse } from '@angular/common/http';

import { ErrorResponse } from '../api/models';

/** 依後端的錯誤 code 顯示中文訊息（前端 SPEC 第 7 節） */
const MESSAGES: Record<string, string> = {
  FORBIDDEN: '無權限執行這個操作',
  HIGH_RISK_EXISTS: '仍有高風險詞句，需修改後才能送審',
  LLM_BAD_RESPONSE: 'AI 回應異常，請再試一次',
  LLM_RATE_LIMITED: 'AI 服務忙碌中，請稍後再試',
};

/** 從 HttpErrorResponse 取出後端的錯誤內容；不是後端格式時回傳 null */
export function toErrorResponse(error: HttpErrorResponse): ErrorResponse | null {
  const body = error.error;
  if (body && typeof body === 'object' && 'code' in body) {
    return body as ErrorResponse;
  }
  return null;
}

/** 給使用者看的訊息 */
export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return '無法連線到伺服器，請確認後端是否已啟動';
  }
  const body = toErrorResponse(error);
  if (!body) {
    return '系統發生錯誤，請稍後再試';
  }
  return MESSAGES[body.code] ?? body.message;
}
