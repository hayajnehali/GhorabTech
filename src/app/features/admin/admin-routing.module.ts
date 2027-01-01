import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListComponent } from './category/product-category/product/product-list/product-list.component';
import { SliderComponent } from './dashboard/slider/slider.component';
import { SliderListComponent } from './dashboard/slider-list/slider-list.component';
/** مجموعات القائمة الجانبية بترتيب ظهورها. الصفحة بدون menuGroup لا تظهر في القائمة */
export const MENU_GROUPS = [
  'dashboard.menu-sales',
  'dashboard.menu-products',
  'dashboard.menu-store',
];

export const routesAdmin: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
    data: {
      label: 'dashboard.dashboard',
      icon: 'analytics',
      menuGroup: 'dashboard.menu-sales',
    },
  },
  {
    path: 'cart',
    loadChildren: () => import('./cart/cart.module').then((m) => m.CartModule),
    data: {
      label: 'cart.orders',
      icon: 'receipt_long',
      menuGroup: 'dashboard.menu-sales',
    },
  },
  {
    path: 'product',
    component: ProductListComponent,
    data: {
      label: 'product.product-list',
      icon: 'inventory_2',
      menuGroup: 'dashboard.menu-products',
    },
  },
  {
    path: 'category',
    loadChildren: () =>
      import('./category/category.module').then((m) => m.CategoryModule),
    data: {
      label: 'category.category',
      icon: 'category',
      menuGroup: 'dashboard.menu-products',
    },
  },
  {
    path: 'keyAttribute',
    loadChildren: () =>
      import('./key-attribute/key-attribute.module').then(
        (m) => m.KeyAttributeModule,
      ),
    data: {
      label: 'keyAttribute.key-attribute',
      icon: 'tune',
      menuGroup: 'dashboard.menu-products',
    },
  },
  {
    path: 'product-collection',
    loadChildren: () =>
      import('./product-collection/product-collection.module').then(
        (m) => m.ProductCollectionModule,
      ),
    data: {
      label: 'product-collection.product-collections',
      icon: 'collections_bookmark',
      menuGroup: 'dashboard.menu-products',
    },
  },
  {
    path: 'slider-list',
    component: SliderListComponent,
    data: {
      label: 'slider.sliders',
      icon: 'view_carousel',
      menuGroup: 'dashboard.menu-store',
    },
  },
  {
    path: 'delivery',
    loadChildren: () =>
      import('./delivery/delivery.module').then((m) => m.DeliveryModule),
    data: {
      label: 'delivery.delivery',
      icon: 'local_shipping',
      menuGroup: 'dashboard.menu-store',
    },
  },
  {
    path: 'users',
    loadChildren: () => import('./user/user.module').then((m) => m.UserModule),
    data: {
      label: 'user.users',
      icon: 'groups',
      menuGroup: 'dashboard.menu-store',
    },
  },
  // أي مسار غير معروف داخل user
  { path: '**', redirectTo: '', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forChild(routesAdmin)],
  exports: [RouterModule],
})
export class AdminModuleRoutingModule {}
