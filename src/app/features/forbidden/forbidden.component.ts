import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

/** 角色不符時顯示的頁面（roleGuard 導過來） */
@Component({
  selector: 'cc-forbidden',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="cc-state cc-state--error">
      <mat-icon class="cc-state-icon" aria-hidden="true">lock</mat-icon>
      <h1 class="cc-state-title">你沒有權限使用這個頁面</h1>
      <p class="cc-tip">這個頁面只開放給特定角色。如果你需要使用，請聯絡系統管理員。</p>
      <div class="cc-actions">
        <a mat-flat-button routerLink="/">回到首頁</a>
      </div>
    </div>
  `,
})
export class ForbiddenComponent {}
