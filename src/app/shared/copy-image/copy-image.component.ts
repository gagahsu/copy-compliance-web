import { Component, effect, inject, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

import { CopyService } from '../../core/api/copy.service';
import { Finding, VersionContent } from '../../core/api/models';
import { NotificationService } from '../../core/notify/notification.service';
import { HighlightedTextComponent } from '../highlighted-text/highlighted-text.component';

/** 後端接受的圖片格式與大小（後端 SPEC 4 copy_images），前端先檢查，少一次來回 */
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * 商品圖區塊（前端 SPEC 4.4）：顯示目前版本的圖片與讀出的圖上文字（依 IMAGE_TEXT 結果標色）。
 * editable 時可以上傳、更換、移除；真正呼叫 API 由父元件處理（它要更新整份文案）。
 * 文案編輯器與審核頁共用。
 */
@Component({
  selector: 'cc-copy-image',
  imports: [MatButtonModule, HighlightedTextComponent],
  templateUrl: './copy-image.component.html',
  styleUrl: './copy-image.component.scss',
})
export class CopyImageComponent {
  private readonly copyService = inject(CopyService);
  private readonly notify = inject(NotificationService);

  readonly copyId = input.required<number>();
  readonly version = input.required<VersionContent>();
  /** source 為 IMAGE_TEXT 的結果，位置指向 version.imageText */
  readonly findings = input<Finding[]>([]);
  readonly activeFindingId = input<number | null>(null);
  readonly editable = input(false);
  readonly busy = input(false);

  readonly upload = output<File>();
  readonly remove = output<void>();
  readonly findingClick = output<number>();

  /** 圖片的暫時網址（blob:…）。圖片要帶 token 下載，不能直接把 API 網址放進 <img src> */
  readonly imageUrl = signal<string | null>(null);

  readonly acceptTypes = ACCEPTED_TYPES.join(',');

  constructor() {
    // 版本改變時重新下載圖片；舊的暫時網址要釋放（revoke），不然會一直佔用記憶體
    effect((onCleanup) => {
      const version = this.version();
      const copyId = this.copyId();
      this.imageUrl.set(null);
      if (!version.hasImage) {
        return;
      }
      let url: string | null = null;
      const subscription = this.copyService.image(copyId, version.versionNo).subscribe((blob) => {
        url = URL.createObjectURL(blob);
        this.imageUrl.set(url);
      });
      onCleanup(() => {
        subscription.unsubscribe();
        if (url) {
          URL.revokeObjectURL(url);
        }
      });
    });
  }

  /** 選好檔案：先檢查格式與大小，通過才交給父元件上傳 */
  onPick(picker: HTMLInputElement): void {
    const file = picker.files?.[0];
    picker.value = ''; // 清空，下次選同一個檔案也會觸發 change
    if (!file) {
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      this.notify.error('只接受 JPEG、PNG、WebP 圖片');
      return;
    }
    if (file.size > MAX_BYTES) {
      this.notify.error('圖片不可超過 5 MB');
      return;
    }
    this.upload.emit(file);
  }
}
