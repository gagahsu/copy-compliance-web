import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

import { CategoryService } from '../../../core/api/category.service';
import { Category } from '../../../core/api/models';
import { CategoryFormDialogComponent } from '../category-form-dialog/category-form-dialog.component';

/**
 * 後台：品類維護（/admin/categories）。列出所有品類（含停用），可新增與編輯。
 * 新增品類後，商品表單的品類下拉立即可選，不需要改程式。
 */
@Component({
  selector: 'cc-category-list',
  imports: [MatTableModule, MatProgressSpinnerModule, MatButtonModule],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss',
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly dialog = inject(MatDialog);

  /** 畫面狀態用 Signal 保存：值改變時，畫面會自動更新 */
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  /** 表格要顯示的欄位（順序就是畫面上的順序） */
  readonly displayedColumns = ['code', 'name', 'legalSummary', 'enabled', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  /** 開啟新增（category 為 null）或編輯的對話框，儲存後重新載入 */
  openForm(category: Category | null): void {
    this.dialog
      .open(CategoryFormDialogComponent, { data: category })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  private load(): void {
    this.categoryService.listAll().subscribe({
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
