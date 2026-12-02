import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { CategoryService } from '../../../core/api/category.service';
import { Category, MatchType, Rule, RuleImportResult } from '../../../core/api/models';
import { RuleService } from '../../../core/api/rule.service';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { RuleFormDialogComponent, RuleFormData } from '../rule-form-dialog/rule-form-dialog.component';

/** 比對方式的中文（畫面用語） */
const MATCH_TYPE_LABELS: Record<MatchType, string> = {
  KEYWORD: '關鍵字',
  REGEX: '正規表示式',
};

/** 後台：法規規則（/admin/rules）。依品類篩選、搜尋 pattern、新增編輯、CSV 匯入 */
@Component({
  selector: 'cc-rule-list',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    RouterLink,
    RiskBadgeComponent,
  ],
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
  readonly displayedColumns = ['ruleCode', 'pattern', 'riskLevel', 'legalBasis', 'enabled', 'actions'];

  /** 品類載入完成（才知道是不是「沒有品類」） */
  readonly categoriesLoaded = signal(false);
  /** 規則第一次載入完成前顯示骨架；之後換品類時顯示進度條 */
  readonly loaded = signal(false);
  readonly loading = signal(false);
  /** 品類或規則 API 失敗：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);
  /** CSV 上傳中：按鈕停用，避免重複匯入 */
  readonly importing = signal(false);

  /** 依關鍵字篩選 pattern（在前端篩選，規則數量不多） */
  readonly filtered = computed(() => {
    const keyword = this.keyword().trim();
    return keyword ? this.rules().filter((r) => r.pattern.includes(keyword)) : this.rules();
  });

  /** 目前選的品類名稱（空狀態、表格說明用） */
  readonly categoryName = computed(() => this.categories().find((c) => c.id === this.categoryId())?.name ?? '');

  ngOnInit(): void {
    this.loadCategories();
  }

  /** 錯誤畫面的「重新載入」：品類還沒載到就從品類開始 */
  retry(): void {
    if (this.categoriesLoaded()) {
      this.load();
    } else {
      this.loadCategories();
    }
  }

  changeCategory(categoryId: number): void {
    this.categoryId.set(categoryId);
    this.load();
  }

  matchTypeLabel(type: MatchType): string {
    return MATCH_TYPE_LABELS[type];
  }

  openForm(rule: Rule | null): void {
    const data: RuleFormData = { rule, categories: this.categories(), defaultCategoryId: this.categoryId() };
    this.dialog
      .open(RuleFormDialogComponent, { data, width: '608px', maxWidth: '95vw' })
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
    this.importing.set(true);
    this.importResult.set(null);
    // 失敗訊息由攔截器統一顯示，這裡只要把按鈕恢復
    this.ruleService.importCsv(file).subscribe({
      next: (result) => {
        this.importResult.set(result);
        this.importing.set(false);
        this.load();
      },
      error: () => this.importing.set(false),
    });
    input.value = ''; // 讓同一個檔案可以再選一次
  }

  private loadCategories(): void {
    this.loadFailed.set(false);
    this.categoryService.listAll().subscribe({
      next: (list) => {
        this.categories.set(list);
        this.categoriesLoaded.set(true);
        if (list.length > 0) {
          this.categoryId.set(list[0].id);
          this.load();
        }
      },
      error: () => this.loadFailed.set(true),
    });
  }

  private load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.ruleService.list(this.categoryId()).subscribe({
      next: (list) => {
        this.rules.set(list);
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
