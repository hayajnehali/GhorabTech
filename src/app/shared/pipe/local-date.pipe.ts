import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '@shared/environment/environment';

/** تاريخ بلغة الواجهة الحالية وبأرقام 0-9، مثل: 3 آب 2026 */
@Pipe({
  name: 'localDate',
  standalone: true,
})
export class LocalDatePipe implements PipeTransform {
  private readonly formatter = new Intl.DateTimeFormat(
    localStorage.getItem(environment.language_KEY) === 'en'
      ? 'en-GB'
      : 'ar-JO-u-nu-latn',
    { day: 'numeric', month: 'short', year: 'numeric' }
  );

  transform(value: string | Date | null | undefined): string {
    if (!value) return '-';
    const date = new Date(value);
    return isNaN(date.getTime()) ? '-' : this.formatter.format(date);
  }
}
