import { Component, computed, input, output } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Finding } from '../../core/api/models';
import { RISK_LABELS } from '../labels';
import { toSegments } from './segments';

/**
 * 風險標色元件（前端 SPEC 5.1）：把 fullText 依 findings 切成片段，風險片段依等級標色。
 * 片段用樣板插值輸出，不用 innerHTML，使用者文案裡的 HTML 不會被執行。
 */
@Component({
  selector: 'cc-highlighted-text',
  imports: [MatTooltipModule],
  templateUrl: './highlighted-text.component.html',
  styleUrl: './highlighted-text.component.scss',
})
export class HighlightedTextComponent {
  readonly text = input.required<string>();
  readonly findings = input<Finding[]>([]);
  readonly activeFindingId = input<number | null>(null);
  readonly findingClick = output<number>();

  readonly segments = computed(() => toSegments(this.text(), this.findings()));

  /**
   * tooltip 與 aria-label 的文字：「字句」等級｜違反哪條法規：原因（hover 與鍵盤 focus 都會顯示）。
   * aria-label 會取代按鈕裡的文字，所以要把字句本身放進去，螢幕閱讀器才念得出是哪幾個字。
   * tooltip 用同一段文字：兩者相同時，Material 不會再加一次 aria-describedby，避免念兩遍。
   */
  labelOf(finding: Finding, text: string): string {
    return `「${text}」${RISK_LABELS[finding.riskLevel].short}｜${finding.legalBasis}：${finding.reason}`;
  }
}
