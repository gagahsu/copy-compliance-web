import { inject } from '@angular/core';
import { Routes } from '@angular/router';

import { authGuard, homePathOf, roleGuard } from './core/auth/auth.guards';
import { AuthService } from './core/auth/auth.service';
import { LayoutComponent } from './core/layout/layout.component';

/**
 * 路由（前端 SPEC 第 3 節）。
 * 登入頁在外框之外；其他頁面都在 LayoutComponent 底下，先經過 authGuard 確認已登入，
 * 再用 roleGuard 檢查角色。
 */
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
    title: '登入',
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        // 首頁依角色導向：BUYER、ADMIN → 我的文案；REVIEWER → 待審核
        path: '',
        pathMatch: 'full',
        redirectTo: () => homePathOf(inject(AuthService).user()!.role),
      },
      {
        path: 'products',
        canActivate: [roleGuard(['BUYER', 'ADMIN'])],
        loadComponent: () =>
          import('./features/products/product-list/product-list.component').then((m) => m.ProductListComponent),
        title: '商品',
      },
      {
        path: 'products/new',
        canActivate: [roleGuard(['BUYER', 'ADMIN'])],
        loadComponent: () =>
          import('./features/products/product-form/product-form.component').then((m) => m.ProductFormComponent),
        title: '新增商品',
      },
      {
        path: 'products/:id/edit',
        canActivate: [roleGuard(['BUYER', 'ADMIN'])],
        loadComponent: () =>
          import('./features/products/product-form/product-form.component').then((m) => m.ProductFormComponent),
        title: '編輯商品',
      },
      {
        path: 'copies',
        canActivate: [roleGuard(['BUYER', 'ADMIN'])],
        loadComponent: () => import('./features/copies/copy-list/copy-list.component').then((m) => m.CopyListComponent),
        title: '我的文案',
      },
      {
        path: 'copies/new',
        canActivate: [roleGuard(['BUYER', 'ADMIN'])],
        loadComponent: () => import('./features/copies/copy-new/copy-new.component').then((m) => m.CopyNewComponent),
        title: '新增文案',
      },
      {
        path: 'copies/:id',
        canActivate: [roleGuard(['BUYER', 'ADMIN'])],
        loadComponent: () =>
          import('./features/copies/copy-editor/copy-editor.component').then((m) => m.CopyEditorComponent),
        title: '文案編輯器',
      },
      {
        // 版本紀錄所有角色都能看（主管審核時也會參考）
        path: 'copies/:id/versions',
        loadComponent: () =>
          import('./features/copies/copy-versions/copy-versions.component').then((m) => m.CopyVersionsComponent),
        title: '版本紀錄',
      },
      {
        path: 'review',
        canActivate: [roleGuard(['REVIEWER', 'ADMIN'])],
        loadComponent: () =>
          import('./features/review/review-list/review-list.component').then((m) => m.ReviewListComponent),
        title: '待審核',
      },
      {
        path: 'review/:id',
        canActivate: [roleGuard(['REVIEWER', 'ADMIN'])],
        loadComponent: () =>
          import('./features/review/review-page/review-page.component').then((m) => m.ReviewPageComponent),
        title: '審核',
      },
      {
        path: 'admin/categories',
        canActivate: [roleGuard(['ADMIN'])],
        loadComponent: () =>
          import('./features/admin/category-list/category-list.component').then((m) => m.CategoryListComponent),
        title: '品類維護',
      },
      {
        path: 'admin/rules',
        canActivate: [roleGuard(['ADMIN'])],
        loadComponent: () => import('./features/admin/rule-list/rule-list.component').then((m) => m.RuleListComponent),
        title: '法規規則',
      },
      {
        path: 'admin/templates',
        canActivate: [roleGuard(['ADMIN'])],
        loadComponent: () =>
          import('./features/admin/template-list/template-list.component').then((m) => m.TemplateListComponent),
        title: '文案模板',
      },
      {
        path: 'forbidden',
        loadComponent: () => import('./features/forbidden/forbidden.component').then((m) => m.ForbiddenComponent),
        title: '無權限',
      },
      {
        // 其他網址：顯示「找不到頁面」（放最後，前面的路由都沒對到才會到這裡）
        path: '**',
        loadComponent: () => import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
        title: '找不到頁面',
      },
    ],
  },
];
