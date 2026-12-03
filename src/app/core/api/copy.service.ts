import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { SILENT_NOT_FOUND } from '../http/error.interceptor';
import { API_BASE_URL } from './api.config';
import {
  CopyContent,
  CopyDetail,
  CopyStatus,
  CopySummary,
  GenerateCopyRequest,
  ImportCopyRequest,
  PageResponse,
  ReviewRequest,
  VersionSummary,
} from './models';

@Injectable({ providedIn: 'root' })
export class CopyService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/copies`;

  /** status 不傳代表全部狀態 */
  list(status: CopyStatus | null, page: number, size: number): Observable<PageResponse<CopySummary>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<PageResponse<CopySummary>>(this.url, { params });
  }

  /** 單一文案；404 不跳提示，由文案編輯器、審核頁顯示「找不到這份文案」畫面 */
  get(id: number): Observable<CopyDetail> {
    const context = new HttpContext().set(SILENT_NOT_FOUND, true);
    return this.http.get<CopyDetail>(`${this.url}/${id}`, { context });
  }

  /** 所有版本（舊到新） */
  versions(id: number): Observable<VersionSummary[]> {
    return this.http.get<VersionSummary[]>(`${this.url}/${id}/versions`);
  }

  generate(request: GenerateCopyRequest): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/generate`, request);
  }

  importCopy(request: ImportCopyRequest): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/import`, request);
  }

  check(id: number): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/${id}/check`, {});
  }

  addVersion(id: number, content: CopyContent): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/${id}/versions`, content);
  }

  /**
   * 上傳商品圖（multipart，欄位 file）：後端以目前文字＋新圖片建立新版本並自動檢核。
   * 只收 JPEG、PNG、WebP，5 MB 以內，否則後端回 400 VALIDATION_ERROR
   */
  uploadImage(id: number, file: File): Observable<CopyDetail> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<CopyDetail>(`${this.url}/${id}/image`, form);
  }

  /** 移除商品圖：建立沒有圖片的新版本並自動檢核 */
  removeImage(id: number): Observable<CopyDetail> {
    return this.http.delete<CopyDetail>(`${this.url}/${id}/image`);
  }

  /** 下載某個版本的商品圖（要帶 token，所以用 HttpClient 取 Blob，不能直接放在 <img src>） */
  image(id: number, versionNo: number): Observable<Blob> {
    return this.http.get(`${this.url}/${id}/versions/${versionNo}/image`, { responseType: 'blob' });
  }

  /** 依核准的定稿產生圖文 prompt（存在該版本上）；未核准時後端回 409 INVALID_STATE */
  generateImagePrompt(id: number): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/${id}/image-prompt`, {});
  }

  /** 送審：有 HIGH 時後端回 422 HIGH_RISK_EXISTS */
  submit(id: number): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/${id}/submit`, {});
  }

  /** 核准或退回（REVIEWER、ADMIN） */
  review(id: number, request: ReviewRequest): Observable<CopyDetail> {
    return this.http.post<CopyDetail>(`${this.url}/${id}/review`, request);
  }

  /** 匯出定稿：回傳檔案內容（Blob），由畫面觸發下載 */
  export(id: number, format: 'txt' | 'csv'): Observable<Blob> {
    return this.http.get(`${this.url}/${id}/export`, { params: { format }, responseType: 'blob' });
  }
}
