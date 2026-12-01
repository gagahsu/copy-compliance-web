import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

/** 找不到網址時顯示的頁面 */
@Component({
  selector: 'cc-not-found',
  imports: [RouterLink, MatButtonModule],
  template: `
    <h1>找不到這個頁面</h1>
    <p>網址可能打錯了。</p>
    <a mat-stroked-button routerLink="/">回到首頁</a>
  `,
})
export class NotFoundComponent {}
