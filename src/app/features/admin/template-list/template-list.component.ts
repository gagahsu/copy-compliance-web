import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { CategoryService } from '../../../core/api/category.service';
import { Category, CopyTemplate } from '../../../core/api/models';
import { TemplateService } from '../../../core/api/template.service';
import { TemplateFormData, TemplateFormDialogComponent } from '../template-form-dialog/template-form-dialog.component';

/** 後台：文案模板（/admin/templates）。依品類與通路篩選，新增與編輯 */
@Component({
  selector: 'cc-template-list',
  imports: [MatTableModule, MatButtonModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './template-list.component.html',
  styles: `
    .filters { display: flex; gap: 12px; flex-wrap: wrap; margin: 12px 0; }
    .body { max-width: 480px; white-space: pre-wrap; display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin: 8px 0; }
  `,
})
export class TemplateListComponent implements OnInit {
  private readonly templateService = inject(TemplateService);
  private readonly categoryService = inject(CategoryService);
  private readonly dialog = inject(MatDialog);

  readonly categories = signal<Category[]>([]);
  readonly templates = signal<CopyTemplate[]>([]);
  readonly categoryId = signal<number | null>(null);
  readonly channel = signal<string | null>(null);
  readonly displayedColumns = ['categoryName', 'channel', 'templateBody', 'version', 'enabled', 'actions'];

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
    this.categoryService.listAll().subscribe((list) => this.categories.set(list));
    this.load();
  }

  openForm(template: CopyTemplate | null): void {
    const data: TemplateFormData = { template, categories: this.categories() };
    this.dialog
      .open(TemplateFormDialogComponent, { data, maxWidth: '95vw' })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  private load(): void {
    this.templateService.list().subscribe((list) => this.templates.set(list));
  }
}
