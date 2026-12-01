import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';

import { toErrorResponse } from './error-messages';

/**
 * 把後端 VALIDATION_ERROR 的 details（欄位 → 訊息）放到表單欄位上，
 * 樣板用 control.getError('server') 顯示。對不到欄位的訊息回傳出來，由畫面另外顯示。
 */
export function applyServerErrors(form: FormGroup, error: HttpErrorResponse): string[] {
  const body = toErrorResponse(error);
  if (!body || body.code !== 'VALIDATION_ERROR') {
    return [];
  }
  const unmatched: string[] = [];
  for (const [field, message] of Object.entries(body.details ?? {})) {
    const control: AbstractControl | null = form.get(field);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
    } else {
      unmatched.push(message);
    }
  }
  return unmatched;
}
