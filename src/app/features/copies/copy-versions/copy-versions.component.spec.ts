import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { CopyService } from '../../../core/api/copy.service';
import { VersionSummary } from '../../../core/api/models';
import { CopyVersionsComponent } from './copy-versions.component';

function version(no: number, text: string): VersionSummary {
  return {
    version: { versionNo: no, title: 't', bullets: [], description: text, fullText: text, imagePrompt: null, hasImage: false, imageText: null, createdAt: '' },
    summary: { high: no === 1 ? 1 : 0, medium: 0, hint: 0 },
  };
}

describe('CopyVersionsComponent', () => {
  let fixture: ComponentFixture<CopyVersionsComponent>;

  beforeEach(async () => {
    const copySpy = jasmine.createSpyObj<CopyService>('CopyService', ['versions']);
    copySpy.versions.and.returnValue(of([version(1, '第一版內容'), version(2, '第二版內容'), version(3, '第三版內容')]));
    await TestBed.configureTestingModule({
      imports: [CopyVersionsComponent],
      providers: [provideRouter([]), { provide: CopyService, useValue: copySpy }],
    }).compileComponents();
    fixture = TestBed.createComponent(CopyVersionsComponent);
    fixture.componentRef.setInput('id', '7');
    fixture.detectChanges();
  });

  it('預設並排比較最後兩版', () => {
    const texts = Array.from(fixture.nativeElement.querySelectorAll('.compare .text')).map((el) => (el as HTMLElement).textContent);
    expect(texts).toEqual(['第二版內容', '第三版內容']);
  });

  it('最多只能勾兩個版本：勾第三個時取消最早勾的', () => {
    fixture.componentInstance.toggle(1);
    expect(fixture.componentInstance.selected()).toEqual([3, 1]);
    expect(fixture.componentInstance.compared().map((v) => v.version.versionNo)).toEqual([1, 3]);
  });
});
