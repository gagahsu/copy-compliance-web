import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { CategoryService } from '../../../core/api/category.service';
import { Category, Rule, RuleImportResult } from '../../../core/api/models';
import { RuleService } from '../../../core/api/rule.service';
import { RuleFormDialogComponent, RuleFormData } from '../rule-form-dialog/rule-form-dialog.component';

/** 後台：法規規則（/admin/rules）。依品類篩選、搜尋 pattern、新增編輯、CSV 匯入 */
@Component({
  selector: 'cc-rule-list',
  imports: [MatTableModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './rule-list.component.html',
  styleUrl: './rule-list.component.scss',
})
export class RuleListComponent implements OnInit {
  private readonly ruleService = inject(RuleService);
  private readonly categoryService = inject(CategoryService);
  private readonly dialog = inject(MatDialog);

  readonly categories = signal<Category[]>([]);
  readonly categoryId = signal<number | null>(null);
  readonly keyword = signal('');
  readonly rules = signal<Rule[]>([]);
  readonly importResult = signal<RuleImportResult | null>(null);
  readonly displayedColumns = ['ruleCode', 'matchType', 'pattern', 'riskLevel', 'legalBasis', 'enabled', 'actions'];

  /** 依關鍵字篩選 pattern（在前端篩選，規則數量不多） */
  readonly filtered = computed(() => {
    const keyword = this.keyword().trim();
    return keyword ? this.rules().filter((r) => r.pattern.includes(keyword)) : this.rules();
  });

  ngOnInit(): void {
    this.categoryService.listAll().subscribe((list) => {
      this.categories.set(list);
      if (list.length > 0) {
        this.categoryId.set(list[0].id);
      }
      this.load();
    });
  }

  changeCategory(categoryId: number): void {
    this.categoryId.set(categoryId);
    this.load();
  }

  openForm(rule: Rule | null): void {
    const data: RuleFormData = { rule, categories: this.categories(), defaultCategoryId: this.categoryId() };
    this.dialog
      .open(RuleFormDialogComponent, { data })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  onCsvSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.ruleService.importCsv(file).subscribe((result) => {
      this.importResult.set(result);
      this.load();
    });
    input.value = ''; // 讓同一個檔案可以再選一次
  }

  private load(): void {
    this.ruleService.list(this.categoryId()).subscribe((list) => this.rules.set(list));
  }
}
