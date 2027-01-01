import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'page-header',
  standalone: true,
  template: `
    <div class="header-container">
      <div>
        <h1 class="header-title">
          @if (icon()) {
            <span class="material-icons">{{ icon() }}</span>
          }
          {{ title() }}
        </h1>
        <p class="header-label" translate>{{ label() }}</p>
      </div>
      <div class="header-actions">
        <ng-content select="header-actions"></ng-content>
      </div>
    </div>
  `,
  styles: `
    @use 'variable' as *;

    .header-container {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem 1rem;
    }

    /* Typography & Titles */
    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      font-size: var(--fs-h4);
      font-weight: 700;

      .material-icons {
        color: $gold-dark;
      }
    }

    .header-label {
      margin: 0.25rem 0 0;
      font-size: var(--fs-small);
      color: $para-color;
    }

    /* Action button wrapper */
    .header-actions {
      display: flex;
      gap: 0.75rem; /* gap-3 */
    }
  `,
  imports: [TranslateModule],
})
export class PageHeaderComponent {
  title = input<string>();
  label = input<string>();
  icon = input<string>();
}
