import { Role } from '../api/models';

/** 側邊選單項目與可以看到的角色（前端 SPEC 第 2 節） */
export interface MenuItem {
  label: string;
  path: string;
  icon: string;
  roles: Role[];
}

export const MENU_ITEMS: MenuItem[] = [
  { label: '商品', path: '/products', icon: 'inventory_2', roles: ['BUYER', 'ADMIN'] },
  { label: '我的文案', path: '/copies', icon: 'description', roles: ['BUYER', 'ADMIN'] },
  { label: '待審核', path: '/review', icon: 'fact_check', roles: ['REVIEWER', 'ADMIN'] },
  { label: '後台：品類', path: '/admin/categories', icon: 'category', roles: ['ADMIN'] },
  { label: '後台：法規規則', path: '/admin/rules', icon: 'gavel', roles: ['ADMIN'] },
  { label: '後台：文案模板', path: '/admin/templates', icon: 'article', roles: ['ADMIN'] },
];
