import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from './api.config';
import { CopyTemplate, TemplateRequest } from './models';

@Injectable({ providedIn: 'root' })
export class TemplateService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/templates`;

  /** categoryId 不傳代表全部品類 */
  list(categoryId?: number): Observable<CopyTemplate[]> {
    let params = new HttpParams();
    if (categoryId != null) {
      params = params.set('categoryId', categoryId);
    }
    return this.http.get<CopyTemplate[]>(this.url, { params });
  }

  create(request: TemplateRequest): Observable<CopyTemplate> {
    return this.http.post<CopyTemplate>(this.url, request);
  }

  update(id: number, request: TemplateRequest): Observable<CopyTemplate> {
    return this.http.put<CopyTemplate>(`${this.url}/${id}`, request);
  }
}
