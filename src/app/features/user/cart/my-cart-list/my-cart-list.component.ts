import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BaseListComponent } from '@core/base/base-ilst-component';
import { Cart, CartFilter, CartResult } from '@models/cart';
import {
  CartStatus,
  OrderExitStatus,
  PaymentMethod,
} from '@shared/Enum/cart-enum';
import { statusBadgeClass } from '@shared/Enum/order-status-badge';
import { CartService } from '@shared/services/cart.service';
import { CartItemListComponent } from '../cart-item-list/cart-item-list.component';

@Component({
  selector: 'app-my-cart-list',
  standalone: false,
  templateUrl: './my-cart-list.component.html',
  styleUrl: './my-cart-list.component.scss',
})
export class MyCartListComponent extends BaseListComponent<
  Cart,
  CartResult,
  CartFilter
> {
  readonly cartStatus = CartStatus;
  readonly orderStatus = OrderExitStatus;
  readonly paymentMethod = PaymentMethod;
  readonly badgeClass = statusBadgeClass;
  /** حتى لا تظهر "لا توجد بيانات" قبل وصول الطلبات */
  loaded = false;

  constructor(
    private cartService: CartService,
    private dialog: MatDialog,
  ) {
    super(cartService, CartFilter);
  }

  override loadData(): void {
    const sub = this.cartService.getCartsByUser(this.filter).subscribe({
      next: (data) => {
        this.dataEntity = data;
        this.dataSource.data = data.items ?? [];
        this.loaded = true;
      },
      error: (err) => this.notificationService.showError(err),
    });
    this.subscribe(sub);
  }

  openCartItems(id: string) {
    if (!this.authService.isAuthenticatedSignal()) {
      this.router.navigate(['/user']);
      return;
    }
    this.dialog.open(CartItemListComponent, {
      width: 'min(760px, 94vw)',
      data: { cartId: id },
      panelClass: 'custom-dialog',
    });
  }
}
