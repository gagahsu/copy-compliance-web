import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router, RouterLink } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { CopyDetail, ReviewRequest } from '../../../core/api/models';
import { NotificationService } from '../../../core/notify/notification.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { CopyImageComponent } from '../../../shared/copy-image/copy-image.component';
import { DisclaimerComponent } from '../../../shared/disclaimer/disclaimer.component';
import { HighlightedTextComponent } from '../../../shared/highlighted-text/highlighted-text.component';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';
import { FindingListComponent } from '../../copies/finding-list/finding-list.component';

/** 審核頁（/review/:id）：唯讀的標色檢視與檢核結果，加上核准、退回 */
@Component({
  selector: 'cc-review-page',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    HighlightedTextComponent,
    CopyImageComponent,
    FindingListComponent,
    StatusBadgeComponent,
    RiskBadgeComponent,
    DisclaimerComponent,
  ],
  templateUrl: './review-page.component.html',
  styleUrl: './review-page.component.scss',
})
export class ReviewPageComponent implements OnInit {
  private readonly copyService = inject(CopyService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  readonly id = input.required<string>();
  readonly copy = signal<CopyDetail | null>(null);
  readonly activeFindingId = signal<number | null>(null);
  readonly busy = signal(false);
  /** API 錯誤：顯示錯誤畫面與「重新載入」 */
  readonly loadFailed = signal(false);
  /** 載入失敗的原因是 404（文案不存在）：錯誤畫面改說「找不到」，不提供重新載入 */
  readonly notFound = signal(false);
  readonly findings = computed(() => this.copy()?.check?.findings ?? []);
  /** 文案文字的結果（位置指向 fullText）；圖上文字的結果（位置指向 imageText） */
  readonly textFindings = computed(() => this.findings().filter((f) => f.source === 'TEXT'));
  readonly imageTextFindings = computed(() => this.findings().filter((f) => f.source === 'IMAGE_TEXT'));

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

  selectFinding(findingId: number): void {
    this.activeFindingId.set(findingId);
    document.getElementById('finding-' + findingId)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  approve(): void {
    this.openDialog({ title: '核准文案', message: '確定核准這份文案嗎？核准後採購人員就能匯出定稿。', confirmText: '核准' })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.send({ action: 'APPROVE', comment: null }, '已核准');
        }
      });
  }

  /** 退回必填理由（前端 SPEC 4.6） */
  reject(): void {
    this.openDialog({
      title: '退回文案',
      message: '請說明需要修改的地方，採購人員會在文案頁看到。',
      confirmText: '退回',
      requireReason: true,
      reasonLabel: '退回理由',
    })
      .afterClosed()
      .subscribe((reason?: string) => {
        if (reason) {
          this.send({ action: 'REJECT', comment: reason }, '已退回');
        }
      });
  }

  private openDialog(data: ConfirmDialogData) {
    return this.dialog.open(ConfirmDialogComponent, { data, width: '480px' });
  }

  private send(request: ReviewRequest, message: string): void {
    this.busy.set(true);
    this.copyService.review(Number(this.id()), request).subscribe({
      next: () => {
        this.notify.info(message);
        this.router.navigate(['/review']);
      },
      error: () => this.busy.set(false),
    });
  }
}
