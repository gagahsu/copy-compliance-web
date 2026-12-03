import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopyStatus, CopySummary } from '../../../core/api/models';
import { STATUS_LABELS } from '../../../shared/labels';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';

/** 我的文案（/copies）：依狀態篩選、分頁 */
@Component({
  selector: 'cc-copy-list',
  imports: [
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    DatePipe,
    StatusBadgeComponent,
    RiskBadgeComponent,
  ],
  templateUrl: './copy-list.component.html',
  styleUrl: './copy-list.component.scss',
})
export class CopyListComponent implements OnInit {
  private readonly copyService = inject(CopyService);
  private readonly router = inject(Router);

  readonly statusOptions = Object.entries(STATUS_LABELS) as [CopyStatus, string][];
  readonly status = signal<CopyStatus | null>(null);
  readonly copies = signal<CopySummary[]>([]);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
  /** 第一次載入完成前顯示骨架；之後換頁／篩選時顯示進度條 */
  readonly loaded = signal(false);
  readonly loading = signal(false);
  /** API 錯誤：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);
  readonly pageSize = 20;
  readonly displayedColumns = ['productName', 'title', 'status', 'version', 'risk', 'updatedAt'];

  ngOnInit(): void {
    this.load();
  }

  changeStatus(status: CopyStatus | null): void {
    this.status.set(status);
    this.pageIndex.set(0);
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.load();
  }

  open(copy: CopySummary): void {
    this.router.navigate(['/copies', copy.id]);
  }

  load(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.copyService.list(this.status(), this.pageIndex(), this.pageSize).subscribe({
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
