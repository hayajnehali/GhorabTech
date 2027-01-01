import { Component } from '@angular/core'; 
import { BaseListComponent } from '@core/base/base-ilst-component';
import { Cart, CartFilter, CartResult } from '@models/cart';
import {
  CartStatus,
  OrderExitStatus,
  PaymentMethod,
} from '@shared/Enum/cart-enum';
import { CartService } from '@shared/services/cart.service';

@Component({
  selector: 'app-cart-list',
  templateUrl: './cart-list.component.html',
  styleUrl: './cart-list.component.scss',
  standalone: false,
})
export class CartListComponent extends BaseListComponent<
  Cart,
  CartResult,
  CartFilter
> {
  paymentStatus: string[] = [];
  orderExitStatus: string[] = [];

  constructor(private cartService: CartService) {
    super(cartService, CartFilter);

    this.paymentStatus = Object.keys(CartStatus).filter((key) =>
      isNaN(Number(key)),
    );
    this.orderExitStatus = Object.keys(OrderExitStatus).filter((key) =>
      isNaN(Number(key)),
    );
  }

  navigateToCartItems(id: string): void {
    this.router.navigate([id, 'cart-item-list'], {
      relativeTo: this.activatedRoute,
    });
  }

  /** بيانات الزبون المسجّل تأتي من حسابه إذا لم يكتبها في الطلب */
  customer(order: any): { name: string; phone: string; email: string } {
    const owner = order.cartOwner;
    return {
      name: owner?.fullName || owner?.user?.fullName || '-',
      phone: owner?.phoneNumber || owner?.user?.phoneNumber || '-',
      email: owner?.email || owner?.user?.email || '-',
    };
  }

  /** RequiresAction تصبح status-badge--requires-action */
  badgeClass(status: string | undefined): string {
    const name = (status ?? 'Draft')
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase();
    return `status-badge--${name}`;
  }

  getCartStatusName(status: number): string {
    return CartStatus[status];
  }

  getorderExitStatus(status: number): string {
    return OrderExitStatus[status];
  }

  getPaymentMethodStatus(status: number): string {
    return PaymentMethod[status];
  }
}
