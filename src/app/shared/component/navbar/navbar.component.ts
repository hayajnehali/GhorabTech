import { Component, ElementRef, HostListener, inject, Input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CategoryResult } from '@models/category';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@shared/services/auth.service';
import { ResponsiveService } from '@shared/services/responsive.service';
import { SpinnerService } from '@shared/services/spinner.service';
import { SearchComponent } from 'app/features/user/user-shared-section/search/search.component';
import { filter, map } from 'rxjs';
import { LanguageButtonComponent } from '../language-button/language-button.component';
import { LoginLogoutButtonComponent } from '../login-logout-button/login-logout-button.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatExpansionModule,
    TranslateModule,
    LanguageButtonComponent,
    LoginLogoutButtonComponent,
    SearchComponent,
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  @Input() categoryResult: CategoryResult[] | undefined = [];
  @Input() cartCount: number = 0;
  @Input() cartTotal: number = 0;
  authService = inject(AuthService);
  spinnerService = inject(SpinnerService);
  responsiveService = inject(ResponsiveService);
  private router = inject(Router);
  private host: ElementRef<HTMLElement> = inject(ElementRef);

  /** القسم المفتوحة قائمته على الديسكتوب */
  openId = signal<string | null>(null);
  /** القائمة مفتوحة بالماوس، فالضغط على السهم لا يغلقها */
  private openedByMouse = false;

  private url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  isActive(categoryId: string | undefined): boolean {
    return !!categoryId && this.url().includes(`/category/${categoryId}/`);
  }

  onPointer(event: PointerEvent, categoryId: string | undefined) {
    if (event.pointerType !== 'mouse') return;
    this.openedByMouse = event.type === 'pointerenter';
    this.openId.set(this.openedByMouse ? (categoryId ?? null) : null);
  }

  togglePanel(categoryId: string | undefined) {
    if (this.openedByMouse) return;
    this.openId.update((id) => (id === categoryId ? null : (categoryId ?? null)));
  }

  closePanel() {
    this.openId.set(null);
  }

  /** إغلاق القائمة عند الانتقال بالكيبورد إلى خارجها */
  onFocusOut(event: FocusEvent) {
    const group = event.currentTarget as HTMLElement;
    if (this.openedByMouse || group.contains(event.relatedTarget as Node)) return;
    this.closePanel();
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closePanel();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.host.nativeElement.contains(event.target as Node)) this.closePanel();
  }
}
