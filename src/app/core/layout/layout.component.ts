import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { MENU_ITEMS } from './menu';

/** 登入後的外框：上方標題列、左側依角色顯示的選單、右側頁面內容 */
@Component({
  selector: 'cc-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.auth.user;
  /** 只顯示目前角色可以看到的選單 */
  readonly menu = computed(() => {
    const user = this.user();
    return user ? MENU_ITEMS.filter((item) => item.roles.includes(user.role)) : [];
  });

  logout(): void {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}
