import { Component, inject, input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { phoneNumber, SOCIAL_LINKS } from '@core/model/social.config';
import { CategoryResult } from '@models/category';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@shared/services/auth.service';
import { LanguageButtonComponent } from '../language-button/language-button.component';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  imports: [TranslateModule, RouterModule, LanguageButtonComponent],
})
export class FooterComponent {
  categories = input<CategoryResult[]>([]);
  authService = inject(AuthService);
  phoneNumber = phoneNumber;
  socialLinks = SOCIAL_LINKS;
  currentYear = new Date().getFullYear();
}
