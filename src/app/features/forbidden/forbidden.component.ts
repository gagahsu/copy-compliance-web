import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

/** 角色不符時顯示的頁面 */
@Component({
  selector: 'cc-forbidden',
  imports: [RouterLink, MatButtonModule],
  template: `
    <h1>無權限</h1>
    <p>你的角色不能使用這個頁面。</p>
    <a mat-stroked-button routerLink="/">回到首頁</a>
  `,
})
export class ForbiddenComponent {}
