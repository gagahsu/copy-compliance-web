import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

/** 找不到網址時顯示的頁面 */
@Component({
  selector: 'cc-not-found',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="cc-state cc-state--error">
      <mat-icon class="cc-state-icon" aria-hidden="true">search_off</mat-icon>
      <h1 class="cc-state-title">找不到這個頁面</h1>
      <p class="cc-tip">網址可能打錯了，或這個頁面已經移除。</p>
      <div class="cc-actions">
        <a mat-flat-button routerLink="/">回到首頁</a>
      </div>
    </div>
  `,
})
export class NotFoundComponent {}
