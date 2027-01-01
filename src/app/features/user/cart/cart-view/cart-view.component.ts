import { Component, HostListener, inject, OnInit } from '@angular/core';
import { Cart, CartOwner } from '@models/cart';
import { CartItem } from '@models/cart-item';
import { ALL_ITEMS } from '@models/filter-base';
import { CartService } from '@shared/services/cart.service';
import { BaseComponent } from '@core/base/base-component';
import { PayWay, RegistrationWay } from '@shared/Enum/pay-way';
import { CartStatus } from '@shared/Enum/cart-enum';
import { catchError, of, switchMap } from 'rxjs';
import { NgForm } from '@angular/forms';
import { LoginLogoutDialogComponent } from '@shared/dialog/login-logout-dialog/login-logout-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { DeliveryZoneService } from '@shared/services/delivery-zone.service';
import {
  DeliveryZoneFilter,
  DeliveryZoneResult,
} from '@models/delivery/delivery-zone';
import { DeliveryTimeSlotService } from '@shared/services/delivery-time-slot.service';
import {
  DeliveryTimeSlotFilter,
  DeliveryTimeSlotResult,
} from '@models/delivery/delivery-time-slot';

@Component({
  selector: 'app-cart-view',
  templateUrl: './cart-view.component.html',
  styleUrl: './cart-view.component.scss',
  standalone: false,
})
export class CartViewComponent extends BaseComponent implements OnInit {
  cartService = inject(CartService);
  dialog = inject(MatDialog);
  deliveryZoneService = inject(DeliveryZoneService);
  deliveryTimeSlotService = inject(DeliveryTimeSlotService);
  cart: Cart = new Cart();
  total: number = 0;
  payway: any = PayWay;
  entity: any;
  registrationWay: typeof RegistrationWay = RegistrationWay;
  todayDate: string = new Date().toISOString().split('T')[0];
  deliveryZones: DeliveryZoneResult[] = [];
  deliveryTimeSlots: DeliveryTimeSlotResult[] = [];
  submitting = false;

  constructor() {
    super();
  }

  get deliveryCost(): number {
    const zoneId = this.cart.sameSenderRecipientInfo
      ? this.cart.cartowner.deliveryZoneId
      : this.cart.recipientInfo?.deliveryZoneId;

    const zone = this.deliveryZones.find((z) => z.id === zoneId);
    const timeSlot = this.deliveryTimeSlots.find(
      (t) => t.id === this.cart.delivaryTimeId,
    );

    return (zone?.baseDeliveryCost ?? 0) + (timeSlot?.extraFee ?? 0);
  }

  ngOnInit(): void {
    this.cart = new Cart();
    this.cartService.cart$.subscribe((cart) => {
      this.cart = cart;
      this.cart.cartowner = new CartOwner();
    });
    this.cartService.cartTotal$.subscribe((total) => {
      this.total = total;
    });
    this.loadDeliveryData();
    this.checkOpenCheckout();
  }

  /** إذا دفع الزبون وأغلق الصفحة قبل الرجوع، نفتح له طلبه بدل أن يطلب مرة ثانية */
  private checkOpenCheckout(): void {
    const orderId = this.cartService.openCheckout;
    if (!orderId) return;
    this.subscribe(
      this.cartService.getSummary(orderId, true).subscribe({
        next: (res) => {
          if (res.data?.paymentStatus === CartStatus.Paid)
            this.router.navigate(['/user/order', orderId]);
        },
        error: () => {},
      })
    );
  }

  /** الرجوع من صفحة الدفع بزر المتصفح يعيد الصفحة كما كانت، والزر معطّل */
  @HostListener('window:pageshow')
  onPageShow(): void {
    this.submitting = false;
  }

  loadDeliveryData(): void {
    let deliveryZoneFilter = new DeliveryZoneFilter();
    deliveryZoneFilter.pageSize = ALL_ITEMS;
    let deliveryTimeSlotFilter = new DeliveryTimeSlotFilter();
    deliveryTimeSlotFilter.pageSize = ALL_ITEMS;
    this.deliveryZoneService.getAll(deliveryZoneFilter).subscribe({
      next: (res) => {
        this.deliveryZones = res.items ?? [];
      },
    });
    this.deliveryTimeSlotService.getAll(deliveryTimeSlotFilter).subscribe({
      next: (res) => {
        this.deliveryTimeSlots = res.items ?? [];
      },
    });
  }

  decreaseQuantity(item: CartItem): void {
    this.cartService.decreaseQuantity(item);
  }
  increaseQuantity(item: CartItem): void {
    this.cartService.increaseQuantity(item);
  }
  openLogInLogoutDialog() {
    this.authService.runWithAuth(() => {
      this.router.navigate(['/user/pay']);
    });
  }

  goToMyCrts() {
    this.authService.runWithAuth(() => {
      this.router.navigate(['user', 'my-cart']);
    });
  }
  save(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    if (this.submitting) return;
    this.submitting = true;

    const order: Cart = {
      ...this.cart,
      recipientInfo: this.cart.sameSenderRecipientInfo
        ? undefined
        : this.cart.recipientInfo,
    };
    const request = this.authService.isAuthenticatedSignal()
      ? this.cartService.createAndPay(order)
      : this.cartService.gustCreateAndPay(order);

    // محاولة دفع سابقة لم تكتمل تحجز القطع نفسها، فتُلغى أولاً
    const openCheckout = this.cartService.openCheckout;
    const ready$ = openCheckout
      ? this.cartService.cancelPayment(openCheckout).pipe(catchError(() => of(null)))
      : of(null);

    ready$.pipe(switchMap(() => request)).subscribe({
      next: (res) => this.openOrder(res.data!),
      error: (err) => {
        // السلة والبيانات تبقى ليعدّل الزبون ويحاول مرة أخرى
        this.submitting = false;
        this.notificationService.showError(err);
      },
    });
  }

  private openOrder(order: Cart): void {
    this.cartService.startCheckout(order.id!);
    if (this.cart.payWay == PayWay.visa && order.checkoutUrl) {
      window.location.href = order.checkoutUrl;
      return;
    }
    this.cartService.finishCheckout(order.id!);
    this.router.navigate(['/user/order', order.id]);
  }

  checkIfLogend() {
    const dialogRef = this.dialog.open(LoginLogoutDialogComponent, {
      data: {
        preventRedirect: true,
      },
    });
    dialogRef.afterClosed().subscribe({
      complete: () => {},
    });
  }
}
