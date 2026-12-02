import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Injector, OnInit, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';

import { CategoryService } from '../../../core/api/category.service';
import { Category, Product, ProductRequest } from '../../../core/api/models';
import { ProductService } from '../../../core/api/product.service';
import { TemplateService } from '../../../core/api/template.service';
import { applyServerErrors } from '../../../core/http/form-errors';
import { NotificationService } from '../../../core/notify/notification.service';

const MAX_SELLING_POINTS = 5;

/**
 * 商品表單（/products/new、/products/:id/edit）。驗證規則和後端一致（前端 SPEC 4.2）。
 * 品類與通路選項都從 API 取得：通路是該品類「啟用中模板」的通路。
 */
@Component({
  selector: 'cc-product-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly templateService = inject(TemplateService);
  private readonly notify = inject(NotificationService);
  private readonly location = inject(Location);
  private readonly injector = inject(Injector);

  /** 網址的 :id（新增時沒有）。靠 withComponentInputBinding 自動帶入 */
  readonly id = input<string>();

  readonly maxPoints = MAX_SELLING_POINTS;
  readonly categories = signal<Category[]>([]);
  readonly channels = signal<string[]>([]);
  /** 目前選的品類（給通路提示文字用；表單值不是 signal，所以另外記一份） */
  readonly categoryId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly otherErrors = signal<string[]>([]);
  /** 儲存成功後的商品，用來顯示「下一步」按鈕 */
  readonly saved = signal<Product | null>(null);
  /** 編輯時：商品資料載入完成前顯示骨架，失敗時顯示錯誤畫面（新增時一開始就是 true） */
  readonly productLoaded = signal(true);
  readonly productLoadFailed = signal(false);
  /** 載入失敗的原因是商品不存在（404 或網址的 id 不是有效數字）：改說「找不到」，不提供重新載入 */
  readonly notFound = signal(false);

  /**
   * 要更新的商品 id：網址上的 id，或「新增後已經存過一次」的商品 id。
   * 新增成功後再按儲存要改成更新，不然會多建一筆一模一樣的商品。
   */
  readonly productId = computed(() => {
    const id = this.id();
    if (id) {
      return Number(id);
    }
    return this.saved()?.id ?? null;
  });
  readonly isEdit = computed(() => this.productId() !== null);

  readonly form = this.fb.group({
    categoryId: this.fb.control<number | null>(null, Validators.required),
    name: ['', [Validators.required, Validators.maxLength(100)]],
    spec: ['', Validators.maxLength(200)],
    ingredients: [''],
    origin: ['', Validators.maxLength(50)],
    sellingPoints: this.fb.array([this.newPoint()], [Validators.required, Validators.maxLength(MAX_SELLING_POINTS)]),
    channel: ['', [Validators.required, Validators.maxLength(30)]],
  });

  get sellingPoints(): FormArray<FormControl<string>> {
    return this.form.controls.sellingPoints;
  }

  ngOnInit(): void {
    this.categoryService.list().subscribe((list) => this.categories.set(list));
    // 換品類時重新載入通路選項
    this.form.controls.categoryId.valueChanges.subscribe((categoryId) => {
      this.categoryId.set(categoryId);
      this.loadChannels(categoryId);
    });

    if (this.id()) {
      this.loadProduct();
    }
  }

  /** 編輯時載入商品；失敗時錯誤畫面的「重新載入」也呼叫這裡 */
  loadProduct(): void {
    this.productLoaded.set(false);
    this.productLoadFailed.set(false);
    this.notFound.set(false);
    // 網址被改成 abc、0 之類的值：不呼叫 API，直接當作找不到
    const id = Number(this.id());
    if (!Number.isInteger(id) || id <= 0) {
      this.notFound.set(true);
      this.productLoadFailed.set(true);
      return;
    }
    this.productService.get(id).subscribe({
      next: (product) => {
        this.fill(product);
        this.productLoaded.set(true);
      },
      error: (error: HttpErrorResponse) => {
        this.notFound.set(error.status === 404);
        this.productLoadFailed.set(true);
      },
    });
  }

  /** 通路欄位下方的提示：依「有沒有選品類」「品類有沒有模板」給不同說明 */
  channelHint(): string {
    if (this.categoryId() === null) {
      return '請先選擇品類，才會列出可用的通路';
    }
    if (this.channels().length === 0) {
      return '這個品類還沒有啟用中的文案模板，請管理員到後台新增';
    }
    return '選項來自這個品類啟用中的文案模板';
  }

  canAddPoint(): boolean {
    return this.sellingPoints.length < MAX_SELLING_POINTS;
  }

  addPoint(): void {
    if (this.canAddPoint()) {
      this.sellingPoints.push(this.newPoint());
      // 新增後把游標放到新的欄位，鍵盤使用者可以直接輸入
      this.focusLater('point-' + (this.sellingPoints.length - 1));
    }
  }

  removePoint(index: number): void {
    if (this.sellingPoints.length > 1) {
      this.sellingPoints.removeAt(index);
      // 刪除後按鈕消失，焦點移到前一點（刪第 1 點時移到新的第 1 點），避免焦點掉回頁面最上方
      this.focusLater('point-' + Math.max(index - 1, 0));
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // 把焦點移到第一個有錯的欄位，鍵盤與螢幕閱讀器使用者才知道要改哪裡
      afterNextRender(
        () => document.querySelector<HTMLElement>('cc-product-form form .ng-invalid:is(input, textarea, mat-select)')?.focus(),
        { injector: this.injector },
      );
      return;
    }
    const value = this.form.getRawValue();
    const request: ProductRequest = {
      categoryId: value.categoryId!,
      name: value.name,
      spec: value.spec || null,
      ingredients: value.ingredients || null,
      origin: value.origin || null,
      sellingPoints: value.sellingPoints,
      channel: value.channel,
    };
    const id = this.productId();
    const action = id !== null ? this.productService.update(id, request) : this.productService.create(request);

    this.saving.set(true);
    this.otherErrors.set([]);
    action.subscribe({
      next: (product) => {
        this.saving.set(false);
        this.saved.set(product);
        // 新增成功後把網址換成編輯頁（不重新載入頁面），重新整理時才不會變回空白表單
        if (!this.id()) {
          this.location.replaceState(`/products/${product.id}/edit`);
        }
        this.notify.info('商品已儲存');
        this.focusLater('next-step');
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.otherErrors.set(applyServerErrors(this.form, error));
      },
    });
  }

  private newPoint(value = ''): FormControl<string> {
    return this.fb.control(value, [Validators.required, Validators.maxLength(50)]);
  }

  /**
   * 等畫面更新完（新元素出現）再把焦點移過去。
   * 不用 setTimeout：app 開了 eventCoalescing，畫面更新可能比 setTimeout 晚，元素還不存在。
   */
  private focusLater(elementId: string): void {
    afterNextRender(() => document.getElementById(elementId)?.focus(), { injector: this.injector });
  }

  private fill(product: Product): void {
    this.sellingPoints.clear();
    product.sellingPoints.forEach((point) => this.sellingPoints.push(this.newPoint(point)));
    this.form.patchValue({
      categoryId: product.categoryId,
      name: product.name,
      spec: product.spec ?? '',
      ingredients: product.ingredients ?? '',
      origin: product.origin ?? '',
      channel: product.channel,
    });
  }

  private loadChannels(categoryId: number | null): void {
    if (categoryId == null) {
      this.channels.set([]);
      return;
    }
    this.templateService.list(categoryId).subscribe((templates) => {
      const enabled = templates.filter((t) => t.enabled).map((t) => t.channel);
      // 去掉重複的通路
      this.channels.set([...new Set(enabled)]);
    });
  }
}
