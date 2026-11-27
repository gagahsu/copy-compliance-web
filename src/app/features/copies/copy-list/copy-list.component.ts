import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopyStatus, CopySummary } from '../../../core/api/models';
import { STATUS_LABELS } from '../../../shared/labels';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';

/** 我的文案（/copies）：依狀態篩選、分頁 */
@Component({
  selector: 'cc-copy-list',
  imports: [MatTableModule, MatPaginatorModule, MatFormFieldModule, MatSelectModule, DatePipe, StatusBadgeComponent],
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

  private load(): void {
    this.copyService.list(this.status(), this.pageIndex(), this.pageSize).subscribe((page) => {
      this.copies.set(page.content);
      this.total.set(page.totalElements);
    });
  }
}
