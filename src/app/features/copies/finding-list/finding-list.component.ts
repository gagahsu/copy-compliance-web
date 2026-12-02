import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { Finding, FindingSource } from '../../../core/api/models';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { extractExamples, extractReplacement } from '../copy-text';

/** 圖片結果的標籤；文案文字（TEXT）不顯示標籤 */
const SOURCE_LABELS: Record<FindingSource, string | null> = {
  TEXT: null,
  IMAGE_TEXT: '圖上文字',
  IMAGE_ELEMENT: '圖片畫面',
};

/**
 * 檢核結果清單：文案文字的結果在前，圖片的結果在後（各自依後端順序）。
 * 文案編輯器與審核頁共用；readonly 時不顯示操作按鈕。
 */
@Component({
  selector: 'cc-finding-list',
  imports: [MatButtonModule, MatIconModule, RiskBadgeComponent],
  templateUrl: './finding-list.component.html',
  styleUrl: './finding-list.component.scss',
})
export class FindingListComponent {
  readonly findings = input<Finding[]>([]);
  readonly activeFindingId = input<number | null>(null);
  readonly readonly = input(false);
  readonly busy = input(false);
  /** 左欄是否在編輯表單模式 */
  readonly editing = input(false);
  /** 正在「修改這裡」的 finding，它的例句會顯示成按鈕 */
  readonly editingFindingId = input<number | null>(null);

  readonly selectFinding = output<number>();
  readonly adopt = output<Finding>();
  readonly editAt = output<Finding>();
  readonly useExample = output<string>();

  /** 文案文字在前、圖片在後。filter 會保留原本順序 */
  readonly ordered = computed(() => [
    ...this.findings().filter((f) => f.source === 'TEXT'),
    ...this.findings().filter((f) => f.source !== 'TEXT'),
  ]);

  sourceLabel(finding: Finding): string | null {
    return SOURCE_LABELS[finding.source];
  }

  /** 圖片的結果沒辦法在編輯器裡改字，只能換一張圖 */
  isImage(finding: Finding): boolean {
    return finding.source !== 'TEXT';
  }

  canAdopt(finding: Finding): boolean {
    return extractReplacement(finding.suggestion) !== null;
  }

  examplesOf(finding: Finding): string[] {
    return extractExamples(finding.suggestion);
  }
}
