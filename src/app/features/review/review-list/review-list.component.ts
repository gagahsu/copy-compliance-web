import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopySummary } from '../../../core/api/models';

/** 待審清單（/review）：狀態為 SUBMITTED 的文案 */
@Component({
  selector: 'cc-review-list',
  imports: [MatTableModule, MatPaginatorModule, DatePipe],
  templateUrl: './review-list.component.html',
  styles: `
    .row { cursor: pointer; }
    .row:hover { background: rgba(0, 0, 0, 0.04); }
    .num { font-variant-numeric: tabular-nums; }
  `,
})
export class ReviewListComponent implements OnInit {
  private readonly copyService = inject(CopyService);
  private readonly router = inject(Router);

  readonly copies = signal<CopySummary[]>([]);
  readonly total = signal(0);
  readonly pageIndex = signal(0);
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

  private load(): void {
    this.copyService.list('SUBMITTED', this.pageIndex(), this.pageSize).subscribe((page) => {
      this.copies.set(page.content);
      this.total.set(page.totalElements);
    });
  }
}
