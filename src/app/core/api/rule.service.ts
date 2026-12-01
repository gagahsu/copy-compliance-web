import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from './api.config';
import { Rule, RuleImportResult, RuleRequest } from './models';

/** 法規規則 API（ADMIN） */
@Injectable({ providedIn: 'root' })
export class RuleService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/rules`;

  list(categoryId: number | null): Observable<Rule[]> {
    let params = new HttpParams();
    if (categoryId != null) {
      params = params.set('categoryId', categoryId);
    }
    return this.http.get<Rule[]>(this.url, { params });
  }

  create(request: RuleRequest): Observable<Rule> {
    return this.http.post<Rule>(this.url, request);
  }

  update(id: number, request: RuleRequest): Observable<Rule> {
    return this.http.put<Rule>(`${this.url}/${id}`, request);
  }

  /** 上傳 CSV：用 FormData 送 multipart/form-data，欄位名稱 file */
  importCsv(file: File): Observable<RuleImportResult> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<RuleImportResult>(`${this.url}/import`, form);
  }
}
