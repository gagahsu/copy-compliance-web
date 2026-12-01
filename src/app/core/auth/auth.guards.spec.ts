import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';

import { User } from '../api/models';
import { authGuard, homePathOf, homeRedirectGuard, roleGuard } from './auth.guards';
import { AuthService } from './auth.service';

describe('路由守衛', () => {
  let authSpy: jasmine.SpyObj<AuthService>;

  function run(guard: typeof authGuard): Promise<boolean | UrlTree> {
    const result = TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Observable<boolean | UrlTree>;
    return firstValueFrom(result);
  }

  function loginAs(user: User | null): void {
    authSpy.ensureUser.and.returnValue(of(user));
  }

  beforeEach(() => {
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', ['ensureUser']);
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: authSpy }] });
  });

  it('沒登入時 authGuard 導向 /login', async () => {
    loginAs(null);
    const result = await run(authGuard);
    expect(result.toString()).toBe('/login');
  });

  it('角色不符時 roleGuard 導向 /forbidden', async () => {
    loginAs({ id: 2, name: '主管', email: 'r@example.com', role: 'REVIEWER' });
    const result = await run(roleGuard(['ADMIN']));
    expect(result.toString()).toBe('/forbidden');
  });

  it('角色符合時放行', async () => {
    loginAs({ id: 3, name: '管理員', email: 'a@example.com', role: 'ADMIN' });
    expect(await run(roleGuard(['ADMIN']))).toBeTrue();
  });

  it('各角色的首頁', () => {
    expect(homePathOf('BUYER')).toBe('/copies');
    expect(homePathOf('REVIEWER')).toBe('/review');
    expect(homePathOf('ADMIN')).toBe('/copies');
  });

  it('首頁導向：沒登入導向 /login', async () => {
    loginAs(null);
    const result = await run(homeRedirectGuard);
    expect(result.toString()).toBe('/login');
  });

  it('首頁導向：依角色導向各自的首頁', async () => {
    loginAs({ id: 1, name: '採購', email: 'b@example.com', role: 'BUYER' });
    expect((await run(homeRedirectGuard)).toString()).toBe('/copies');

    loginAs({ id: 2, name: '主管', email: 'r@example.com', role: 'REVIEWER' });
    expect((await run(homeRedirectGuard)).toString()).toBe('/review');
  });
});
