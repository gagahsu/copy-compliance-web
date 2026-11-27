import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from './api.config';
import { Category, CategoryRequest } from './models';

/**
 * 品類 API。元件不直接用 HttpClient，一律透過這類 service 呼叫後端。
 */
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);

  /** 取得啟用中的品類 */
  list(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API_BASE_URL}/categories`);
  }

  /** 後台：所有品類（含停用），只有 ADMIN 可以呼叫 */
  listAll(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API_BASE_URL}/categories/all`);
  }

  create(request: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(`${API_BASE_URL}/categories`, request);
  }

  update(id: number, request: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${API_BASE_URL}/categories/${id}`, request);
  }
}
