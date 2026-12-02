import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { CategoryService } from '../../../core/api/category.service';
import { Category } from '../../../core/api/models';
import { CategoryListComponent } from './category-list.component';

describe('CategoryListComponent', () => {
  // 假的 CategoryService：只有 listAll 方法，回傳值由每個測試自己決定
  let categoryServiceSpy: jasmine.SpyObj<CategoryService>;

  function createComponent(): ComponentFixture<CategoryListComponent> {
    const fixture = TestBed.createComponent(CategoryListComponent);
    fixture.detectChanges(); // 觸發 ngOnInit 與畫面更新
    return fixture;
  }

  beforeEach(async () => {
    categoryServiceSpy = jasmine.createSpyObj<CategoryService>('CategoryService', ['listAll']);
    await TestBed.configureTestingModule({
      imports: [CategoryListComponent],
      providers: [{ provide: CategoryService, useValue: categoryServiceSpy }],
    }).compileComponents();
  });

  it('把每個品類顯示成表格的一列', () => {
    const data: Category[] = [
      { id: 1, code: 'FOOD', name: '食品', legalSummary: '食安法第 28 條', brandGuide: null, imageStyleGuide: null, imageCheckGuide: null, enabled: true },
      { id: 2, code: 'COSMETIC', name: '化粧品', legalSummary: null, brandGuide: null, imageStyleGuide: null, imageCheckGuide: null, enabled: true },
    ];
    categoryServiceSpy.listAll.and.returnValue(of(data));

    const page: HTMLElement = createComponent().nativeElement;

    const rows = page.querySelectorAll('tr[mat-row]');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('FOOD');
    expect(rows[0].textContent).toContain('食品');
    expect(rows[1].textContent).toContain('（未填寫）');
  });

  it('沒有資料時顯示提示文字', () => {
    categoryServiceSpy.listAll.and.returnValue(of([]));

    const page: HTMLElement = createComponent().nativeElement;

    expect(page.textContent).toContain('目前沒有品類');
  });

  it('API 失敗時顯示錯誤訊息', () => {
    categoryServiceSpy.listAll.and.returnValue(throwError(() => new Error('network')));

    const page: HTMLElement = createComponent().nativeElement;

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('無法取得品類資料');
  });
});
