import { Component, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatSidenav } from '@angular/material/sidenav';
import { NavigationEnd, Router } from '@angular/router';
import { CartService } from '@shared/services/cart.service';
import { ResponsiveService } from '@shared/services/responsive.service';
import { filter, map, startWith, timer } from 'rxjs';
import { routesAdmin } from '../../admin-routing.module';

const COLLAPSED_KEY = 'adminMenuCollapsed';
const NEW_ORDERS_EVERY_MS = 60_000;

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
  standalone: false,
})
export class AdminLayOutComponent {
  @ViewChild(MatSidenav)
  sidenav!: MatSidenav;
  routesList = routesAdmin;
  // القائمة مفتوحة بالأسماء، إلا إذا صغّرها المستخدم سابقاً
  isCollapsed = localStorage.getItem(COLLAPSED_KEY) === 'true';
  responsiveService = inject(ResponsiveService);
  private router = inject(Router);
  private cartService = inject(CartService);
  newOrders = this.cartService.newOrders;

  sectionTitle = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.findSectionTitle())
    ),
    { initialValue: 'dashboard.dashboard' }
  );

  constructor() {
    timer(0, NEW_ORDERS_EVERY_MS)
      .pipe(
        filter(() => !document.hidden),
        takeUntilDestroyed()
      )
      .subscribe(() => this.cartService.refreshNewOrders());
  }

  private findSectionTitle(): string {
    const section = this.router.url.split(/[/?#]/)[2];
    const route = this.routesList.find(
      (r) => r.path === section && r.data?.['showInSidebar']
    );
    return route?.data?.['label'] ?? 'dashboard.dashboard';
  }

  toggleMenu() {
    if (this.responsiveService.isMobile()) {
      this.sidenav.toggle();
      this.isCollapsed = false; // On mobile, the menu can never be collapsed
    } else {
      this.sidenav.open(); // On desktop/tablet, the menu can never be fully closed
      this.isCollapsed = !this.isCollapsed;
      localStorage.setItem(COLLAPSED_KEY, String(this.isCollapsed));
    }
  }

  goToPath(arg0: string | undefined) {
    this.router.navigate(['admin/' + arg0]);
    this.responsiveService.navBarOpen();
  }
}
