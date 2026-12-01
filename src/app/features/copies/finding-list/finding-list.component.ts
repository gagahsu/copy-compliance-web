import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

import { Finding } from '../../../core/api/models';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';
import { extractReplacement } from '../copy-text';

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

  readonly selectFinding = output<number>();
  readonly adopt = output<Finding>();
  readonly copySuggestion = output<Finding>();

  canAdopt(finding: Finding): boolean {
    return extractReplacement(finding.suggestion) !== null;
  }
}
