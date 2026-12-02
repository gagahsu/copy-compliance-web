import { HttpErrorResponse } from '@angular/common/http';
import { Component, Injector, afterNextRender, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { Category, CopyTemplate, TemplateRequest } from '../../../core/api/models';
import { TemplateService } from '../../../core/api/template.service';
import { applyServerErrors } from '../../../core/http/form-errors';

export interface TemplateFormData {
  template: CopyTemplate | null;
  categories: Category[];
}

/** 模板可用的佔位符（前端 SPEC 4.7），會被換成商品資料 */
const PLACEHOLDERS = ['{{name}}', '{{spec}}', '{{ingredients}}', '{{origin}}', '{{sellingPoints}}', '{{channel}}'];

/**
 * 新增或編輯文案模板。儲存成功回傳 true。
 * 表單版面用 styles.scss 的 .cc-dialog-form（三個後台對話框共用），這裡只放模板特有的部分。
 */
@Component({
  selector: 'cc-template-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './template-form-dialog.component.html',
  styles: `
    /* 佔位符：說明文字和代碼排在一起，窄時換行 */
    .placeholders {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--cc-space-xs) var(--cc-space-sm);
      margin-bottom: var(--cc-space-md);
    }

    /* 範例：輸入框＋刪除鈕，刪除鈕和輸入框第一行對齊 */
    .example {
      display: flex;
      align-items: flex-start;
      gap: var(--cc-space-xs);
    }
    .example mat-form-field {
      flex: 1;
      min-width: 0;
    }
    .remove {
      flex: none;
      margin-top: var(--cc-space-xs);
    }
  `,
})
export class TemplateFormDialogComponent {
  private readonly templateService = inject(TemplateService);
  private readonly dialogRef = inject(MatDialogRef<TemplateFormDialogComponent>);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly injector = inject(Injector);
  readonly data = inject<TemplateFormData>(MAT_DIALOG_DATA);
  readonly placeholders = PLACEHOLDERS;
  readonly maxExamples = 3;
  readonly saving = signal(false);
  /** 後端回傳、但對不到欄位的錯誤訊息，顯示在表單最下方 */
  readonly otherErrors = signal<string[]>([]);

  private readonly template = this.data.template;
  readonly form = this.fb.group({
    // 沒有品類可選時是 0（沒選），用 min(1) 擋下
    categoryId: [this.template?.categoryId ?? this.data.categories[0]?.id ?? 0, [Validators.required, Validators.min(1)]],
    channel: [this.template?.channel ?? '', [Validators.required, Validators.maxLength(30)]],
    templateBody: [this.template?.templateBody ?? '', Validators.required],
    fewShotExamples: this.fb.array((this.template?.fewShotExamples ?? ['']).map((e) => this.newExample(e))),
    enabled: [this.template?.enabled ?? true],
  });

  get examples(): FormArray<FormControl<string>> {
    return this.form.controls.fewShotExamples;
  }

  canAddExample(): boolean {
    return this.examples.length < this.maxExamples;
  }

  addExample(): void {
    if (this.canAddExample()) {
      this.examples.push(this.newExample(''));
      // 新增後把游標放到新的欄位，鍵盤使用者可以直接輸入
      this.focusLater('template-example-' + (this.examples.length - 1));
    }
  }

  removeExample(index: number): void {
    this.examples.removeAt(index);
    // 刪除後焦點不能留在已消失的按鈕上：移到前一篇，全部刪光就移到「新增範例」
    this.focusLater(this.examples.length > 0 ? 'template-example-' + Math.max(index - 1, 0) : 'add-example');
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }
    const request: TemplateRequest = this.form.getRawValue();
    const action = this.template
      ? this.templateService.update(this.template.id, request)
      : this.templateService.create(request);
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

  private newExample(value: string): FormControl<string> {
    return this.fb.control(value, Validators.required);
  }

  private focusLater(elementId: string): void {
    afterNextRender(() => document.getElementById(elementId)?.focus(), { injector: this.injector });
  }

  /** 把游標放到第一個有錯的欄位，鍵盤與螢幕閱讀器使用者才知道要改哪裡 */
  private focusFirstInvalid(): void {
    afterNextRender(
      () => document.querySelector<HTMLElement>('#template-form .ng-invalid:is(input, textarea, mat-select)')?.focus(),
      { injector: this.injector },
    );
  }
}
