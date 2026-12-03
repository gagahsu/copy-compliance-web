import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Finding } from '../../core/api/models';
import { HighlightedTextComponent } from './highlighted-text.component';
import { toSegments } from './segments';

function finding(id: number, start: number, end: number, text: string, level: Finding['riskLevel'] = 'HIGH'): Finding {
  return {
    id,
    start,
    end,
    matchedText: text,
    riskLevel: level,
    source: 'TEXT',
    detector: 'RULE',
    legalBasis: '準則第 5 條',
    reason: '測試理由',
    suggestion: null,
  };
}

/** 前端 CLAUDE.md 規定的情境：多筆不重疊、相鄰、emoji 與全形字、空 findings */
describe('toSegments（切割規則）', () => {
  it('空 findings：整段都是一般文字', () => {
    expect(toSegments('清爽好喝', [])).toEqual([{ text: '清爽好喝', finding: null }]);
  });

  it('多筆不重疊：依位置切成一般與風險片段（輸入順序打亂也一樣）', () => {
    const text = '幫你降血壓，也能改善便秘。';
    const a = finding(1, 2, 5, '降血壓');
    const b = finding(2, 8, 12, '改善便秘');

    const segments = toSegments(text, [b, a]);

    expect(segments.map((s) => s.text)).toEqual(['幫你', '降血壓', '，也能', '改善便秘', '。']);
    expect(segments[1].finding).toBe(a);
    expect(segments[3].finding).toBe(b);
  });

  it('相鄰的 finding：中間沒有空的一般片段', () => {
    const segments = toSegments('最佳降血壓', [finding(1, 0, 2, '最佳', 'HINT'), finding(2, 2, 5, '降血壓')]);
    expect(segments.map((s) => s.text)).toEqual(['最佳', '降血壓']);
  });

  it('含 emoji 與全形字：位置是 UTF-16 index，用 slice 切不會錯位', () => {
    // 🍵 在 UTF-16 佔 2 個位置，所以「１００％」從 index 2 開始
    const text = '🍵１００％台灣茶，每天一杯控制血壓😊';
    const segments = toSegments(text, [finding(1, 2, 6, '１００％', 'HINT'), finding(2, 14, 18, '控制血壓')]);

    expect(segments.map((s) => s.text)).toEqual(['🍵', '１００％', '台灣茶，每天一杯', '控制血壓', '😊']);
  });

  it('萬一重疊：後面那筆從前一筆的 end 開始，並在 console 警告', () => {
    spyOn(console, 'warn');
    const segments = toSegments('降血壓血糖', [finding(1, 0, 3, '降血壓'), finding(2, 2, 5, '壓血糖')]);

    expect(segments.map((s) => s.text)).toEqual(['降血壓', '血糖']);
    expect(console.warn).toHaveBeenCalled();
  });
});

describe('HighlightedTextComponent', () => {
  let fixture: ComponentFixture<HighlightedTextComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(HighlightedTextComponent);
  });

  it('風險片段依等級加上 class，並有文字標籤（不只靠顏色）', () => {
    fixture.componentRef.setInput('text', '標題\n幫你降血壓');
    fixture.componentRef.setInput('findings', [finding(7, 5, 8, '降血壓')]);
    fixture.detectChanges();

    const risk: HTMLElement = fixture.nativeElement.querySelector('.risk');
    expect(risk.textContent).toBe('降血壓');
    expect(risk.classList).toContain('high');
    expect(risk.getAttribute('aria-label')).toContain('高風險');
    // aria-label 會取代按鈕文字，必須包含字句本身，螢幕閱讀器才念得出是哪幾個字
    expect(risk.getAttribute('aria-label')).toContain('「降血壓」');
  });

  it('點擊風險片段送出 findingClick', () => {
    fixture.componentRef.setInput('text', '幫你降血壓');
    fixture.componentRef.setInput('findings', [finding(7, 2, 5, '降血壓')]);
    fixture.detectChanges();
    let clicked: number | undefined;
    fixture.componentInstance.findingClick.subscribe((id) => (clicked = id));

    fixture.nativeElement.querySelector('.risk').click();

    expect(clicked).toBe(7);
  });

  it('文案裡的 HTML 會被當成文字顯示，不會被執行', () => {
    fixture.componentRef.setInput('text', '<img src=x onerror=alert(1)>好喝');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});
