import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from './api.config';
import { LoginRequest, LoginResponse, User } from './models';

/** 登入相關 API。只負責發請求，登入狀態由 AuthService 管理 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login`, request);
  }

  me(): Observable<User> {
    return this.http.get<User>(`${API_BASE_URL}/auth/me`);
  }
}
