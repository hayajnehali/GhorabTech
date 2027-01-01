import { inject, Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslateService } from '@ngx-translate/core';

/** نصوص ترقيم جداول Material بلغة الواجهة */
@Injectable()
export class PaginatorIntlService extends MatPaginatorIntl {
  private translate = inject(TranslateService);

  constructor() {
    super();
    this.translate
      .stream([
        'paginator.items-per-page',
        'paginator.next',
        'paginator.previous',
        'paginator.first',
        'paginator.last',
      ])
      .subscribe((text) => {
        this.itemsPerPageLabel = text['paginator.items-per-page'];
        this.nextPageLabel = text['paginator.next'];
        this.previousPageLabel = text['paginator.previous'];
        this.firstPageLabel = text['paginator.first'];
        this.lastPageLabel = text['paginator.last'];
        this.changes.next();
      });
  }

  override getRangeLabel = (page: number, pageSize: number, length: number) =>
    this.translate.instant('paginator.range', {
      from: length === 0 ? 0 : page * pageSize + 1,
      to: Math.min((page + 1) * pageSize, length),
      total: length,
    });
}
