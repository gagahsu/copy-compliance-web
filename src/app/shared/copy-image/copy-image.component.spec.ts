import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CopyService } from '../../core/api/copy.service';
import { Finding, VersionContent } from '../../core/api/models';
import { NotificationService } from '../../core/notify/notification.service';
import { CopyImageComponent } from './copy-image.component';

const noImage: VersionContent = {
  versionNo: 1,
  title: '冷泡烏龍',
  bullets: ['清香'],
  description: '好茶',
  fullText: '冷泡烏龍\n清香\n好茶',
  imagePrompt: null,
  hasImage: false,
  imageText: null,
  createdAt: '',
};

const withImage: VersionContent = { ...noImage, versionNo: 2, hasImage: true, imageText: '三高族群首選\n冷泡烏龍' };

const imageTextFinding: Finding = {
  id: 41,
  matchedText: '三高族群',
  start: 0,
  end: 4,
  riskLevel: 'HIGH',
  source: 'IMAGE_TEXT',
  detector: 'RULE',
  legalBasis: '準則第 5 條第 1 款',
  reason: '疾病族群訴求',
  suggestion: null,
};

describe('CopyImageComponent', () => {
  let fixture: ComponentFixture<CopyImageComponent>;
  let copySpy: jasmine.SpyObj<CopyService>;
  let notifySpy: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    copySpy = jasmine.createSpyObj<CopyService>('CopyService', ['image']);
    copySpy.image.and.returnValue(of(new Blob(['png'], { type: 'image/png' })));
    notifySpy = jasmine.createSpyObj<NotificationService>('NotificationService', ['info', 'error']);
    await TestBed.configureTestingModule({
      imports: [CopyImageComponent],
      providers: [
        { provide: CopyService, useValue: copySpy },
        { provide: NotificationService, useValue: notifySpy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CopyImageComponent);
    fixture.componentRef.setInput('copyId', 7);
  });

  it('沒有圖片時顯示說明，不下載圖片', () => {
    fixture.componentRef.setInput('version', noImage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('可以附一張商品圖');
    expect(copySpy.image).not.toHaveBeenCalled();
  });

  it('有圖片時下載並顯示，圖上文字依 IMAGE_TEXT 結果標色', () => {
    fixture.componentRef.setInput('version', withImage);
    fixture.componentRef.setInput('findings', [imageTextFinding]);
    fixture.detectChanges();

    expect(copySpy.image).toHaveBeenCalledWith(7, 2);
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img.preview');
    expect(img.src).toMatch(/^blob:/);
    expect(fixture.nativeElement.querySelector('.image-text .risk').textContent).toBe('三高族群');
  });

  it('唯讀時不顯示上傳按鈕；可編輯時依有沒有圖片顯示「上傳商品圖」或「換一張圖」', () => {
    fixture.componentRef.setInput('version', noImage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();

    fixture.componentRef.setInput('editable', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').textContent).toContain('上傳商品圖');

    fixture.componentRef.setInput('version', withImage);
    fixture.detectChanges();
    const labels = Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button')).map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(['換一張圖', '移除圖片']);
  });

  it('選檔：格式或大小不符時顯示錯誤，不送出；符合時送出 upload', () => {
    fixture.componentRef.setInput('version', noImage);
    fixture.componentRef.setInput('editable', true);
    fixture.detectChanges();
    const emitted: File[] = [];
    fixture.componentInstance.upload.subscribe((file) => emitted.push(file));

    const pick = (file: File) => {
      const picker = { files: [file], value: 'C:\\fakepath\\x' } as unknown as HTMLInputElement;
      fixture.componentInstance.onPick(picker);
      expect(picker.value).toBe(''); // 清空，下次選同一個檔案也會觸發
    };

    pick(new File(['gif'], 'a.gif', { type: 'image/gif' }));
    pick(new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' }));
    expect(notifySpy.error).toHaveBeenCalledTimes(2);
    expect(emitted.length).toBe(0);

    const ok = new File(['png'], 'tea.png', { type: 'image/png' });
    pick(ok);
    expect(emitted).toEqual([ok]);
  });
});
