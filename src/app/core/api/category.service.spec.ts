import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { CategoryService } from './category.service';
import { Category } from './models';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      // provideHttpClientTesting：HTTP 請求不會真的送出，由測試決定回應
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoryService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // 確認沒有「多送、漏處理」的請求
    httpTesting.verify();
  });

  it('list() 會 GET /api/v1/categories 並回傳品類陣列', () => {
    const fakeData: Category[] = [
      { id: 1, code: 'FOOD', name: '食品', legalSummary: '摘要', brandGuide: null, imageStyleGuide: null, imageCheckGuide: null, enabled: true },
    ];
    let result: Category[] | undefined;

    service.list().subscribe((data) => (result = data));

    const req = httpTesting.expectOne('/api/v1/categories');
    expect(req.request.method).toBe('GET');
    req.flush(fakeData); // 模擬後端回應

    expect(result).toEqual(fakeData);
  });
});
