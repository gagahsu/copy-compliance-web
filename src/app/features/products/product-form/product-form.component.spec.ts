import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { CategoryService } from '../../../core/api/category.service';
import { Product } from '../../../core/api/models';
import { ProductService } from '../../../core/api/product.service';
import { TemplateService } from '../../../core/api/template.service';
import { NotificationService } from '../../../core/notify/notification.service';
import { ProductFormComponent } from './product-form.component';

describe('ProductFormComponent', () => {
  let fixture: ComponentFixture<ProductFormComponent>;
  let component: ProductFormComponent;
  let productSpy: jasmine.SpyObj<ProductService>;

  beforeEach(async () => {
    productSpy = jasmine.createSpyObj<ProductService>('ProductService', ['create', 'update', 'get']);
    const categorySpy = jasmine.createSpyObj<CategoryService>('CategoryService', ['list']);
    categorySpy.list.and.returnValue(
      of([{ id: 1, code: 'FOOD', name: '食品', legalSummary: null, brandGuide: null, imageStyleGuide: null, imageCheckGuide: null, enabled: true }]),
    );
    const templateSpy = jasmine.createSpyObj<TemplateService>('TemplateService', ['list']);
    templateSpy.list.and.returnValue(
      of([
        { id: 1, categoryId: 1, categoryName: '食品', channel: '電商', templateBody: '', fewShotExamples: [], version: 1, enabled: true },
        { id: 2, categoryId: 1, categoryName: '食品', channel: '電商', templateBody: '', fewShotExamples: [], version: 1, enabled: true },
        { id: 3, categoryId: 1, categoryName: '食品', channel: '門市', templateBody: '', fewShotExamples: [], version: 1, enabled: false },
      ]),
    );

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ProductService, useValue: productSpy },
        { provide: CategoryService, useValue: categorySpy },
        { provide: TemplateService, useValue: templateSpy },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['info', 'error']) },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function fillValid(): void {
    component.form.patchValue({ categoryId: 1, name: '冷泡烏龍茶包', channel: '電商' });
    component.sellingPoints.at(0).setValue('冷泡 4 小時');
  }

  it('選品類後，通路選項是啟用中模板的通路（去除重複）', () => {
    component.form.controls.categoryId.setValue(1);
    expect(component.channels()).toEqual(['電商']);
  });

  it('賣點最多 5 點', () => {
    for (let i = 0; i < 10; i++) {
      component.addPoint();
    }
    expect(component.sellingPoints.length).toBe(5);
    expect(component.canAddPoint()).toBeFalse();
  });

  it('必填欄位沒填時不送出', () => {
    component.save();
    expect(productSpy.create).not.toHaveBeenCalled();
  });

  it('送出時空白的選填欄位轉成 null', () => {
    productSpy.create.and.returnValue(of({ id: 9, name: '冷泡烏龍茶包' } as Product));
    fillValid();
    component.save();
    expect(productSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ name: '冷泡烏龍茶包', spec: null, sellingPoints: ['冷泡 4 小時'] }),
    );
    expect(component.saved()?.id).toBe(9);
  });

  it('新增成功後再按儲存，改成更新同一筆商品（不會多建一筆）', () => {
    productSpy.create.and.returnValue(of({ id: 9, name: '冷泡烏龍茶包' } as Product));
    productSpy.update.and.returnValue(of({ id: 9, name: '冷泡烏龍茶包 v2' } as Product));
    fillValid();
    component.save();
    component.form.controls.name.setValue('冷泡烏龍茶包 v2');
    component.save();
    expect(productSpy.create).toHaveBeenCalledTimes(1);
    expect(productSpy.update).toHaveBeenCalledWith(9, jasmine.objectContaining({ name: '冷泡烏龍茶包 v2' }));
    expect(component.isEdit()).toBeTrue();
  });

  it('通路提示：沒選品類時請使用者先選品類', () => {
    expect(component.channelHint()).toContain('請先選擇品類');
    component.form.controls.categoryId.setValue(1);
    expect(component.channelHint()).toContain('啟用中的文案模板');
  });

  it('後端 VALIDATION_ERROR 的 details 會顯示在對應欄位', () => {
    productSpy.create.and.returnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: { code: 'VALIDATION_ERROR', message: '欄位驗證失敗', details: { categoryId: '品類不存在或已停用' } },
          }),
      ),
    );
    fillValid();
    component.save();
    expect(component.form.controls.categoryId.getError('server')).toBe('品類不存在或已停用');
  });
});

describe('ProductFormComponent（編輯模式）', () => {
  it('商品載入失敗時顯示錯誤狀態，重新載入成功後顯示表單', async () => {
    const productSpy = jasmine.createSpyObj<ProductService>('ProductService', ['create', 'update', 'get']);
    productSpy.get.and.returnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
    const categorySpy = jasmine.createSpyObj<CategoryService>('CategoryService', ['list']);
    categorySpy.list.and.returnValue(of([]));
    const templateSpy = jasmine.createSpyObj<TemplateService>('TemplateService', ['list']);
    templateSpy.list.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ProductService, useValue: productSpy },
        { provide: CategoryService, useValue: categorySpy },
        { provide: TemplateService, useValue: templateSpy },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['info', 'error']) },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ProductFormComponent);
    fixture.componentRef.setInput('id', '5');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(fixture.componentInstance.productLoadFailed()).toBeTrue();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('無法載入商品資料');
    expect(element.querySelector('form')).toBeNull();

    productSpy.get.and.returnValue(
      of({ id: 5, categoryId: 1, name: '雙纖綠茶', sellingPoints: ['回甘'], channel: '電商' } as Product),
    );
    fixture.componentInstance.loadProduct();
    fixture.detectChanges();
    expect(element.querySelector('form')).not.toBeNull();
    expect(fixture.componentInstance.form.controls.name.value).toBe('雙纖綠茶');
  });

  /** 用指定的網址 id 開啟編輯頁；get 回 404 */
  async function openWithNotFound(id: string): Promise<{ element: HTMLElement; productSpy: jasmine.SpyObj<ProductService> }> {
    const productSpy = jasmine.createSpyObj<ProductService>('ProductService', ['create', 'update', 'get']);
    productSpy.get.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    const categorySpy = jasmine.createSpyObj<CategoryService>('CategoryService', ['list']);
    categorySpy.list.and.returnValue(of([]));
    const templateSpy = jasmine.createSpyObj<TemplateService>('TemplateService', ['list']);
    templateSpy.list.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ProductService, useValue: productSpy },
        { provide: CategoryService, useValue: categorySpy },
        { provide: TemplateService, useValue: templateSpy },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['info', 'error']) },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(ProductFormComponent);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    return { element: fixture.nativeElement, productSpy };
  }

  it('商品不存在（404）時顯示「找不到這個商品」，不提供重新載入', async () => {
    const { element } = await openWithNotFound('999');
    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('找不到這個商品');
    expect(alert?.textContent).not.toContain('重新載入');
    expect(element.querySelector('form')).toBeNull();
  });

  it('網址的 id 不是有效數字時，不呼叫 API，直接顯示「找不到這個商品」', async () => {
    const { element, productSpy } = await openWithNotFound('abc');
    expect(productSpy.get).not.toHaveBeenCalled();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('找不到這個商品');
  });
});
