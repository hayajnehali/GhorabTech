import { Component, inject, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ResponsiveService } from '@shared/services/responsive.service';

@Component({
  selector: 'app-admin-header-section',
  imports: [TranslateModule, MatIcon, RouterLink],
  templateUrl: './admin-header-section.component.html',
  styleUrl: './admin-header-section.component.scss',
})
export class AdminHeaderSectionComponent {
  /** مفتاح ترجمة اسم القسم المفتوح */
  title = input.required<string>();
  responsiveService = inject(ResponsiveService);
}
