import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { environment } from '@shared/environment/environment'; 

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss',
    imports: [TranslateModule, RouterModule]
})
export class FooterComponent {
  language=environment.language_KEY
  currentYear = new Date().getFullYear();
  currentLang =localStorage.getItem(this.language) || 'ar';
  constructor(private translate: TranslateService) {}
  switchLanguage(language: string) {
    this.translate.use(language); 
    localStorage.setItem(this.language, language);
    window.location.reload(); // يبقى على نفس الرابط مع الترتيب والفلترة
  }
}
