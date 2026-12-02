import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { CategoryService } from '../../../core/api/category.service';
import { Rule } from '../../../core/api/models';
import { RuleService } from '../../../core/api/rule.service';
import { RuleListComponent } from './rule-list.component';

function rule(code: string, pattern: string): Rule {
  return {
    id: code.length,
    categoryId: 1,
    categoryCode: 'FOOD',
    ruleCode: code,
    matchType: 'KEYWORD',
    pattern,
    riskLevel: 'HIGH',
    legalBasis: 'x',
    reason: 'x',
    suggestion: null,
    enabled: true,
  };
}

describe('RuleListComponent', () => {
  let fixture: ComponentFixture<RuleListComponent>;
  let ruleSpy: jasmine.SpyObj<RuleService>;

  beforeEach(async () => {
    ruleSpy = jasmine.createSpyObj<RuleService>('RuleService', ['list', 'importCsv']);
    ruleSpy.list.and.returnValue(of([rule('A-1', '降血壓'), rule('A-22', '抗癌')]));
    const categorySpy = jasmine.createSpyObj<CategoryService>('CategoryService', ['listAll']);
    categorySpy.listAll.and.returnValue(
      of([{ id: 1, code: 'FOOD', name: '食品', legalSummary: null, brandGuide: null, imageStyleGuide: null, imageCheckGuide: null, enabled: true }]),
    );
    await TestBed.configureTestingModule({
      imports: [RuleListComponent],
      providers: [
        provideNoopAnimations(),
        { provide: RuleService, useValue: ruleSpy },
        { provide: CategoryService, useValue: categorySpy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(RuleListComponent);
    fixture.detectChanges();
  });

  it('預設載入第一個品類的規則', () => {
    expect(ruleSpy.list).toHaveBeenCalledWith(1);
    expect(fixture.nativeElement.querySelectorAll('tr[mat-row]').length).toBe(2);
  });

  it('搜尋 pattern 只顯示符合的規則', () => {
    fixture.componentInstance.keyword.set('抗癌');
    fixture.detectChanges();
    const rows = fixture.nativeElement.querySelectorAll('tr[mat-row]');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('A-22');
  });

  it('CSV 匯入後顯示成功與失敗筆數', () => {
    ruleSpy.importCsv.and.returnValue(
      of({ successCount: 1, failureCount: 1, failures: [{ line: 3, reason: '品類代碼不存在：NOPE' }] }),
    );
    const file = new File(['x'], 'rules.csv');
    fixture.componentInstance.onCsvSelected({ target: { files: [file], value: '' } } as unknown as Event);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.result').textContent).toContain('第 3 行：品類代碼不存在：NOPE');
  });
});
