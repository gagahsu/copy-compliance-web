import { Finding, VersionContent } from '../../core/api/models';
import { applyReplacement, extractReplacement } from './copy-text';

const version: VersionContent = {
  versionNo: 1,
  title: '🍵冷泡烏龍',
  bullets: ['１００％台灣茶', '冷熱皆宜', '方便攜帶'],
  description: '每天一杯控制血壓',
  fullText: '🍵冷泡烏龍\n１００％台灣茶\n冷熱皆宜\n方便攜帶\n每天一杯控制血壓',
  createdAt: '',
};

function finding(start: number, end: number): Finding {
  return {
    id: 1,
    start,
    end,
    matchedText: version.fullText.slice(start, end),
    riskLevel: 'HIGH',
    detector: 'RULE',
    legalBasis: 'x',
    reason: 'x',
    suggestion: null,
  };
}

describe('extractReplacement', () => {
  it('「改為「…」」取出括號內文字', () => {
    expect(extractReplacement('改為「營養補給」')).toBe('營養補給');
  });

  it('說明性的建議回傳 null', () => {
    expect(extractReplacement('改為描述口感，例如「清爽順口」')).toBeNull();
    expect(extractReplacement('刪除此宣稱')).toBeNull();
    expect(extractReplacement(null)).toBeNull();
  });
});

describe('applyReplacement', () => {
  it('替換賣點裡的片段（emoji 佔兩個位置也算得對）', () => {
    // 「🍵冷泡烏龍」佔 6 個位置（emoji 算 2），加上 \n 後，「１００％」在 index 7～11
    const result = applyReplacement(version, finding(7, 11), '嚴選');
    expect(result?.bullets[0]).toBe('嚴選台灣茶');
    expect(result?.title).toBe('🍵冷泡烏龍');
  });

  it('替換描述裡的片段', () => {
    const start = version.fullText.indexOf('控制血壓');
    const result = applyReplacement(version, finding(start, start + 4), '暢快解渴');
    expect(result?.description).toBe('每天一杯暢快解渴');
  });

  it('跨越兩個欄位時回傳 null', () => {
    expect(applyReplacement(version, finding(5, 9), 'x')).toBeNull();
  });
});
