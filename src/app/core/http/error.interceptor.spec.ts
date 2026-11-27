import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';

import { authInterceptor } from '../auth/auth.interceptor';
import { NotificationService } from '../notify/notification.service';
import { errorInterceptor } from './error.interceptor';

describe('authInterceptor 與 errorInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let notify: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    sessionStorage.clear();
    notify = jasmine.createSpyObj<NotificationService>('NotificationService', ['error', 'info']);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: notify },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  it('有 token 時自動加上 Authorization header', () => {
    sessionStorage.setItem('cc_token', 'abc');
    http.get('/api/v1/categories').subscribe();

    const req = controller.expectOne('/api/v1/categories');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('401 時清除 token 並導向登入頁', () => {
    sessionStorage.setItem('cc_token', 'abc');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    http.get('/api/v1/categories').subscribe({ error: () => undefined });
    controller.expectOne('/api/v1/categories').flush({ code: 'UNAUTHORIZED' }, { status: 401, statusText: '' });

    expect(sessionStorage.getItem('cc_token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('依錯誤 code 顯示中文訊息', () => {
    http.post('/api/v1/copies/1/submit', {}).subscribe({ error: () => undefined });
    controller
      .expectOne('/api/v1/copies/1/submit')
      .flush({ code: 'HIGH_RISK_EXISTS', message: 'x', details: {} }, { status: 422, statusText: '' });

    expect(notify.error).toHaveBeenCalledWith('仍有高風險詞句，需修改後才能送審');
  });
});
