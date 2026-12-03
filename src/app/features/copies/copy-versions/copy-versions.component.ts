import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { CopyService } from '../../../core/api/copy.service';
import { VersionSummary } from '../../../core/api/models';
import { RiskBadgeComponent } from '../../../shared/risk-badge/risk-badge.component';

/**
 * 版本紀錄（/copies/:id/versions）：列出所有版本，勾選兩個版本並排比較。
 * POC 只做並排，不做逐字差異（前端 SPEC 4.5）。
 */
@Component({
  selector: 'cc-copy-versions',
  imports: [DatePipe, RouterLink, MatButtonModule, MatCheckboxModule, MatIconModule, RiskBadgeComponent],
  templateUrl: './copy-versions.component.html',
  styleUrl: './copy-versions.component.scss',
})
export class CopyVersionsComponent implements OnInit {
  private readonly copyService = inject(CopyService);

  readonly id = input.required<string>();
  readonly versions = signal<VersionSummary[]>([]);
  /** 載入完成前顯示骨架；API 錯誤時顯示錯誤畫面與「重新載入」 */
  readonly loaded = signal(false);
  readonly loadFailed = signal(false);
  /** 勾選的版本號，最多兩個 */
  readonly selected = signal<number[]>([]);

  /** 要並排的兩個版本（舊的在左） */
  readonly compared = computed(() =>
    this.versions()
      .filter((v) => this.selected().includes(v.version.versionNo))
      .sort((a, b) => a.version.versionNo - b.version.versionNo),
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loadFailed.set(false);
    this.copyService.versions(Number(this.id())).subscribe({
      next: (list) => {
        this.versions.set(list);
        // 預設比較最後兩版
        this.selected.set(list.slice(-2).map((v) => v.version.versionNo));
        this.loaded.set(true);
      },
      error: () => this.loadFailed.set(true),
    });
  }

  isSelected(versionNo: number): boolean {
    return this.selected().includes(versionNo);
  }

  /** 勾選第三個時，把最早勾的那個取消 */
  toggle(versionNo: number): void {
    const current = this.selected();
    if (current.includes(versionNo)) {
      this.selected.set(current.filter((n) => n !== versionNo));
    } else {
      this.selected.set([...current, versionNo].slice(-2));
    }
  }
}
