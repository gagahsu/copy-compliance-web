import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { RiskLevel } from '../../core/api/models';
import { RISK_LABELS } from '../labels';

/**
 * 'PASS'：已檢核且沒有任何風險詞句（畫面用，不是後端的風險等級）
 * 'ALLOW'：規則庫的白名單（只在後台規則列表出現）
 */
export type RiskBadgeLevel = RiskLevel | 'PASS' | 'ALLOW';

/** 每個等級的圖示；顏色、圖示、文字三者一起出現，不只靠顏色辨識 */
const ICONS: Record<RiskBadgeLevel, string> = {
  HIGH: 'error',
  MEDIUM: 'warning',
  HINT: 'info',
  PASS: 'check_circle',
  ALLOW: 'verified_user',
};

/** RISK_LABELS 以外的兩個等級 */
const EXTRA_LABELS = {
  PASS: { short: '通過', description: '通過：未發現風險詞句' },
  ALLOW: { short: '白名單', description: '白名單：符合時不標記風險' },
};

/**
 * 風險狀態標籤（共用）：違規＝error 色、需注意＝琥珀色（--cc-warning）、通過＝綠色。
 * count 有值時顯示數量，例如「高風險 2」。
 */
@Component({
  selector: 'cc-risk-badge',
  imports: [MatIconModule],
  template: `<span [class]="'badge ' + level().toLowerCase()" [attr.title]="label().description">
    <mat-icon class="icon" aria-hidden="true">{{ icon() }}</mat-icon>
    <span>{{ label().short }}@if (count() !== null) {<span class="count">{{ count() }}</span>}</span>
  </span>`,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      gap: var(--cc-space-xs);
      min-height: 32px;
      padding: 0 12px 0 8px;
      border-radius: var(--mat-sys-corner-small);
      border: 1px solid transparent;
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
    .count {
      margin-left: var(--cc-space-xs);
      font-variant-numeric: tabular-nums;
      font-weight: 700;
    }
    .high {
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
      border-color: var(--mat-sys-error);
    }
    .medium {
      background: var(--cc-warning-container);
      color: var(--cc-on-warning-container);
      border-color: var(--cc-warning);
    }
    .hint {
      background: transparent;
      color: var(--cc-warning);
      border-color: var(--cc-warning);
      border-style: dashed;
    }
    .allow {
      background: transparent;
      color: var(--cc-success);
      border-color: var(--cc-success);
    }
    .pass {
      background: var(--cc-success-container);
      color: var(--cc-on-success-container);
      border-color: var(--cc-success);
    }
  `,
})
export class RiskBadgeComponent {
  readonly level = input.required<RiskBadgeLevel>();
  /** 數量（摘要用）；null 時不顯示 */
  readonly count = input<number | null>(null);

  readonly label = computed(() => {
    const level = this.level();
    return level === 'PASS' || level === 'ALLOW' ? EXTRA_LABELS[level] : RISK_LABELS[level];
  });
  readonly icon = computed(() => ICONS[this.level()]);
}
