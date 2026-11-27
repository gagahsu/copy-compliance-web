import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
    title: '登入',
  },
  {
    path: 'admin/categories',
    // 延遲載入：使用者進到這個網址時才下載這個頁面的程式
    loadComponent: () =>
      import('./features/admin/category-list/category-list.component').then(
        (m) => m.CategoryListComponent,
      ),
    title: '品類維護',
  },
  // 暫時把首頁導到品類頁；做完登入功能後，改成依角色導向
  { path: '', redirectTo: 'admin/categories', pathMatch: 'full' },
];
