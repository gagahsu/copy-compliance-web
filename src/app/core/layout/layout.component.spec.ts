import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { signal } from '@angular/core';

import { User } from '../api/models';
import { AuthService } from '../auth/auth.service';
import { LayoutComponent } from './layout.component';

describe('LayoutComponent', () => {
  function menuFor(user: User): string[] {
    TestBed.configureTestingModule({
      imports: [LayoutComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: { user: signal(user), clearSession: () => undefined } },
      ],
    });
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    const links: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('mat-nav-list a');
    return Array.from(links).map((a) => a.textContent!.trim());
  }

  it('採購人員只看到商品與我的文案', () => {
    const menu = menuFor({ id: 1, name: '採購', email: 'b@example.com', role: 'BUYER' });
    expect(menu.length).toBe(2);
    expect(menu.join()).toContain('商品');
    expect(menu.join()).not.toContain('待審核');
  });

  it('審核主管只看到待審核', () => {
    const menu = menuFor({ id: 2, name: '主管', email: 'r@example.com', role: 'REVIEWER' });
    expect(menu.length).toBe(1);
    expect(menu[0]).toContain('待審核');
  });

  it('管理員看到全部 6 個選單', () => {
    expect(menuFor({ id: 3, name: '管理員', email: 'a@example.com', role: 'ADMIN' }).length).toBe(6);
  });
});
