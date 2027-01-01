import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BaseListComponent } from '@core/base/base-ilst-component';
import { CartItem, CartItemFilter, CartItemResult } from '@models/cart-item';
import { CartItemService } from '@shared/services/cart-item.service';

@Component({
  selector: 'app-cart-item-list',
  standalone: false,
  templateUrl: './cart-item-list.component.html',
  styleUrl: './cart-item-list.component.scss',
})
export class CartItemListComponent extends BaseListComponent<
  CartItem,
  CartItemResult,
  CartItemFilter
> {
  loaded = false;

  constructor(
    private cartItemService: CartItemService,
    public dialogRef: MatDialogRef<CartItemListComponent>,
    @Inject(MAT_DIALOG_DATA) data: { cartId: string },
  ) {
    super(cartItemService, CartItemFilter);
    this.filter.cartId = data.cartId;
  }

  override loadData(): void {
    const sub = this.cartItemService.getAllMyCartItem(this.filter).subscribe({
      next: (data) => {
        this.dataEntity = data;
        this.dataSource.data = data.items ?? [];
        this.loaded = true;
      },
      error: (err) => this.notificationService.showError(err),
    });
    this.subscribe(sub);
  }
}
