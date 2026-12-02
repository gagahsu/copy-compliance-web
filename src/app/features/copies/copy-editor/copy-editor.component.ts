import { HttpErrorResponse } from '@angular/common/http';
import { Component, Injector, OnInit, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopyContent, CopyDetail, Finding } from '../../../core/api/models';
import { NotificationService } from '../../../core/notify/notification.service';
import { CopyImageComponent } from '../../../shared/copy-image/copy-image.component';
import { DisclaimerComponent } from '../../../shared/disclaimer/disclaimer.component';
import { HighlightedTextComponent } from '../../../shared/highlighted-text/highlighted-text.component';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { applyReplacement, extractReplacement, locateFinding } from '../copy-text';
import { FindingListComponent } from '../finding-list/finding-list.component';

/**
 * 文案編輯器（/copies/:id），前端最核心的頁面（前端 SPEC 4.4）。
 * 左欄：狀態、檢核摘要、標色檢視（或編輯表單）、商品圖；右欄：檢核結果清單（含圖片的結果）。
 */
@Component({
  selector: 'cc-copy-editor',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    HighlightedTextComponent,
    CopyImageComponent,
    FindingListComponent,
    StatusBadgeComponent,
    RiskBadgeComponent,
    DisclaimerComponent,
  ],
  templateUrl: './copy-editor.component.html',
  styleUrl: './copy-editor.component.scss',
})
export class CopyEditorComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly copyService = inject(CopyService);
  private readonly notify = inject(NotificationService);
  private readonly injector = inject(Injector);

  readonly id = input.required<string>();

  readonly copy = signal<CopyDetail | null>(null);
  readonly activeFindingId = signal<number | null>(null);
  readonly editing = signal(false);
  /** 按「修改這裡」正在改的 finding；右欄會在它底下顯示例句按鈕 */
  readonly editingFindingId = signal<number | null>(null);
  /** 正在改的欄位：0 = 標題、1～n = 賣點、最後一個 = 描述 */
  private editField: number | null = null;
  readonly busy = signal(false);
  /** 第一次載入失敗（API 錯誤）：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);
  /** 載入失敗的原因是 404（文案不存在）：錯誤畫面改說「找不到」，不提供重新載入 */
  readonly notFound = signal(false);

  readonly findings = computed(() => this.copy()?.check?.findings ?? []);
  /** 文案文字的結果：位置指向 fullText，標色與「修改這裡」只能用這些 */
  readonly textFindings = computed(() => this.findings().filter((f) => f.source === 'TEXT'));
  /** 圖上文字的結果：位置指向 imageText */
  readonly imageTextFindings = computed(() => this.findings().filter((f) => f.source === 'IMAGE_TEXT'));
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
    this.loadFailed.set(false);
    this.copyService.get(Number(this.id())).subscribe({
      next: (copy) => this.copy.set(copy),
      error: (error: HttpErrorResponse) => {
        this.notFound.set(error.status === 404);
        this.loadFailed.set(true);
      },
    });
  }

  /** 點標色片段：右欄捲動到對應的說明 */
  selectFinding(findingId: number): void {
    this.activeFindingId.set(findingId);
    document.getElementById('finding-' + findingId)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /**
   * 打開編輯表單。「編輯」按鈕會跟著消失，焦點要移到標題欄，不然會掉回頁面最上方。
   * 「修改這裡」會自己把焦點放到命中的欄位，所以傳 false。
   */
  startEdit(focusTitle = true): void {
    const version = this.copy()!.currentVersion;
    // 匯入的文案賣點數量不一定是 3 點，依版本內容重建賣點欄位，setValue 才不會因為數量不同而出錯
    this.bullets.clear();
    version.bullets.forEach(() =>
      this.bullets.push(this.fb.control('', [Validators.required, Validators.maxLength(100)])),
    );
    this.form.setValue({ title: version.title, bullets: version.bullets, description: version.description });
    this.editing.set(true);
    if (focusTitle) {
      this.focusLater(() => document.getElementById('edit-title')?.focus());
    }
  }

  /** 取消或儲存後關閉表單：表單消失，焦點回到「編輯」按鈕 */
  stopEdit(): void {
    this.editing.set(false);
    this.editingFindingId.set(null);
    this.editField = null;
    this.focusLater(() => document.getElementById('edit-start')?.focus());
  }

  /**
   * 修改這裡：打開編輯表單，游標跳到命中的欄位並選取命中的文字，使用者直接打字就能覆蓋。
   * 已經在編輯時不重設表單，保留還沒儲存的修改。
   */
  editAt(finding: Finding): void {
    const version = this.copy()!.currentVersion;
    if (!this.editing()) {
      this.startEdit(false);
    }
    const range = locateFinding(version, finding);
    this.activeFindingId.set(finding.id);
    this.editingFindingId.set(finding.id);
    this.editField = range ? range.field : 0;

    // 等 Angular 把表單畫出來，才找得到輸入框
    this.focusLater(() => {
      const element = this.fieldElement(this.editField!);
      if (!element) {
        return;
      }
      // 欄位還沒改過就用後端算好的位置；改過了就用文字重新找
      const original = [version.title, ...version.bullets, version.description][this.editField!];
      let start = range && element.value === original ? range.start : element.value.indexOf(finding.matchedText);
      let end = start + finding.matchedText.length;
      if (start < 0) {
        start = end = element.value.length; // 找不到（已經改掉了）：游標放在最後
      }
      element.focus();
      element.setSelectionRange(start, end);
    });
  }

  /** 點例句按鈕：用例句換掉目前選取的文字，再選取例句，想換另一個例句時可以直接再點 */
  useExample(example: string): void {
    if (this.editField === null) {
      return;
    }
    const element = this.fieldElement(this.editField);
    const control = this.fieldControl(this.editField);
    const value = control.value;
    const start = element?.selectionStart ?? value.length;
    const end = element?.selectionEnd ?? value.length;
    control.setValue(value.slice(0, start) + example + value.slice(end));
    setTimeout(() => {
      element?.focus();
      element?.setSelectionRange(start, start + example.length);
    });
  }

  saveVersion(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // 焦點移到第一個有錯的欄位，鍵盤與螢幕閱讀器使用者才知道要改哪裡
      this.focusLater(() =>
        document.querySelector<HTMLElement>('cc-copy-editor .edit-form .ng-invalid:is(input, textarea)')?.focus(),
      );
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
      this.editAt(finding); // 跨欄位無法自動替換，改成手動修改
      return;
    }
    this.submitVersion(content, `已把「${finding.matchedText}」改為「${replacement}」並重新檢核`);
  }

  /** 上傳或更換商品圖：後端以目前的文字＋新圖片建立新版本並重新檢核 */
  uploadImage(file: File): void {
    this.run(this.copyService.uploadImage(Number(this.id()), file), '已上傳商品圖並重新檢核');
  }

  removeImage(): void {
    this.run(this.copyService.removeImage(Number(this.id())), '已移除商品圖並重新檢核');
  }

  /** 產生圖文 prompt：只有 APPROVED 才能產生（圖上的文字必須是核准的定稿），不改變狀態 */
  generateImagePrompt(): void {
    this.run(this.copyService.generateImagePrompt(Number(this.id())), '已產生圖文 prompt');
  }

  copyImagePrompt(prompt: string): void {
    navigator.clipboard
      .writeText(prompt)
      .then(() => this.notify.info('已複製圖文 prompt'))
      .catch(() => this.notify.error('無法複製，請手動選取文字'));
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

  private submitVersion(content: CopyContent, message: string): void {
    this.run(this.copyService.addVersion(Number(this.id()), content), message, () => this.stopEdit());
  }

  /**
   * 等畫面更新完再執行（例如移焦點）。不用 setTimeout：app 開了 eventCoalescing，
   * setTimeout 執行時新元素可能還沒畫出來。
   */
  private focusLater(callback: () => void): void {
    afterNextRender(callback, { injector: this.injector });
  }

  /** 欄位編號對應的表單控制項 */
  private fieldControl(field: number): FormControl<string> {
    if (field === 0) {
      return this.form.controls.title;
    }
    if (field === this.bullets.length + 1) {
      return this.form.controls.description;
    }
    return this.bullets.at(field - 1);
  }

  /** 欄位編號對應的輸入框（id 寫在 html 樣板裡） */
  private fieldElement(field: number): HTMLInputElement | HTMLTextAreaElement | null {
    let id = 'edit-bullet-' + (field - 1);
    if (field === 0) {
      id = 'edit-title';
    } else if (field === this.bullets.length + 1) {
      id = 'edit-description';
    }
    return document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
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
