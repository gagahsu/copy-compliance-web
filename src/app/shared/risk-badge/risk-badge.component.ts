import { Component, computed, input } from '@angular/core';

import { RiskLevel } from '../../core/api/models';
import { RISK_LABELS } from '../labels';

/** 風險標籤：顏色＋文字（顏色不可是唯一的辨識方式） */
@Component({
  selector: 'cc-risk-badge',
  template: `<span class="badge" [class]="'badge ' + level().toLowerCase()" [title]="label().description">{{
    label().short
  }}</span>`,
  styles: `
    .badge {
      display: inline-block;
      padding: 1px 8px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }
    .high {
      background: var(--cc-risk-high-bg);
      color: var(--cc-risk-high-fg);
    }
    .medium {
      background: var(--cc-risk-medium-bg);
      color: var(--cc-risk-medium-fg);
    }
    .hint {
      background: var(--cc-risk-hint-bg);
      color: var(--cc-risk-hint-fg);
    }
  `,
})
export class RiskBadgeComponent {
  readonly level = input.required<RiskLevel>();
  readonly label = computed(() => RISK_LABELS[this.level()]);
}
