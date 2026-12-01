import { CopyContent, Finding, VersionContent } from '../../core/api/models';

/**
 * 從改寫建議取出「可以直接替換的文字」。
 * 規則：建議剛好寫成「改為「…」」時，括號裡的文字就是替換內容；其他寫法都是說明，回傳 null。
 * 例：「改為「營養補給」」→「營養補給」；「改為描述口感，例如「清爽順口」」→ null（不能一鍵採用）
 */
export function extractReplacement(suggestion: string | null): string | null {
  if (!suggestion) {
    return null;
  }
  const match = /^改為「([^「」]+)」$/.exec(suggestion.trim());
  return match ? match[1] : null;
}

/**
 * 取出改寫建議裡所有「…」括起來的例句，編輯時做成按鈕，點一下就換掉選取的文字。
 * 例：「改為一般族群，例如「全家人」「上班族」」→ ['全家人', '上班族']
 */
export function extractExamples(suggestion: string | null): string[] {
  if (!suggestion) {
    return [];
  }
  return Array.from(suggestion.matchAll(/「([^「」]+)」/g), (match) => match[1]);
}

/** finding 落在哪個欄位，以及在該欄位裡的位置。field：0 = 標題、1～n = 賣點、最後一個 = 描述 */
export interface FieldRange {
  field: number;
  start: number;
  end: number;
}

/**
 * 把 fullText 上的位置換算回「標題、賣點、描述」其中一個欄位。
 * fullText = title + \n + bullets（以 \n 串接）+ \n + description（後端 SPEC 第 4 節）。
 * finding 跨越兩個欄位（範圍包含 \n）時回傳 null。
 */
export function locateFinding(version: VersionContent, finding: Finding): FieldRange | null {
  const fields = [version.title, ...version.bullets, version.description];
  let offset = 0;
  for (let i = 0; i < fields.length; i++) {
    const fieldStart = offset;
    const fieldEnd = offset + fields[i].length;
    if (finding.start >= fieldStart && finding.end <= fieldEnd) {
      return { field: i, start: finding.start - fieldStart, end: finding.end - fieldStart };
    }
    offset = fieldEnd + 1; // +1 是欄位之間的 \n
  }
  return null;
}

/** 把 finding 那一段替換成新文字，回傳新的標題、賣點、描述。跨越兩個欄位時無法替換，回傳 null。 */
export function applyReplacement(version: VersionContent, finding: Finding, replacement: string): CopyContent | null {
  const range = locateFinding(version, finding);
  if (!range) {
    return null;
  }
  const fields = [version.title, ...version.bullets, version.description];
  const text = fields[range.field];
  fields[range.field] = text.slice(0, range.start) + replacement + text.slice(range.end);
  return {
    title: fields[0],
    bullets: fields.slice(1, fields.length - 1),
    description: fields[fields.length - 1],
  };
}
