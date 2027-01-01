import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CartService } from '@shared/services/cart.service';
import { ResponsiveService } from '@shared/services/responsive.service';
import { filter, timer } from 'rxjs';
import { MENU_GROUPS, routesAdmin } from '../../admin-routing.module';

const COLLAPSED_KEY = 'adminMenuCollapsed';
const NEW_ORDERS_EVERY_MS = 60_000;

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
  standalone: false,
})
export class AdminLayOutComponent {
  menuGroups = MENU_GROUPS.map((label) => ({
    label,
    routes: routesAdmin.filter((r) => r.data?.['menuGroup'] === label),
  }));
  // القائمة مفتوحة بالأسماء، إلا إذا صغّرها المستخدم سابقاً
  isCollapsed = localStorage.getItem(COLLAPSED_KEY) === 'true';
  responsiveService = inject(ResponsiveService);
  private cartService = inject(CartService);
  newOrders = this.cartService.newOrders;

  constructor() {
    timer(0, NEW_ORDERS_EVERY_MS)
      .pipe(
        filter(() => !document.hidden),
        takeUntilDestroyed()
      )
      .subscribe(() => this.cartService.refreshNewOrders());
  }

  /** على الموبايل تفتح القائمة فوق الصفحة، وعلى الديسكتوب تصغر إلى أيقونات */
  toggleMenu() {
    if (this.responsiveService.isMobile()) {
      this.responsiveService.navBarOpen();
      return;
    }
    this.isCollapsed = !this.isCollapsed;
    localStorage.setItem(COLLAPSED_KEY, String(this.isCollapsed));
  }

  closeOnMobile() {
    this.responsiveService.isNavBarOpen.set(false);
  }
}
