import { CopyContent, Finding, VersionContent } from '../../core/api/models';

/**
 * 從改寫建議取出「可以直接替換的文字」。
 * 規則：建議剛好寫成「改為「…」」時，括號裡的文字就是替換內容；其他寫法都是說明，回傳 null。
 * 例：「改為「營養補給」」→「營養補給」；「改為描述口感，例如「清爽順口」」→ null（只能複製）
 */
export function extractReplacement(suggestion: string | null): string | null {
  if (!suggestion) {
    return null;
  }
  const match = /^改為「([^「」]+)」$/.exec(suggestion.trim());
  return match ? match[1] : null;
}

/**
 * 把 fullText 上的一段替換成新文字，換算回「標題、賣點、描述」三個欄位。
 * fullText = title + \n + bullets（以 \n 串接）+ \n + description（後端 SPEC 第 4 節）。
 * finding 跨越兩個欄位（範圍包含 \n）時無法替換，回傳 null。
 */
export function applyReplacement(version: VersionContent, finding: Finding, replacement: string): CopyContent | null {
  const fields = [version.title, ...version.bullets, version.description];
  let offset = 0;
  for (let i = 0; i < fields.length; i++) {
    const fieldStart = offset;
    const fieldEnd = offset + fields[i].length;
    if (finding.start >= fieldStart && finding.end <= fieldEnd) {
      const localStart = finding.start - fieldStart;
      const localEnd = finding.end - fieldStart;
      const updated = [...fields];
      updated[i] = fields[i].slice(0, localStart) + replacement + fields[i].slice(localEnd);
      return {
        title: updated[0],
        bullets: updated.slice(1, updated.length - 1),
        description: updated[updated.length - 1],
      };
    }
    offset = fieldEnd + 1; // +1 是欄位之間的 \n
  }
  return null;
}
