import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let authSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', ['login']);
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authSpy }],
    }).compileComponents();
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
  });

  it('欄位沒填時不送出', () => {
    fixture.componentInstance.submit();
    expect(authSpy.login).not.toHaveBeenCalled();
  });

  it('登入成功後導向首頁', () => {
    authSpy.login.and.returnValue(of({ id: 1, name: '採購', email: 'b@example.com', role: 'BUYER' }));
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');

    fixture.componentInstance.form.setValue({ email: 'b@example.com', password: 'x' });
    fixture.componentInstance.submit();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('登入失敗顯示「帳號或密碼錯誤」', () => {
    authSpy.login.and.returnValue(throwError(() => new Error('401')));

    fixture.componentInstance.form.setValue({ email: 'b@example.com', password: 'wrong' });
    fixture.componentInstance.submit();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('帳號或密碼錯誤');
  });
});
