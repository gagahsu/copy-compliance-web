import { Finding, VersionContent } from '../../core/api/models';
import { applyReplacement, extractExamples, extractReplacement, locateFinding } from './copy-text';

const version: VersionContent = {
  versionNo: 1,
  title: '🍵冷泡烏龍',
  bullets: ['１００％台灣茶', '冷熱皆宜', '方便攜帶'],
  description: '每天一杯控制血壓',
  fullText: '🍵冷泡烏龍\n１００％台灣茶\n冷熱皆宜\n方便攜帶\n每天一杯控制血壓',
  imagePrompt: null,
  hasImage: false,
  imageText: null,
  createdAt: '',
};

function finding(start: number, end: number): Finding {
  return {
    id: 1,
    start,
    end,
    matchedText: version.fullText.slice(start, end),
    riskLevel: 'HIGH',
    source: 'TEXT',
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

describe('extractExamples', () => {
  it('取出所有「…」裡的例句', () => {
    expect(extractExamples('刪除疾病族群訴求，改為一般族群，例如「全家人」「上班族」')).toEqual(['全家人', '上班族']);
    expect(extractExamples('改為「營養補給」')).toEqual(['營養補給']);
  });

  it('沒有例句時回傳空陣列', () => {
    expect(extractExamples('刪除此宣稱')).toEqual([]);
    expect(extractExamples(null)).toEqual([]);
  });
});

describe('locateFinding', () => {
  it('換算成欄位與欄位內的位置', () => {
    const start = version.fullText.indexOf('控制血壓');
    expect(locateFinding(version, finding(start, start + 4))).toEqual({ field: 4, start: 4, end: 8 });
    expect(locateFinding(version, finding(7, 11))).toEqual({ field: 1, start: 0, end: 4 });
  });

  it('跨越兩個欄位時回傳 null', () => {
    expect(locateFinding(version, finding(5, 9))).toBeNull();
  });
});
