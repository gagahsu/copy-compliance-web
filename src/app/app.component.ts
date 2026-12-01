import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** 根元件：只放 router-outlet。登入後的外框在 LayoutComponent */
@Component({
  selector: 'cc-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class AppComponent {}
