import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { Product } from '../../../core/api/models';
import { ProductService } from '../../../core/api/product.service';

/** 商品列表（/products）：分頁；載入中、錯誤、空狀態和「我的文案」一致 */
@Component({
  selector: 'cc-product-list',
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    RouterLink,
    DatePipe,
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);

  readonly products = signal<Product[]>([]);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
  /** 第一次載入完成前顯示骨架；之後換頁時顯示進度條 */
  readonly loaded = signal(false);
  readonly loading = signal(false);
  /** API 錯誤：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);
  readonly pageSize = 20;
  readonly displayedColumns = ['name', 'categoryName', 'channel', 'createdByName', 'updatedAt', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.productService.list(this.pageIndex(), this.pageSize).subscribe({
      next: (page) => {
        this.products.set(page.content);
        this.total.set(page.totalElements);
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.loadFailed.set(true);
        this.loading.set(false);
      },
    });
  }
}
