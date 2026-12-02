import { HttpErrorResponse } from '@angular/common/http';
import { Component, Injector, afterNextRender, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { CategoryService } from '../../../core/api/category.service';
import { Category, CategoryRequest } from '../../../core/api/models';
import { applyServerErrors } from '../../../core/http/form-errors';

/**
 * 新增或編輯品類的對話框。data 是要編輯的品類；新增時為 null。儲存成功回傳 true。
 * 版面用 styles.scss 的 .cc-dialog-form（三個後台對話框共用），所以這裡沒有自己的樣式。
 */
@Component({
  selector: 'cc-category-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatButtonModule],
  templateUrl: './category-form-dialog.component.html',
})
export class CategoryFormDialogComponent {
  private readonly categoryService = inject(CategoryService);
  private readonly dialogRef = inject(MatDialogRef<CategoryFormDialogComponent>);
  private readonly injector = inject(Injector);
  readonly category = inject<Category | null>(MAT_DIALOG_DATA);
  readonly saving = signal(false);
  /** 後端回傳、但對不到欄位的錯誤訊息，顯示在表單最下方 */
  readonly otherErrors = signal<string[]>([]);

  readonly form = inject(FormBuilder).nonNullable.group({
    code: [this.category?.code ?? '', [Validators.required, Validators.pattern(/^[A-Z][A-Z0-9_]{1,29}$/)]],
    name: [this.category?.name ?? '', [Validators.required, Validators.maxLength(50)]],
    legalSummary: [this.category?.legalSummary ?? ''],
    brandGuide: [this.category?.brandGuide ?? ''],
    imageStyleGuide: [this.category?.imageStyleGuide ?? ''],
    imageCheckGuide: [this.category?.imageCheckGuide ?? ''],
    enabled: [this.category?.enabled ?? true],
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }
    const v = this.form.getRawValue();
    const request: CategoryRequest = {
      ...v,
      legalSummary: v.legalSummary || null,
      brandGuide: v.brandGuide || null,
      imageStyleGuide: v.imageStyleGuide || null,
      imageCheckGuide: v.imageCheckGuide || null,
    };
    const action = this.category
      ? this.categoryService.update(this.category.id, request)
      : this.categoryService.create(request);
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
      () => document.querySelector<HTMLElement>('#category-form .ng-invalid:is(input, textarea, mat-select)')?.focus(),
      { injector: this.injector },
    );
  }
}
