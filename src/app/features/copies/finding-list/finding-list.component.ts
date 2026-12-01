import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

import { Finding } from '../../../core/api/models';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { extractExamples, extractReplacement } from '../copy-text';

/**
 * 檢核結果清單（依出現位置排序）。文案編輯器與審核頁共用；readonly 時不顯示操作按鈕。
 */
@Component({
  selector: 'cc-finding-list',
  imports: [MatButtonModule, RiskBadgeComponent],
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

  canAdopt(finding: Finding): boolean {
    return extractReplacement(finding.suggestion) !== null;
  }

  examplesOf(finding: Finding): string[] {
    return extractExamples(finding.suggestion);
  }
}
