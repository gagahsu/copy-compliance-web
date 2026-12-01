import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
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

/** 新增或編輯文案模板。儲存成功回傳 true */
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
    .form { display: flex; flex-direction: column; gap: 4px; min-width: min(720px, 85vw); }
    .row { display: flex; gap: 12px; flex-wrap: wrap; }
    .row mat-form-field { flex: 1 1 200px; }
    .placeholders { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 12px; }
    .placeholders code { background: #eef3ff; padding: 2px 6px; border-radius: 4px; }
    .example { display: flex; gap: 8px; align-items: flex-start; }
    .example mat-form-field { flex: 1; }
  `,
})
export class TemplateFormDialogComponent {
  private readonly templateService = inject(TemplateService);
  private readonly dialogRef = inject(MatDialogRef<TemplateFormDialogComponent>);
  private readonly fb = inject(FormBuilder).nonNullable;
  readonly data = inject<TemplateFormData>(MAT_DIALOG_DATA);
  readonly placeholders = PLACEHOLDERS;
  readonly saving = signal(false);

  private readonly template = this.data.template;
  readonly form = this.fb.group({
    categoryId: [this.template?.categoryId ?? this.data.categories[0]?.id ?? 0, Validators.required],
    channel: [this.template?.channel ?? '', [Validators.required, Validators.maxLength(30)]],
    templateBody: [this.template?.templateBody ?? '', Validators.required],
    fewShotExamples: this.fb.array((this.template?.fewShotExamples ?? ['']).map((e) => this.newExample(e))),
    enabled: [this.template?.enabled ?? true],
  });

  get examples(): FormArray<FormControl<string>> {
    return this.form.controls.fewShotExamples;
  }

  addExample(): void {
    if (this.examples.length < 3) {
      this.examples.push(this.newExample(''));
    }
  }

  removeExample(index: number): void {
    this.examples.removeAt(index);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const request: TemplateRequest = this.form.getRawValue();
    const action = this.template
      ? this.templateService.update(this.template.id, request)
      : this.templateService.create(request);
    this.saving.set(true);
    action.subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        applyServerErrors(this.form, error);
      },
    });
  }

  private newExample(value: string): FormControl<string> {
    return this.fb.control(value, Validators.required);
  }
}
