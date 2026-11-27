import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { CopyTemplate } from '../../../core/api/models';
import { TemplateService } from '../../../core/api/template.service';
import { TemplateFormDialogComponent } from './template-form-dialog.component';

describe('TemplateFormDialogComponent', () => {
  it('範例文案最多 3 篇；儲存時送出完整內容並關閉對話框', () => {
    const templateSpy = jasmine.createSpyObj<TemplateService>('TemplateService', ['create', 'update']);
    templateSpy.update.and.returnValue(of({} as CopyTemplate));
    const dialogRef = jasmine.createSpyObj<MatDialogRef<TemplateFormDialogComponent>>('MatDialogRef', ['close']);
    const template: CopyTemplate = {
      id: 1,
      categoryId: 1,
      categoryName: '食品',
      channel: '電商',
      templateBody: '品名：{{name}}',
      fewShotExamples: ['範例一'],
      version: 1,
      enabled: true,
    };
    TestBed.configureTestingModule({
      imports: [TemplateFormDialogComponent],
      providers: [
        provideNoopAnimations(),
        { provide: TemplateService, useValue: templateSpy },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: { template, categories: [] } },
      ],
    });
    const component = TestBed.createComponent(TemplateFormDialogComponent).componentInstance;

    for (let i = 0; i < 5; i++) {
      component.addExample();
    }
    expect(component.examples.length).toBe(3);
    component.examples.at(1).setValue('範例二');
    component.examples.at(2).setValue('範例三');
    component.save();

    expect(templateSpy.update).toHaveBeenCalledWith(1, {
      categoryId: 1,
      channel: '電商',
      templateBody: '品名：{{name}}',
      fewShotExamples: ['範例一', '範例二', '範例三'],
      enabled: true,
    });
    expect(dialogRef.close).toHaveBeenCalledWith(true);
  });
});
