import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../notify/notification.service';
import { errorMessage } from './error-messages';

/**
 * 請求帶上這個標記時，404 不跳提示：頁面會自己顯示「找不到」的畫面，避免同一件事講兩次。
 * 用法：http.get(url, { context: new HttpContext().set(SILENT_NOT_FOUND, true) })
 */
export const SILENT_NOT_FOUND = new HttpContextToken<boolean>(() => false);

/**
 * 統一處理 API 錯誤：
 * - 401：清除登入狀態，導回登入頁（登入 API 本身的 401 交給登入頁顯示）
 * - 404 且請求帶 SILENT_NOT_FOUND：不提示，交給頁面處理
 * - 其他：顯示中文提示
 * 處理完仍把錯誤往下丟，讓元件可以做自己的事（例如把欄位錯誤顯示在表單上）。
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isLoginRequest = req.url.endsWith('/auth/login');
      const silentNotFound = error.status === 404 && req.context.get(SILENT_NOT_FOUND);
      if (error.status === 401 && !isLoginRequest) {
        auth.clearSession();
        router.navigate(['/login']);
      } else if (!isLoginRequest && !silentNotFound) {
        notify.error(errorMessage(error));
      }
      return throwError(() => error);
    }),
  );
};
