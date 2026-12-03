import { HttpErrorResponse } from '@angular/common/http';
import { Component, Injector, afterNextRender, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { Category, MatchType, Rule, RuleRequest, RuleRiskLevel } from '../../../core/api/models';
import { RuleService } from '../../../core/api/rule.service';
import { applyServerErrors } from '../../../core/http/form-errors';

/** 對話框需要的資料：要編輯的規則（新增時為 null）與品類選項 */
export interface RuleFormData {
  rule: Rule | null;
  categories: Category[];
  defaultCategoryId: number | null;
}

/** 新增或編輯法規規則。儲存成功回傳 true */
@Component({
  selector: 'cc-rule-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  templateUrl: './rule-form-dialog.component.html',
  // 版面用 styles.scss 的 .cc-dialog-form／.cc-dialog-row（三個後台對話框共用）
})
export class RuleFormDialogComponent {
  private readonly ruleService = inject(RuleService);
  private readonly dialogRef = inject(MatDialogRef<RuleFormDialogComponent>);
  private readonly injector = inject(Injector);
  readonly data = inject<RuleFormData>(MAT_DIALOG_DATA);
  readonly saving = signal(false);
  /** 後端回傳、但對不到欄位的錯誤訊息，顯示在表單最下方 */
  readonly otherErrors = signal<string[]>([]);

  readonly matchTypes: { value: MatchType; label: string }[] = [
    { value: 'KEYWORD', label: 'KEYWORD（包含這段文字）' },
    { value: 'REGEX', label: 'REGEX（正規表示式）' },
  ];
  readonly riskLevels: { value: RuleRiskLevel; label: string }[] = [
    { value: 'HIGH', label: 'HIGH 高風險' },
    { value: 'MEDIUM', label: 'MEDIUM 中風險' },
    { value: 'HINT', label: 'HINT 提示' },
    { value: 'ALLOW', label: 'ALLOW 白名單（可使用的詞句）' },
  ];

  private readonly rule = this.data.rule;
  readonly form = inject(FormBuilder).nonNullable.group({
    // 沒有預設品類時是 0（沒選），用 min(1) 擋下
    categoryId: [this.rule?.categoryId ?? this.data.defaultCategoryId ?? 0, [Validators.required, Validators.min(1)]],
    ruleCode: [this.rule?.ruleCode ?? '', [Validators.required, Validators.maxLength(30)]],
    matchType: [this.rule?.matchType ?? ('KEYWORD' as MatchType), Validators.required],
    pattern: [this.rule?.pattern ?? '', [Validators.required, Validators.maxLength(200)]],
    riskLevel: [this.rule?.riskLevel ?? ('HIGH' as RuleRiskLevel), Validators.required],
    legalBasis: [this.rule?.legalBasis ?? '', [Validators.required, Validators.maxLength(100)]],
    reason: [this.rule?.reason ?? '', [Validators.required, Validators.maxLength(300)]],
    suggestion: [this.rule?.suggestion ?? '', Validators.maxLength(300)],
    enabled: [this.rule?.enabled ?? true],
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }
    const v = this.form.getRawValue();
    const request: RuleRequest = { ...v, suggestion: v.suggestion || null };
    const action = this.rule ? this.ruleService.update(this.rule.id, request) : this.ruleService.create(request);
    this.saving.set(true);
    this.otherErrors.set([]);
    action.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.otherErrors.set(applyServerErrors(this.form, error));
        this.focusFirstInvalid();
      },
    });
  }

  /** 把游標放到第一個有錯的欄位，鍵盤與螢幕閱讀器使用者才知道要改哪裡 */
  private focusFirstInvalid(): void {
    afterNextRender(
      () => document.querySelector<HTMLElement>('#rule-form .ng-invalid:is(input, textarea, mat-select)')?.focus(),
      { injector: this.injector },
    );
  }
}
