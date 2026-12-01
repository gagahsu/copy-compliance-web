import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';

import { AuthApiService } from '../api/auth-api.service';
import { User } from '../api/models';

const TOKEN_KEY = 'cc_token';

/**
 * 登入狀態：token 存在 sessionStorage（關掉分頁就登出），目前使用者存在 signal。
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  /** 目前登入的使用者；null 代表還沒登入或還沒載入 */
  readonly user = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.user() !== null);

  token(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  /** 登入：存 token，再呼叫 /auth/me 取得使用者與角色（前端 SPEC 4.1） */
  login(email: string, password: string): Observable<User> {
    return this.authApi.login({ email, password }).pipe(
      tap((response) => sessionStorage.setItem(TOKEN_KEY, response.token)),
      switchMap(() => this.authApi.me()),
      tap((user) => this.user.set(user)),
    );
  }

  /**
   * 確保已載入使用者：已經有就直接回傳；有 token 就呼叫 /auth/me；都沒有回傳 null。
   * 重新整理頁面後 signal 會清空，但 sessionStorage 的 token 還在，所以需要這個方法。
   */
  ensureUser(): Observable<User | null> {
    const current = this.user();
    if (current) {
      return of(current);
    }
    if (!this.token()) {
      return of(null);
    }
    return this.authApi.me().pipe(
      tap((user) => this.user.set(user)),
      catchError(() => {
        this.clearSession();
        return of(null);
      }),
      map((user) => user),
    );
  }

  /** 清除登入狀態（登出、token 過期時使用） */
  clearSession(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
  }
}
