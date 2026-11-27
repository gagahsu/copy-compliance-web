import { Component } from '@angular/core';

/** 免責聲明（前端 SPEC 第 9 節） */
@Component({
  selector: 'cc-disclaimer',
  template: `<p class="disclaimer">
    本系統的檢核結果僅供風險提示，不構成法律意見。「未標示風險」不代表一定合法，最終仍需人工確認。
  </p>`,
  styles: `
    .disclaimer {
      font-size: 13px;
      color: #5f6368;
      border-top: 1px solid #ddd;
      padding-top: 12px;
      margin-top: 32px;
    }
  `,
})
export class DisclaimerComponent {}
