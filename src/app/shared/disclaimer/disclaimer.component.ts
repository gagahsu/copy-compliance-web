import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** 免責聲明（前端 SPEC 第 9 節） */
@Component({
  selector: 'cc-disclaimer',
  imports: [MatIconModule],
  template: `<p class="disclaimer">
    <mat-icon class="icon" aria-hidden="true">info</mat-icon>
    <span>本系統的檢核結果僅供風險提示，不構成法律意見。「未標示風險」不代表一定合法，最終仍需人工確認。</span>
  </p>`,
  styles: `
    .disclaimer {
      display: flex;
      gap: var(--cc-space-sm);
      align-items: flex-start;
      color: var(--mat-sys-on-surface-variant);
      border-top: 1px solid var(--mat-sys-outline-variant);
      padding-top: var(--cc-space-md);
      margin-top: var(--cc-space-xl);
    }
    .icon {
      flex: none;
    }
  `,
})
export class DisclaimerComponent {}
