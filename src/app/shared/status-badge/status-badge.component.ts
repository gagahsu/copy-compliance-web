import { Component, computed, input } from '@angular/core';

import { CopyStatus } from '../../core/api/models';
import { STATUS_LABELS } from '../labels';

/** 文案狀態標籤 */
@Component({
  selector: 'cc-status-badge',
  template: `<span [class]="'status ' + status().toLowerCase()">{{ label() }}</span>`,
  styles: `
    .status {
      display: inline-block;
      padding: 1px 10px;
      border-radius: 4px;
      font-size: 13px;
      border: 1px solid currentColor;
    }
    .draft { color: #5f6368; }
    .checked { color: #1a5fb4; }
    .submitted { color: #8a5a00; }
    .approved { color: #1d7a3e; }
    .rejected { color: #b3261e; }
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<CopyStatus>();
  readonly label = computed(() => STATUS_LABELS[this.status()]);
}
