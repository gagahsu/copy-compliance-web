import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { CopyService } from '../../../core/api/copy.service';
import { CopyTemplate, Product } from '../../../core/api/models';
import { ProductService } from '../../../core/api/product.service';
import { TemplateService } from '../../../core/api/template.service';
import { applyServerErrors } from '../../../core/http/form-errors';

/**
 * 新增文案（/copies/new?productId=1&mode=generate|import）。
 * - 生成：選模板 → 呼叫後端生成（可能要 15 秒，有進度提示、可取消）
 * - 匯入：填表單或上傳 .txt 帶入描述
 * 兩種方式完成後，後端都會自動檢核，然後跳到文案編輯器。
 */
@Component({
  selector: 'cc-copy-new',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressBarModule,
  ],
  templateUrl: './copy-new.component.html',
  styleUrl: './copy-new.component.scss',
})
export class CopyNewComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly productService = inject(ProductService);
  private readonly templateService = inject(TemplateService);
  private readonly copyService = inject(CopyService);
  private readonly router = inject(Router);

  /** 網址的 query 參數 */
  readonly productId = input<string>();
  readonly mode = input<string>();

  readonly product = signal<Product | null>(null);
  readonly templates = signal<CopyTemplate[]>([]);
  readonly templateId = new FormControl<number | null>(null, Validators.required);
  readonly generating = signal(false);
  readonly elapsed = signal(0);
  readonly importing = signal(false);
  readonly selectedTab = computed(() => (this.mode() === 'import' ? 1 : 0));

  readonly importForm = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    bullets: this.fb.array([0, 1, 2].map(() => this.fb.control('', [Validators.required, Validators.maxLength(100)]))),
    description: ['', Validators.required],
  });

  private generateSub?: Subscription;
  private timer?: ReturnType<typeof setInterval>;

  get bullets(): FormArray<FormControl<string>> {
    return this.importForm.controls.bullets;
  }

  ngOnInit(): void {
    const id = Number(this.productId());
    if (!id) {
      return;
    }
    this.productService.get(id).subscribe((product) => {
      this.product.set(product);
      // 只列出「同品類、同通路、啟用中」的模板
      this.templateService.list(product.categoryId).subscribe((list) => {
        const usable = list.filter((t) => t.enabled && t.channel === product.channel);
        this.templates.set(usable);
        if (usable.length === 1) {
          this.templateId.setValue(usable[0].id);
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.cancelGenerate();
  }

  generate(): void {
    const product = this.product();
    if (!product || this.templateId.invalid) {
      this.templateId.markAsTouched();
      return;
    }
    this.generating.set(true);
    this.elapsed.set(0);
    this.timer = setInterval(() => this.elapsed.update((s) => s + 1), 1000);
    this.generateSub = this.copyService.generate({ productId: product.id, templateId: this.templateId.value! }).subscribe({
      next: (copy) => {
        this.stopTimer();
        this.router.navigate(['/copies', copy.id]);
      },
      error: () => this.stopTimer(),
    });
  }

  /** 取消：不再等待結果（後端可能仍會完成生成，之後在「我的文案」看得到） */
  cancelGenerate(): void {
    this.generateSub?.unsubscribe();
    this.stopTimer();
  }

  /** 讀取 .txt 檔，內容放進描述欄 */
  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.importForm.controls.description.setValue(String(reader.result ?? '').trim());
    reader.readAsText(file, 'UTF-8');
  }

  importCopy(): void {
    const product = this.product();
    if (!product || this.importForm.invalid) {
      this.importForm.markAllAsTouched();
      return;
    }
    this.importing.set(true);
    this.copyService.importCopy({ productId: product.id, ...this.importForm.getRawValue() }).subscribe({
      next: (copy) => this.router.navigate(['/copies', copy.id]),
      error: (error: HttpErrorResponse) => {
        this.importing.set(false);
        applyServerErrors(this.importForm, error);
      },
    });
  }

  private stopTimer(): void {
    clearInterval(this.timer);
    this.generating.set(false);
  }
}
