import { A11yModule } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { BaseComponent } from '@core/base/base-component';
import { Auth } from '@models/auth';
import {
  DeliveryZoneFilter,
  DeliveryZoneResult,
} from '@models/delivery/delivery-zone';
import { ALL_ITEMS } from '@models/filter-base';
import { Result } from '@models/results/result';
import { User } from '@models/user';
import { FormErrorComponent } from '@shared/component/form-error/form-error.component';
import { AuthErrorCode } from '@shared/Enum/auth-error-code';
import { DeliveryZoneService } from '@shared/services/delivery-zone.service';
import { UserService } from '@shared/services/user.service';
import { SharedModule } from '@shared/shared.module';
import { finalize, interval, Subscription, take } from 'rxjs';

export interface AuthDialogData {
  /** التبويب المفتوح أولاً */
  form?: 'login' | 'register';
  /** بدونها يبقى الزبون في الصفحة نفسها بعد الدخول */
  urlAfterLogin?: string;
}

const RESEND_AFTER_SECONDS = 60;

@Component({
  selector: 'app-login-logout-dialog',
  standalone: true,
  imports: [
    A11yModule,
    CommonModule,
    SharedModule,
    FormsModule,
    FormErrorComponent,
    MatIcon,
  ],
  templateUrl: './login-logout-dialog.component.html',
  styleUrl: './login-logout-dialog.component.scss',
})
export class LoginLogoutDialogComponent extends BaseComponent implements OnInit {
  private userService = inject(UserService);
  private deliveryZoneService = inject(DeliveryZoneService);
  private dialogRef = inject(MatDialogRef<LoginLogoutDialogComponent>);
  private data = inject<AuthDialogData | null>(MAT_DIALOG_DATA);

  user: User = new User();
  auth: Auth = new Auth();
  deliveryZones: DeliveryZoneResult[] = [];
  isLoginForm = true;
  confirmEmailForm = false;
  hidePassword = true;
  loading = false;
  loginError: string | null = null;
  registerError: string | null = null;
  verificationError: string | null = null;

  /** الثواني المتبقية قبل السماح بإعادة إرسال الرمز */
  resendIn = signal(0);
  private resendTimer?: Subscription;
  private readonly untilDestroyed = takeUntilDestroyed<number>();

  /** نفس شروط UserValidator في الـ API */
  readonly passwordRules = [
    { label: 'general.password-rule-length', test: /^.{6,}$/ },
    { label: 'general.password-rule-upper', test: /[A-Z]/ },
    { label: 'general.password-rule-lower', test: /[a-z]/ },
    { label: 'general.password-rule-digit', test: /[0-9]/ },
    { label: 'general.password-rule-symbol', test: /[^a-zA-Z0-9]/ },
  ];
  readonly passwordPattern =
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{6,}$/;

  ngOnInit(): void {
    if (this.data?.form) this.setAuthForm(this.data.form);
  }

  get mismatch(): boolean {
    return this.user.password !== this.user.confirmPassword;
  }

  setAuthForm(form: 'login' | 'register') {
    this.isLoginForm = form === 'login';
    if (!this.isLoginForm && this.deliveryZones.length === 0) {
      this.loadDeliveryZones();
    }
  }

  private loadDeliveryZones() {
    const filter = new DeliveryZoneFilter();
    filter.pageSize = ALL_ITEMS;
    this.deliveryZoneService.getAll(filter).subscribe({
      next: (res) => (this.deliveryZones = res.items ?? []),
    });
  }

  logIn(form: NgForm) {
    if (!this.canSubmit(form)) return;
    this.loginError = null;
    this.loading = true;
    this.authService
      .login(this.auth)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res) => this.finish(res),
        error: (err) => {
          const code = err?.error?.error?.code;
          if (code === AuthErrorCode.EmailNotConfirmed) {
            this.askForCode(); // الـ API يرسل الرمز مع هذا الرد
            return;
          }
          this.loginError = this.translate.instant(
            code === AuthErrorCode.AccountLocked
              ? 'general.account-locked'
              : 'general.login-error',
          );
        },
      });
  }

  createUser(form: NgForm) {
    if (!this.canSubmit(form) || this.mismatch) return;
    this.registerError = null;
    this.loading = true;
    this.userService
      .create(this.user)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res: Result<User>) => {
          if (!res.isSuccess || !res.data) return;
          this.auth.userName = this.user.email;
          this.auth.password = this.user.password;
          this.askForCode();
        },
        error: (err) => {
          if (err?.error?.error?.code === AuthErrorCode.EmailExists) {
            this.registerError = this.translate.instant('general.email-exists');
            return;
          }
          this.notificationService.showError(err);
        },
      });
  }

  checkVerification(form: NgForm) {
    if (!this.canSubmit(form)) return;
    this.verificationError = null;
    this.loading = true;
    this.userService
      .checkCode({ ...this.auth, code: this.auth.code?.trim() })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (res) => this.finish(res),
        error: () => {
          this.verificationError = this.translate.instant(
            'general.verification-code-error',
          );
        },
      });
  }

  /** الدخول بحساب غير مفعّل يجعل الـ API يرسل رمزاً جديداً */
  resendCode() {
    if (this.resendIn() > 0) return;
    this.verificationError = null;
    this.startResendTimer();
    this.authService.login(this.auth).subscribe({
      next: (res) => this.finish(res),
      error: (err) => {
        if (err?.error?.error?.code === AuthErrorCode.EmailNotConfirmed) {
          this.notificationService.showSuccess(
            this.translate.instant('general.code-resent'),
          );
          return;
        }
        this.resendTimer?.unsubscribe();
        this.resendIn.set(0);
        this.notificationService.showError(err);
      },
    });
  }

  backToLogin() {
    this.confirmEmailForm = false;
    this.isLoginForm = true;
    this.verificationError = null;
    this.loginError = null;
  }

  close() {
    this.dialogRef.close();
  }

  private canSubmit(form: NgForm): boolean {
    if (this.loading || this.authService.isAuthenticatedSignal()) return false;
    if (form.valid) return true;
    form.control.markAllAsTouched();
    return false;
  }

  private askForCode() {
    this.auth.code = undefined;
    this.confirmEmailForm = true;
    this.startResendTimer();
  }

  private startResendTimer() {
    this.resendTimer?.unsubscribe();
    this.resendIn.set(RESEND_AFTER_SECONDS);
    this.resendTimer = interval(1000)
      .pipe(take(RESEND_AFTER_SECONDS), this.untilDestroyed)
      .subscribe(() => this.resendIn.update((seconds) => seconds - 1));
  }

  private finish(res: Result<Auth>) {
    this.authService.saveToken(res.data?.token ?? '');
    this.dialogRef.close();

    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
    } else if (this.data?.urlAfterLogin) {
      this.router.navigate([this.data.urlAfterLogin]);
    }
  }
}
