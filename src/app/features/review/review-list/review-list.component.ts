import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopySummary } from '../../../core/api/models';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';

/** 待審清單（/review）：狀態為 SUBMITTED 的文案 */
@Component({
  selector: 'cc-review-list',
  imports: [
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    DatePipe,
    RiskBadgeComponent,
  ],
  templateUrl: './review-list.component.html',
  // 樣式變多了，從 inline styles 移到獨立檔案，和其他列表頁一致
  styleUrl: './review-list.component.scss',
})
export class ReviewListComponent implements OnInit {
  private readonly copyService = inject(CopyService);
  private readonly router = inject(Router);

  readonly copies = signal<CopySummary[]>([]);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
  /** 第一次載入完成前顯示骨架；之後換頁時顯示進度條 */
  readonly loaded = signal(false);
  readonly loading = signal(false);
  /** API 錯誤：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);
  readonly pageSize = 20;
  readonly displayedColumns = ['productName', 'createdByName', 'updatedAt', 'medium'];

  ngOnInit(): void {
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.load();
  }

  open(copy: CopySummary): void {
    this.router.navigate(['/review', copy.id]);
  }

  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.copyService.list('SUBMITTED', this.pageIndex(), this.pageSize).subscribe({
      next: (page) => {
        this.copies.set(page.content);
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
