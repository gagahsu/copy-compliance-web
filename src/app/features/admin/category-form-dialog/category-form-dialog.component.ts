import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { CategoryService } from '../../../core/api/category.service';
import { Category, CategoryRequest } from '../../../core/api/models';
import { applyServerErrors } from '../../../core/http/form-errors';

/** 新增或編輯品類的對話框。data 是要編輯的品類；新增時為 null。儲存成功回傳 true */
@Component({
  selector: 'cc-category-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, MatButtonModule],
  templateUrl: './category-form-dialog.component.html',
  styles: `
    .form { display: flex; flex-direction: column; gap: 4px; min-width: min(560px, 80vw); }
  `,
})
export class CategoryFormDialogComponent {
  private readonly categoryService = inject(CategoryService);
  private readonly dialogRef = inject(MatDialogRef<CategoryFormDialogComponent>);
  readonly category = inject<Category | null>(MAT_DIALOG_DATA);
  readonly saving = signal(false);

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
    action.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        applyServerErrors(this.form, error);
      },
    });
  }
}
