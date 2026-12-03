import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { CopyStatus } from '../../core/api/models';
import { STATUS_LABELS } from '../labels';

/** 各狀態的圖示（搭配文字，不只靠顏色） */
const ICONS: Record<CopyStatus, string> = {
  DRAFT: 'edit_note',
  CHECKED: 'fact_check',
  SUBMITTED: 'hourglass_top',
  APPROVED: 'verified',
  REJECTED: 'undo',
};

/** 文案狀態標籤 */
@Component({
  selector: 'cc-status-badge',
  imports: [MatIconModule],
  template: `<span [class]="'status ' + status().toLowerCase()">
    <mat-icon class="icon" aria-hidden="true">{{ icon() }}</mat-icon>{{ label() }}
  </span>`,
  styles: `
    .status {
      display: inline-flex;
      align-items: center;
      gap: var(--cc-space-xs);
      min-height: 32px;
      padding: 0 12px 0 8px;
      border-radius: var(--mat-sys-corner-small);
      border: 1px solid currentColor;
      font: var(--mat-sys-label-large);
      font-size: 1rem;
      white-space: nowrap;
      box-sizing: border-box;
    }
    .icon {
      width: 20px;
      height: 20px;
      font-size: 20px;
    }
    .draft { color: var(--mat-sys-on-surface-variant); }
    .checked { color: var(--mat-sys-primary); }
    .submitted { color: var(--cc-warning); }
    .approved { color: var(--cc-success); }
    .rejected { color: var(--mat-sys-error); }
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<CopyStatus>();
  readonly label = computed(() => STATUS_LABELS[this.status()]);
  readonly icon = computed(() => ICONS[this.status()]);
}
