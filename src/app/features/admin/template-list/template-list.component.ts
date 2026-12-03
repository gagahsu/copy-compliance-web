import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { CategoryService } from '../../../core/api/category.service';
import { Category, CopyTemplate } from '../../../core/api/models';
import { TemplateService } from '../../../core/api/template.service';
import { TemplateFormData, TemplateFormDialogComponent } from '../template-form-dialog/template-form-dialog.component';

/**
 * 後台：文案模板（/admin/templates）。依品類與通路篩選，新增與編輯。
 * 樣式從 styles 內嵌改成獨立的 .scss 檔：加了手機排版後內容變多，分開比較好讀。
 */
@Component({
  selector: 'cc-template-list',
  imports: [MatTableModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatProgressBarModule, MatSelectModule],
  templateUrl: './template-list.component.html',
  styleUrl: './template-list.component.scss',
})
export class TemplateListComponent implements OnInit {
  private readonly templateService = inject(TemplateService);
  private readonly categoryService = inject(CategoryService);
  private readonly dialog = inject(MatDialog);

  readonly categories = signal<Category[]>([]);
  readonly templates = signal<CopyTemplate[]>([]);
  readonly categoryId = signal<number | null>(null);
  readonly channel = signal<string | null>(null);
  readonly displayedColumns = ['target', 'templateBody', 'version', 'enabled', 'actions'];

  /** 第一次載入完成前顯示骨架；之後重新載入時顯示進度條 */
  readonly loaded = signal(false);
  readonly loading = signal(false);
  /** API 錯誤：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);

  /** 通路選項：從目前模板資料整理出來 */
  readonly channels = computed(() => [...new Set(this.templates().map((t) => t.channel))]);
  readonly filtered = computed(() =>
    this.templates().filter(
      (t) =>
        (this.categoryId() == null || t.categoryId === this.categoryId()) &&
        (this.channel() == null || t.channel === this.channel()),
    ),
  );

  ngOnInit(): void {
    this.load();
  }

  clearFilters(): void {
    this.categoryId.set(null);
    this.channel.set(null);
  }

  openForm(template: CopyTemplate | null): void {
    const data: TemplateFormData = { template, categories: this.categories() };
    // 寬度在這裡設定（模板內容較長，比品類、規則對話框寬）；手機上最多 95% 視窗寬
    this.dialog
      .open(TemplateFormDialogComponent, { data, width: '768px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  /** 品類（篩選與表單選項用）和模板一起載入；任一個失敗就顯示錯誤畫面 */
  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.categoryService.listAll().subscribe({
      next: (list) => this.categories.set(list),
      error: () => this.loadFailed.set(true),
    });
    this.templateService.list().subscribe({
      next: (list) => {
        this.templates.set(list);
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
