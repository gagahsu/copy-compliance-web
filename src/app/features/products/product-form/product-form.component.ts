import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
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

  /** 網址的 :id（新增時沒有）。靠 withComponentInputBinding 自動帶入 */
  readonly id = input<string>();

  readonly categories = signal<Category[]>([]);
  readonly channels = signal<string[]>([]);
  readonly saving = signal(false);
  readonly otherErrors = signal<string[]>([]);
  /** 儲存成功後的商品，用來顯示「下一步」按鈕 */
  readonly saved = signal<Product | null>(null);
  readonly isEdit = computed(() => !!this.id());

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
    this.form.controls.categoryId.valueChanges.subscribe((categoryId) => this.loadChannels(categoryId));

    const id = this.id();
    if (id) {
      this.productService.get(Number(id)).subscribe((product) => this.fill(product));
    }
  }

  canAddPoint(): boolean {
    return this.sellingPoints.length < MAX_SELLING_POINTS;
  }

  addPoint(): void {
    if (this.canAddPoint()) {
      this.sellingPoints.push(this.newPoint());
    }
  }

  removePoint(index: number): void {
    if (this.sellingPoints.length > 1) {
      this.sellingPoints.removeAt(index);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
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
    const id = this.id();
    const action = id ? this.productService.update(Number(id), request) : this.productService.create(request);

    this.saving.set(true);
    this.otherErrors.set([]);
    action.subscribe({
      next: (product) => {
        this.saving.set(false);
        this.saved.set(product);
        this.notify.info('商品已儲存');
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
