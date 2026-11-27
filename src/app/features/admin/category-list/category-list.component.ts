import { Component, OnInit, inject, signal } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

import { CategoryService } from '../../../core/api/category.service';
import { Category } from '../../../core/api/models';

/**
 * 後台：品類列表頁（/admin/categories）。
 * 目前只做「查詢與顯示」，新增與編輯在後續章節加入。
 */
@Component({
  selector: 'cc-category-list',
  imports: [MatTableModule, MatProgressSpinnerModule],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss',
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  /** 畫面狀態用 Signal 保存：值改變時，畫面會自動更新 */
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  /** 表格要顯示的欄位（順序就是畫面上的順序） */
  readonly displayedColumns = ['code', 'name', 'legalSummary', 'enabled'];

  ngOnInit(): void {
    this.categoryService.list().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('無法取得品類資料，請確認後端是否已啟動');
        this.loading.set(false);
      },
    });
  }
}
