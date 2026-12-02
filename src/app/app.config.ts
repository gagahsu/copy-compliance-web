import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { errorInterceptor } from './core/http/error.interceptor';
import { ZhPaginatorIntl } from './core/i18n/zh-paginator-intl';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // withComponentInputBinding：網址參數（例如 :id）可以直接用 input() 取得
    provideRouter(routes, withComponentInputBinding()),
    // 攔截器依序執行：先加 token，再處理錯誤
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideAnimationsAsync(),
    // 分頁器文字改成中文
    { provide: MatPaginatorIntl, useClass: ZhPaginatorIntl },
  ],
};
