import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { Role } from '../api/models';
import { AuthService } from './auth.service';

/** 需要登入：沒登入導向 /login */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.ensureUser().pipe(map((user) => (user ? true : router.createUrlTree(['/login']))));
};

/**
 * 需要特定角色：角色不符導向「無權限」頁。用法：canActivate: [roleGuard(['BUYER', 'ADMIN'])]
 * 這只是讓畫面體驗更好，真正的權限由後端檢查。
 */
export function roleGuard(roles: Role[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    return auth.ensureUser().pipe(
      map((user) => {
        if (!user) {
          return router.createUrlTree(['/login']);
        }
        return roles.includes(user.role) ? true : router.createUrlTree(['/forbidden']);
      }),
    );
  };
}

/**
 * 首頁依角色導向。不用 redirectTo 是因為 Router 會先處理 redirect 才跑 guard，
 * 那時重新整理後的 user 還沒載入（signal 是 null）；guard 可以等 ensureUser() 完成。
 */
export const homeRedirectGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth
    .ensureUser()
    .pipe(map((user) => router.parseUrl(user ? homePathOf(user.role) : '/login')));
};

/** 各角色登入後的首頁（前端 SPEC 第 2 節） */
export function homePathOf(role: Role): string {
  return role === 'REVIEWER' ? '/review' : '/copies';
}
