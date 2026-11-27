import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { Product } from '../../../core/api/models';
import { ProductService } from '../../../core/api/product.service';

/** 商品列表（/products） */
@Component({
  selector: 'cc-product-list',
  imports: [MatTableModule, MatPaginatorModule, MatButtonModule, RouterLink, DatePipe],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);

  readonly products = signal<Product[]>([]);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = 20;
  readonly displayedColumns = ['name', 'categoryName', 'channel', 'createdByName', 'updatedAt', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.load();
  }

  private load(): void {
    this.productService.list(this.pageIndex(), this.pageSize).subscribe((page) => {
      this.products.set(page.content);
      this.total.set(page.totalElements);
    });
  }
}
