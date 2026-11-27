import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

/** 對話框的設定。requireReason 為 true 時會出現必填的理由欄位 */
export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText: string;
  requireReason?: boolean;
  reasonLabel?: string;
}

/**
 * 確認對話框。關閉時回傳：
 * - 取消：undefined
 * - 確認：requireReason 時回傳理由字串，否則回傳 true
 * 用法：dialog.open(ConfirmDialogComponent, { data }).afterClosed().subscribe(...)
 */
@Component({
  selector: 'cc-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
      @if (data.requireReason) {
        <mat-form-field appearance="outline" class="reason">
          <mat-label>{{ data.reasonLabel ?? '理由' }}</mat-label>
          <textarea matInput id="reason" [formControl]="reason" rows="3"></textarea>
          @if (reason.hasError('required')) {
            <mat-error>必須填寫理由</mat-error>
          } @else if (reason.hasError('maxlength')) {
            <mat-error>最多 500 字</mat-error>
          }
        </mat-form-field>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>取消</button>
      <button mat-flat-button type="button" (click)="confirm()">{{ data.confirmText }}</button>
    </mat-dialog-actions>
  `,
  styles: `
    .reason {
      width: 100%;
    }
  `,
})
export class ConfirmDialogComponent {
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);

  readonly reason = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(500)],
  });

  confirm(): void {
    if (!this.data.requireReason) {
      this.dialogRef.close(true);
      return;
    }
    if (this.reason.invalid || this.reason.value.trim() === '') {
      this.reason.setErrors({ required: true });
      this.reason.markAsTouched();
      return;
    }
    this.dialogRef.close(this.reason.value.trim());
  }
}
