import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CopyService } from '../../../core/api/copy.service';
import { CopyDetail, Finding } from '../../../core/api/models';
import { NotificationService } from '../../../core/notify/notification.service';
import { CopyEditorComponent } from './copy-editor.component';

const detail: CopyDetail = {
  id: 7,
  productId: 1,
  productName: '冷泡烏龍茶包',
  source: 'IMPORTED',
  status: 'CHECKED',
  currentVersion: {
    versionNo: 1,
    title: '冷泡烏龍',
    bullets: ['清香', '回甘', '方便'],
    description: '增強免疫力的好茶',
    fullText: '冷泡烏龍\n清香\n回甘\n方便\n增強免疫力的好茶',
    imagePrompt: null,
    hasImage: false,
    imageText: null,
    createdAt: '',
  },
  check: {
    summary: { high: 0, medium: 1, hint: 0 },
    submittable: true,
    findings: [
      {
        id: 31,
        matchedText: '增強免疫力',
        start: 14,
        end: 19,
        riskLevel: 'MEDIUM',
        source: 'TEXT',
        detector: 'RULE',
        legalBasis: '準則第 4 條',
        reason: '易生誤解',
        suggestion: '改為「營養補給」',
      },
    ],
  },
  reviewLogs: [],
};

describe('CopyEditorComponent', () => {
  let fixture: ComponentFixture<CopyEditorComponent>;
  let copySpy: jasmine.SpyObj<CopyService>;

  beforeEach(async () => {
    copySpy = jasmine.createSpyObj<CopyService>('CopyService', [
      'get',
      'addVersion',
      'check',
      'submit',
      'export',
      'generateImagePrompt',
      'uploadImage',
      'removeImage',
      'image',
    ]);
    copySpy.get.and.returnValue(of(detail));
    copySpy.image.and.returnValue(of(new Blob(['png'], { type: 'image/png' })));
    await TestBed.configureTestingModule({
      imports: [CopyEditorComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: CopyService, useValue: copySpy },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['info', 'error']) },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CopyEditorComponent);
    fixture.componentRef.setInput('id', '7');
    fixture.detectChanges();
  });

  it('用後端的 fullText 與 findings 標色', () => {
    const risk: HTMLElement = fixture.nativeElement.querySelector('cc-highlighted-text .risk');
    expect(risk.textContent).toBe('增強免疫力');
  });

  it('採用建議：替換片段後呼叫新增版本', () => {
    copySpy.addVersion.and.returnValue(of(detail));
    fixture.componentInstance.adoptSuggestion(detail.check!.findings[0]);

    expect(copySpy.addVersion).toHaveBeenCalledWith(7, {
      title: '冷泡烏龍',
      bullets: ['清香', '回甘', '方便'],
      description: '營養補給的好茶',
    });
  });

  it('修改這裡：打開編輯表單並選取命中的文字', fakeAsync(() => {
    fixture.componentInstance.editAt(detail.check!.findings[0]);
    fixture.detectChanges();
    tick();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('#edit-description');
    expect(document.activeElement).toBe(textarea);
    expect(textarea.value.slice(textarea.selectionStart, textarea.selectionEnd)).toBe('增強免疫力');
  }));

  it('套用例句：換掉選取的文字，還沒存成新版本', fakeAsync(() => {
    fixture.componentInstance.editAt(detail.check!.findings[0]);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.useExample('營養補給');
    tick();
    expect(fixture.componentInstance.form.controls.description.value).toBe('營養補給的好茶');
    expect(copySpy.addVersion).not.toHaveBeenCalled();
  }));

  it('賣點不是 3 點時也能進入編輯', () => {
    fixture.componentInstance.copy.set({
      ...detail,
      currentVersion: { ...detail.currentVersion, bullets: ['清香', '回甘', '方便', '好喝'] },
    });
    fixture.componentInstance.startEdit();
    expect(fixture.componentInstance.bullets.length).toBe(4);
  });

  it('核准前不顯示產生圖文 prompt 按鈕', () => {
    expect(fixture.nativeElement.querySelector('.image-prompt button')).toBeNull();
  });

  it('核准後產生圖文 prompt：呼叫 API 並顯示結果', () => {
    fixture.componentInstance.copy.set({ ...detail, status: 'APPROVED' });
    const withPrompt = {
      ...detail,
      status: 'APPROVED' as const,
      currentVersion: { ...detail.currentVersion, imagePrompt: 'Oolong tea, soft light' },
    };
    copySpy.generateImagePrompt.and.returnValue(of(withPrompt));

    fixture.componentInstance.generateImagePrompt();
    fixture.detectChanges();

    expect(copySpy.generateImagePrompt).toHaveBeenCalledWith(7);
    expect(fixture.nativeElement.querySelector('.prompt-text').textContent).toContain('Oolong tea, soft light');
  });

  it('附圖時：圖片的結果不標在文案上；清單標示「圖片畫面」，不提供改字按鈕', () => {
    const element: Finding = {
      ...detail.check!.findings[0],
      id: 32,
      matchedText: '穿白袍的醫師',
      start: 0,
      end: 0,
      riskLevel: 'HIGH',
      source: 'IMAGE_ELEMENT',
      detector: 'LLM',
    };
    fixture.componentInstance.copy.set({
      ...detail,
      currentVersion: { ...detail.currentVersion, hasImage: true, imageText: '' },
      check: { ...detail.check!, findings: [element, ...detail.check!.findings] },
    });
    fixture.detectChanges();

    // 文案上只標文案的結果（位置 0～0 的圖片結果不能套到 fullText 上）
    const risks = fixture.nativeElement.querySelectorAll('.text-box cc-highlighted-text .risk');
    expect(Array.from<HTMLElement>(risks).map((r) => r.textContent)).toEqual(['增強免疫力']);

    // 清單：文案的結果在前，圖片的在後；圖片的只有說明，沒有按鈕
    const items = fixture.nativeElement.querySelectorAll('cc-finding-list li');
    expect(items[0].textContent).toContain('增強免疫力');
    expect(items[1].querySelector('.source').textContent).toBe('圖片畫面');
    expect(items[1].querySelector('button')).toBeNull();
    expect(items[1].textContent).toContain('請換一張');
  });

  it('上傳商品圖：呼叫 API 並顯示新版本', () => {
    const file = new File(['png'], 'tea.png', { type: 'image/png' });
    copySpy.uploadImage.and.returnValue(
      of({ ...detail, currentVersion: { ...detail.currentVersion, versionNo: 2, hasImage: true, imageText: '' } }),
    );

    fixture.componentInstance.uploadImage(file);
    fixture.detectChanges();

    expect(copySpy.uploadImage).toHaveBeenCalledWith(7, file);
    expect(fixture.nativeElement.querySelector('cc-copy-image img.preview')).not.toBeNull();
  });

  it('編輯文字時不能換圖（上傳會用已儲存的文字，表單裡的修改會不見）', () => {
    const uploadButton = () =>
      Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('cc-copy-image button')).find((b) =>
        b.textContent?.includes('上傳商品圖'),
      );
    expect(uploadButton()).toBeDefined();

    fixture.componentInstance.startEdit();
    fixture.detectChanges();
    expect(uploadButton()).toBeUndefined();
  });

  it('退回時在頁面頂端顯示最新一筆退回理由', () => {
    fixture.componentInstance.copy.set({
      ...detail,
      status: 'REJECTED',
      reviewLogs: [{ id: 1, reviewerName: '主管', action: 'REJECT', comment: '語氣太誇張', createdAt: '' }],
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.banner.reject').textContent).toContain('語氣太誇張');
  });

  it('有高風險時送審按鈕 disabled', () => {
    fixture.componentInstance.copy.set({
      ...detail,
      check: { ...detail.check!, summary: { high: 1, medium: 0, hint: 0 }, submittable: false },
    });
    fixture.detectChanges();
    const button = Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('.action-bar button')).find(
      (b) => b.textContent?.includes('送審'),
    );
    expect(button?.disabled).toBeTrue();
  });

  it('可以送審時呼叫 submit', () => {
    copySpy.submit.and.returnValue(of({ ...detail, status: 'SUBMITTED' }));
    fixture.componentInstance.submit();
    expect(copySpy.submit).toHaveBeenCalledWith(7);
    expect(fixture.componentInstance.copy()?.status).toBe('SUBMITTED');
  });
});
