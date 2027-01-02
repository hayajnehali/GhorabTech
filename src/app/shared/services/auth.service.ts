import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { Auth } from '@models/auth';
import { apiName } from '@shared/Enum/api-name';
import { environment } from '@shared/environment/environment';
import { LocalStorageService } from './local-storage-service.service';
import { Router } from '@angular/router';
import { Roles } from '@shared/Enum/role-enum';
import { LoginLogoutDialogComponent } from '@shared/dialog/login-logout-dialog/login-logout-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Result } from '@models/results/result';

export interface JwtPayload {
  sub: string;
  exp: number;
  role: string | string[];
  userName: string;
  email: string;
  mobilePhone: string;
  permission?: string | string[];
  [key: string]: any;
  country: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(LocalStorageService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly baseUrl = environment.apiUrl + apiName.auth;
  private readonly tokenKey = environment.token_KEY;

  // ===== Signals =====
  user = signal<JwtPayload | null>(null);
  isAuthenticatedSignal = computed(() => !!this.user());
  /** رقم المستخدم. الـ API يضعه في nameid وليس في sub */
  userId = computed<string | undefined>(
    () => this.user()?.['nameid'] ?? this.user()?.sub,
  );
  isAdmin = computed(() => this.roles().includes(Roles.admin));
  isUser = computed(() => this.roles().includes(Roles.user));

  private roles(): string[] {
    const role = this.user()?.role;
    return Array.isArray(role) ? role : role ? [role] : [];
  }

  // ===== API Calls =====
  login(data: Auth): Observable<Result<Auth>> {
    return this.http.post<Result<Auth>>(`${this.baseUrl}/signIn`, data);
  }

  // ===== Token Management =====
  saveToken(token?: string): void {
    
    if (token==='' || !token) {
      return;
    }
    this.storage.set(this.tokenKey, token);
    const decoded = jwtDecode<JwtPayload>(token);
    this.user.set(decoded);
  }

  getToken(): string | null {
    return this.storage.get(this.tokenKey);
  }

  getRole(): string | null {
    const roles = this.roles();
    return roles.length ? roles[0] : null;
  }

  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return decoded.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  init(): void {
    const token = this.getToken();
    if (token) {
      try {
        const decoded = jwtDecode<JwtPayload>(token);
        const isExpired = decoded.exp * 1000 < Date.now();
        if (isExpired) {
          this.logout();
        } else {
          this.user.set(decoded);
        }
      } catch {
        this.logout();
      }
    }
  }

  // ===== Auth Logic =====
 private isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token || this.isTokenExpired(token)) {
      this.clearToken();
      return false;
    }
    if (token && this.user() === null) {
      this.init();
    }
    return !!token && this.user() !== null;
  }

  hasRole(...roles: string[]): boolean {
    return roles.some((r) => this.roles().includes(r));
  }

  // ===== Logout =====
  logout(): void {
    this.clearToken();
    this.router.navigate(['/user']);
    // this.router.navigate(['/']).then(() => {
    //   window.location.reload();
    // });
  }

  private clearToken() {
    this.storage.remove(this.tokenKey);
    this.user.set(null);
  }
 
runWithAuth(action: () => void) {
  if (this.isAuthenticatedSignal()) {
    action();
  } else {
    const dialogRef = this.dialog.open(LoginLogoutDialogComponent);
    dialogRef.afterClosed().subscribe(() => {
      if (this.isAuthenticatedSignal()) {
        action();
      }
    });
  }
}
}
