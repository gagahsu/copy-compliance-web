import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // 讓整個 App 都能注入 HttpClient（只有 core/api 底下的 service 會用到）
    provideHttpClient(),
    // Angular Material 部分元件需要動畫支援
    provideAnimationsAsync(),
  ],
};
