import { Component, computed, input, output } from '@angular/core';

import { Finding } from '../../core/api/models';
import { RISK_LABELS } from '../labels';
import { toSegments } from './segments';

/**
 * 風險標色元件（前端 SPEC 5.1）：把 fullText 依 findings 切成片段，風險片段依等級標色。
 * 片段用樣板插值輸出，不用 innerHTML，使用者文案裡的 HTML 不會被執行。
 */
@Component({
  selector: 'cc-highlighted-text',
  templateUrl: './highlighted-text.component.html',
  styleUrl: './highlighted-text.component.scss',
})
export class HighlightedTextComponent {
  readonly text = input.required<string>();
  readonly findings = input<Finding[]>([]);
  readonly activeFindingId = input<number | null>(null);
  readonly findingClick = output<number>();

  readonly segments = computed(() => toSegments(this.text(), this.findings()));

  labelOf(finding: Finding): string {
    return `${RISK_LABELS[finding.riskLevel].short}：${finding.reason}`;
  }
}
