import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { SILENT_NOT_FOUND } from '../http/error.interceptor';
import { API_BASE_URL } from './api.config';
import { PageResponse, Product, ProductRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/products`;

  list(page: number, size: number): Observable<PageResponse<Product>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Product>>(this.url, { params });
  }

  /** 單一商品；404 不跳提示，由新增文案、編輯商品頁顯示「找不到這個商品」畫面 */
  get(id: number): Observable<Product> {
    const context = new HttpContext().set(SILENT_NOT_FOUND, true);
    return this.http.get<Product>(`${this.url}/${id}`, { context });
  }

  create(request: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.url, request);
  }

  update(id: number, request: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.url}/${id}`, request);
  }
}
