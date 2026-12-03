import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';

import { CategoryService } from '../../../core/api/category.service';
import { Category } from '../../../core/api/models';
import { CategoryFormDialogComponent } from '../category-form-dialog/category-form-dialog.component';

/**
 * 後台：品類維護（/admin/categories）。列出所有品類（含停用），可新增與編輯。
 * 新增品類後，商品表單的品類下拉立即可選，不需要改程式。
 * 載入中、錯誤、空狀態的寫法和商品列表一致。
 */
@Component({
  selector: 'cc-category-list',
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.scss',
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly dialog = inject(MatDialog);

  /** 畫面狀態用 Signal 保存：值改變時，畫面會自動更新 */
  readonly categories = signal<Category[]>([]);
  /** 第一次載入完成前顯示骨架；之後重新載入時顯示進度條 */
  readonly loaded = signal(false);
  readonly loading = signal(false);
  /** API 錯誤：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);

  /** 表格要顯示的欄位（順序就是畫面上的順序） */
  readonly displayedColumns = ['name', 'legalSummary', 'enabled', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  /** 開啟新增（category 為 null）或編輯的對話框，儲存後重新載入 */
  openForm(category: Category | null): void {
    this.dialog
      .open(CategoryFormDialogComponent, { data: category, width: '608px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.categoryService.listAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }
}
