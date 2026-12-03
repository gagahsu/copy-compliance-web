import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

/**
 * 分頁器的中文文字。Material 預設是英文（Items per page、1 – 20 of 35），
 * 在 app.config.ts 用這個類別取代，全站的 mat-paginator 都會套用。
 */
@Injectable()
export class ZhPaginatorIntl extends MatPaginatorIntl {
  override itemsPerPageLabel = '每頁筆數';
  override nextPageLabel = '下一頁';
  override previousPageLabel = '上一頁';
  override firstPageLabel = '第一頁';
  override lastPageLabel = '最後一頁';

  /** 例：第 1 – 20 筆，共 35 筆 */
  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    if (length === 0 || pageSize === 0) {
      return '共 0 筆';
    }
    const start = page * pageSize + 1;
    const end = Math.min(start + pageSize - 1, length);
    return `第 ${start} – ${end} 筆，共 ${length} 筆`;
  };
}
