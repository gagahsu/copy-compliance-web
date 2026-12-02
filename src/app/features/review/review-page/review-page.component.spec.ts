import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CopyService } from '../../../core/api/copy.service';
import { CopyDetail } from '../../../core/api/models';
import { NotificationService } from '../../../core/notify/notification.service';
import { ReviewPageComponent } from './review-page.component';

const submitted = {
  id: 7,
  productId: 1,
  productName: '冷泡烏龍茶包',
  source: 'IMPORTED',
  status: 'SUBMITTED',
  currentVersion: { versionNo: 2, title: 't', bullets: ['a', 'b', 'c'], description: 'd', fullText: 't\na\nb\nc\nd', imagePrompt: null, hasImage: false, imageText: null, createdAt: '' },
  check: { summary: { high: 0, medium: 0, hint: 0 }, submittable: false, findings: [] },
  reviewLogs: [],
} as CopyDetail;

describe('ReviewPageComponent', () => {
  let fixture: ComponentFixture<ReviewPageComponent>;
  let copySpy: jasmine.SpyObj<CopyService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;

  function dialogReturns(value: unknown): void {
    dialogSpy.open.and.returnValue({ afterClosed: () => of(value) } as ReturnType<MatDialog['open']>);
  }

  beforeEach(async () => {
    copySpy = jasmine.createSpyObj<CopyService>('CopyService', ['get', 'review']);
    copySpy.get.and.returnValue(of(submitted));
    copySpy.review.and.returnValue(of(submitted));
    dialogSpy = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      imports: [ReviewPageComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: CopyService, useValue: copySpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: NotificationService, useValue: jasmine.createSpyObj('NotificationService', ['info', 'error']) },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ReviewPageComponent);
    fixture.componentRef.setInput('id', '7');
    fixture.detectChanges();
  });

  it('退回時把對話框輸入的理由送給後端', () => {
    dialogReturns('第二點賣點語氣太誇張');
    fixture.componentInstance.reject();
    expect(copySpy.review).toHaveBeenCalledWith(7, { action: 'REJECT', comment: '第二點賣點語氣太誇張' });
  });

  it('退回對話框按取消時不送出', () => {
    dialogReturns(undefined);
    fixture.componentInstance.reject();
    expect(copySpy.review).not.toHaveBeenCalled();
  });

  it('核准', () => {
    dialogReturns(true);
    fixture.componentInstance.approve();
    expect(copySpy.review).toHaveBeenCalledWith(7, { action: 'APPROVE', comment: null });
  });
});
