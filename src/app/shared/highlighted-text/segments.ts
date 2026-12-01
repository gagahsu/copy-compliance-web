import { Finding } from '../../core/api/models';

/** 切割後的一個片段：finding 為 null 代表一般文字 */
export interface Segment {
  text: string;
  finding: Finding | null;
}

/**
 * 依 findings 把全文切成「一般片段」與「風險片段」（前端 SPEC 5.1）。
 * - start、end 是 UTF-16 index，直接用 String.prototype.slice，不用 Array.from（emoji 會錯位）。
 * - 後端保證不重疊；萬一重疊，後面那筆的起點改成前一筆的 end，並在 console 警告。
 */
export function toSegments(text: string, findings: Finding[]): Segment[] {
  const sorted = [...findings].sort((a, b) => a.start - b.start);
  const segments: Segment[] = [];
  let cursor = 0;

  for (const finding of sorted) {
    let start = Math.max(0, finding.start);
    const end = Math.min(text.length, finding.end);
    if (start < cursor) {
      console.warn('findings 範圍重疊，已調整起點', finding);
      start = cursor;
    }
    if (start >= end) {
      continue; // 完全被前一筆蓋住，或位置不合法
    }
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), finding: null });
    }
    segments.push({ text: text.slice(start, end), finding });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), finding: null });
  }
  return segments;
}
