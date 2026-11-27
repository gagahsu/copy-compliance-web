import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('登入後把 token 存進 sessionStorage，並用 /auth/me 取得使用者', () => {
    service.login('b@example.com', 'buyer123').subscribe();

    http.expectOne('/api/v1/auth/login').flush({ token: 'abc', user: { id: 1 } });
    expect(sessionStorage.getItem('cc_token')).toBe('abc');
    http.expectOne('/api/v1/auth/me').flush({ id: 1, name: '採購', email: 'b@example.com', role: 'BUYER' });

    expect(service.user()?.role).toBe('BUYER');
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('沒有 token 時 ensureUser 回傳 null，不發請求', () => {
    let result: unknown = 'not-called';
    service.ensureUser().subscribe((user) => (result = user));
    expect(result).toBeNull();
  });

  it('token 失效時 ensureUser 清除登入狀態', () => {
    sessionStorage.setItem('cc_token', 'expired');
    let result: unknown = 'not-called';
    service.ensureUser().subscribe((user) => (result = user));

    http.expectOne('/api/v1/auth/me').flush({ code: 'UNAUTHORIZED' }, { status: 401, statusText: 'Unauthorized' });

    expect(result).toBeNull();
    expect(sessionStorage.getItem('cc_token')).toBeNull();
  });
});
