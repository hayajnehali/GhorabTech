import { Component, inject, OnInit, signal } from '@angular/core';
import { BaseComponent } from '@core/base/base-component';
import { OrderSummary } from '@models/order-summary';
import { CartStatus, OrderExitStatus } from '@shared/Enum/cart-enum';
import { PayWay } from '@shared/Enum/pay-way';
import { CartService } from '@shared/services/cart.service';
import { catchError, of, switchMap, takeWhile, tap, timer } from 'rxjs';

type OrderState =
  | 'loading'
  | 'not-found'
  | 'paid'
  | 'transfer' // CliQ بانتظار التحويل
  | 'confirming' // Visa بانتظار تأكيد Stripe
  | 'unpaid'
  | 'cancelled';

const CONFIRM_EVERY_MS = 2500;
const CONFIRM_TRIES = 12;

/** صفحة الطلب بعد الشراء، وتُفتح من رابط الإيميل أو واتساب بدون تسجيل دخول */
@Component({
  selector: 'app-order-confirmation',
  templateUrl: './order-confirmation.component.html',
  standalone: false,
})
export class OrderConfirmationComponent extends BaseComponent implements OnInit {
  private cartService = inject(CartService);
  private id = this.activatedRoute.snapshot.paramMap.get('id') ?? '';
  order = signal<OrderSummary | null>(null);
  state = signal<OrderState>('loading');
  /** انتهت المحاولات ولم يصل تأكيد الدفع بعد */
  confirmTimedOut = signal(false);

  ngOnInit(): void {
    const leftPayment = this.activatedRoute.snapshot.queryParamMap.has('cancelled');
    // إلغاء الدفع يرجع القطع للمخزون. إذا كان الزبون دفع فعلاً يرفضه الـ API وتظهر الحالة الصحيحة
    const ready$ = leftPayment
      ? this.cartService.cancelPayment(this.id).pipe(catchError(() => of(null)))
      : of(null);

    this.subscribe(
      ready$
        .pipe(
          switchMap(() => timer(0, CONFIRM_EVERY_MS)),
          switchMap((tries) =>
            this.cartService.getSummary(this.id, tries > 0).pipe(
              tap((res) => this.show(res.data!)),
              catchError(() => {
                if (!this.order()) this.state.set('not-found');
                return of(null);
              }),
              tap(() => this.confirmTimedOut.set(tries >= CONFIRM_TRIES))
            )
          ),
          takeWhile(() => this.state() === 'confirming' && !this.confirmTimedOut())
        )
        .subscribe()
    );
  }

  private show(order: OrderSummary): void {
    this.order.set(order);
    this.state.set(this.findState(order));
    if (this.state() === 'paid') this.cartService.finishCheckout(order.id);
  }

  private findState(order: OrderSummary): OrderState {
    const unpaid =
      order.paymentStatus === CartStatus.Failed ||
      order.paymentStatus === CartStatus.Canceled;
    if (unpaid && order.payWay === PayWay.visa) return 'unpaid';
    if (
      unpaid ||
      order.orderExitStatus === OrderExitStatus.Cancelled ||
      order.orderExitStatus === OrderExitStatus.Rejected
    )
      return 'cancelled';
    if (
      order.paymentStatus === CartStatus.Paid ||
      order.paymentStatus === CartStatus.Refunded
    )
      return 'paid';
    return order.payWay === PayWay.cliq ? 'transfer' : 'confirming';
  }

  reload(): void {
    window.location.reload();
  }

  copy(text: string): void {
    navigator.clipboard.writeText(text).then(() =>
      this.notificationService.showSuccess(
        this.translate.instant('order.copied'),
        ''
      )
    );
  }

  /** يفتح محادثة المتجر لإرسال صورة التحويل */
  get receiptUrl(): string {
    const order = this.order()!;
    return this.whatsAppUrl(
      this.toInternational(order.whatsAppNumber ?? ''),
      this.translate.instant(order.cliqId ? 'order.receipt-message' : 'order.ask-message', {
        number: order.orderNumber,
        total: order.total,
      })
    );
  }

  /** بدون رقم، فيختار الزبون لمن يرسل الطلب */
  get saveUrl(): string {
    const order = this.order()!;
    return this.whatsAppUrl(
      '',
      this.translate.instant('order.save-message', {
        number: order.orderNumber,
        total: order.total,
        url: window.location.href.split('?')[0],
      })
    );
  }

  private whatsAppUrl(phone: string, message: string): string {
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  private toInternational(phone: string): string {
    return phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '962');
  }
}
