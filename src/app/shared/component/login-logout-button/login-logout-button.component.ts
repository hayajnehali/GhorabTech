import { Component, inject, input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LoginLogoutDialogComponent } from '@shared/dialog/login-logout-dialog/login-logout-dialog.component';
import { AuthService } from '@shared/services/auth.service';

@Component({
  selector: 'app-login-logout-button',
  imports: [TranslateModule, RouterModule, MatIcon, MatMenuModule],
  templateUrl: './login-logout-button.component.html',
  styleUrl: './login-logout-button.component.scss',
})
export class LoginLogoutButtonComponent {
  /** في هيدر المتجر: قائمة حساب فيها "طلباتي" بدل زر الخروج المباشر */
  accountMenu = input(false);
  authService = inject(AuthService);
  private dialog = inject(MatDialog);

  logout() {
    this.authService.logout();
  }

  openLogInLogoutDialog() {
    this.dialog.open(LoginLogoutDialogComponent, {});
  }
}
