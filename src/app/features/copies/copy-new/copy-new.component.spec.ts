import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { Observable, throwError } from 'rxjs';

import { CopyService } from '../../../core/api/copy.service';
import { Product } from '../../../core/api/models';
import { ProductService } from '../../../core/api/product.service';
import { TemplateService } from '../../../core/api/template.service';
import { CopyNewComponent } from './copy-new.component';

describe('CopyNewComponent（商品載入失敗）', () => {
  /** 用指定的 productId 開啟新增文案頁，商品 API 回傳 getResult */
  async function open(productId: string, getResult: Observable<Product>) {
    const productSpy = jasmine.createSpyObj<ProductService>('ProductService', ['get']);
    productSpy.get.and.returnValue(getResult);

    await TestBed.configureTestingModule({
      imports: [CopyNewComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ProductService, useValue: productSpy },
        { provide: TemplateService, useValue: jasmine.createSpyObj('TemplateService', ['list']) },
        { provide: CopyService, useValue: jasmine.createSpyObj('CopyService', ['generate', 'importCopy']) },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(CopyNewComponent);
    fixture.componentRef.setInput('productId', productId);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    return { element, productSpy, alertText: element.querySelector('[role="alert"]')?.textContent ?? '' };
  }

  it('商品不存在（404）時顯示「找不到這個商品」，不提供重新載入', async () => {
    const { alertText } = await open('999', throwError(() => new HttpErrorResponse({ status: 404 })));
    expect(alertText).toContain('找不到這個商品');
    expect(alertText).not.toContain('重新載入');
  });

  it('其他錯誤（500）仍顯示「無法載入」與重新載入', async () => {
    const { alertText } = await open('1', throwError(() => new HttpErrorResponse({ status: 500 })));
    expect(alertText).toContain('無法載入商品資料');
    expect(alertText).toContain('重新載入');
  });

  it('productId 不是有效數字時，不呼叫 API，直接顯示「找不到這個商品」', async () => {
    const { alertText, productSpy } = await open('abc', throwError(() => new HttpErrorResponse({ status: 404 })));
    expect(productSpy.get).not.toHaveBeenCalled();
    expect(alertText).toContain('找不到這個商品');
  });
});
