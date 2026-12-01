import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopyContent, CopyDetail, Finding } from '../../../core/api/models';
import { NotificationService } from '../../../core/notify/notification.service';
import { DisclaimerComponent } from '../../../shared/disclaimer/disclaimer.component';
import { HighlightedTextComponent } from '../../../shared/highlighted-text/highlighted-text.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { applyReplacement, extractReplacement } from '../copy-text';
import { FindingListComponent } from '../finding-list/finding-list.component';

/**
 * 文案編輯器（/copies/:id），前端最核心的頁面（前端 SPEC 4.4）。
 * 左欄：狀態、檢核摘要、標色檢視（或編輯表單）；右欄：檢核結果清單。
 */
@Component({
  selector: 'cc-copy-editor',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatTooltipModule,
    HighlightedTextComponent,
    FindingListComponent,
    StatusBadgeComponent,
    DisclaimerComponent,
  ],
  templateUrl: './copy-editor.component.html',
  styleUrl: './copy-editor.component.scss',
})
export class CopyEditorComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly copyService = inject(CopyService);
  private readonly notify = inject(NotificationService);

  readonly id = input.required<string>();

  readonly copy = signal<CopyDetail | null>(null);
  readonly activeFindingId = signal<number | null>(null);
  readonly editing = signal(false);
  readonly busy = signal(false);

  readonly findings = computed(() => this.copy()?.check?.findings ?? []);
  /** 可以新增版本的狀態 */
  readonly editable = computed(() => ['DRAFT', 'CHECKED', 'REJECTED'].includes(this.copy()?.status ?? ''));
  /** 退回時顯示最新一筆審核紀錄的理由 */
  readonly rejectReason = computed(() => {
    const copy = this.copy();
    return copy?.status === 'REJECTED' ? (copy.reviewLogs[0]?.comment ?? null) : null;
  });

  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    bullets: this.fb.array([0, 1, 2].map(() => this.fb.control('', [Validators.required, Validators.maxLength(100)]))),
    description: ['', Validators.required],
  });

  get bullets(): FormArray<FormControl<string>> {
    return this.form.controls.bullets;
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.copyService.get(Number(this.id())).subscribe((copy) => this.copy.set(copy));
  }

  /** 點標色片段：右欄捲動到對應的說明 */
  selectFinding(findingId: number): void {
    this.activeFindingId.set(findingId);
    document.getElementById('finding-' + findingId)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  startEdit(): void {
    const version = this.copy()!.currentVersion;
    this.form.setValue({ title: version.title, bullets: version.bullets, description: version.description });
    this.editing.set(true);
  }

  saveVersion(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitVersion(this.form.getRawValue(), '已儲存新版本並重新檢核');
  }

  recheck(): void {
    this.run(this.copyService.check(Number(this.id())), '檢核完成');
  }

  /** 採用建議：把該片段換成建議文字，存成新版本（後端會自動重新檢核） */
  adoptSuggestion(finding: Finding): void {
    const replacement = extractReplacement(finding.suggestion);
    const content = replacement ? applyReplacement(this.copy()!.currentVersion, finding, replacement) : null;
    if (!content) {
      this.copySuggestion(finding);
      return;
    }
    this.submitVersion(content, `已把「${finding.matchedText}」改為「${replacement}」並重新檢核`);
  }

  /** 送審：只有 CHECKED 且沒有 HIGH 時按鈕才能按 */
  submit(): void {
    this.run(this.copyService.submit(Number(this.id())), '已送出審核');
  }

  /** 匯出：用 Blob 建立暫時的下載連結（因為要帶 token，不能直接用 <a href>） */
  exportFile(format: 'txt' | 'csv'): void {
    this.copyService.export(Number(this.id()), format).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `copy-${this.id()}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  copySuggestion(finding: Finding): void {
    navigator.clipboard
      .writeText(finding.suggestion ?? '')
      .then(() => this.notify.info('已複製改寫建議'))
      .catch(() => this.notify.error('無法複製，請手動選取文字'));
  }

  private submitVersion(content: CopyContent, message: string): void {
    this.run(this.copyService.addVersion(Number(this.id()), content), message, () => this.editing.set(false));
  }

  /** 執行會改變文案的動作：期間按鈕停用，成功後更新畫面；狀態衝突時重新載入 */
  private run(action: ReturnType<CopyService['get']>, message: string, onSuccess?: () => void): void {
    this.busy.set(true);
    action.subscribe({
      next: (copy) => {
        this.copy.set(copy);
        this.activeFindingId.set(null);
        this.busy.set(false);
        onSuccess?.();
        this.notify.info(message);
      },
      error: () => {
        this.busy.set(false);
        this.load(); // INVALID_STATE 或 LLM 失敗時，重新載入最新狀態
      },
    });
  }
}
