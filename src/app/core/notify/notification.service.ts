import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** 畫面下方的提示訊息 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  info(message: string): void {
    this.snackBar.open(message, '關閉', { duration: 3000 });
  }

  error(message: string): void {
    this.snackBar.open(message, '關閉', { duration: 6000, panelClass: 'cc-snack-error' });
  }
}
