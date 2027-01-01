import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  protected translate = inject(TranslateService);
  constructor(private toastr: ToastrService) {}

  showSuccess(
    message: string = this.translate.instant('general.success-message'),
    title: string = this.translate.instant('general.success')
  ) {
    this.toastr.success(message, title);
  }

  showError(error: HttpErrorResponse) {
    const body = error.error;
    if (body?.error?.code === 'OutOfStock') {
      this.showWarning(
        this.translate.instant('cart.out-of-stock', {
          name: body.error.description,
        }),
        this.translate.instant('validation.warning')
      );
      return;
    }
    if (body && typeof body === 'object' && body.isSuccess === false && body.error?.code) {
      this.toastr.error(
        body.error.description ?? body.error.code,
        this.translate.instant('validation.error')
      );
      return;
    }
    if (error.status === 400 && error.error) {
      // Display validation errors if they exist
      const validationErrors = error.error.errors || error.error;
      if (typeof validationErrors === 'string') {
        this.toastr.error(
          validationErrors,
          this.translate.instant('validation.error')
        );
      } else {
        Object.values(validationErrors).forEach((msg: any) => {
          if (typeof msg === 'string') {
            this.toastr.error(msg, this.translate.instant('validation.error'));
          } else {
            this.toastr.error(msg.errorMessage, this.translate.instant('validation.error'));
          }
        });
      }
    } else {
      this.toastr.error(
        this.translate.instant('general.unexpected-error'),
        this.translate.instant('general.error')
      );
    }
  }

  showInfo() {
    this.toastr.info(
      this.translate.instant('validation.informational-message'),
      this.translate.instant('validation.info')
    );
  }

  showWarning(
    message: string = this.translate.instant('validation.warning-message'),
    title: string = this.translate.instant('validation.warning')
  ) {
    this.toastr.warning(message, title);
  }
}
