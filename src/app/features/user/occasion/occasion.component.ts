import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductCollectionResponse } from '@models/product-collection.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { StoreProductCardComponent } from '@shared/component/store-product-card/store-product-card.component';
import { ProductCollectionService } from '@shared/services/product-collection.service';
import { catchError, map, of, switchMap } from 'rxjs';

/** صفحة مناسبة واحدة برابط يمكن مشاركته. المناسبة المخفية لا تُفتح */
@Component({
  selector: 'app-occasion',
  imports: [TranslateModule, RouterLink, StoreProductCardComponent],
  templateUrl: './occasion.component.html',
})
export class OccasionComponent {
  private collections = inject(ProductCollectionService);
  private translate = inject(TranslateService);

  occasion = signal<ProductCollectionResponse | null>(null);
  loaded = signal(false);
  products = computed(() =>
    (this.occasion()?.productCollectionItems ?? [])
      .map((item) => item.product)
      .filter((product) => !!product),
  );
  shareUrl = computed(() => {
    const text = this.translate.instant('occasion.share-text', {
      name: this.occasion()?.name?.local ?? '',
      url: window.location.href,
    });
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  });

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(
        switchMap((params) =>
          this.collections.getForStore(params.get('id') ?? '').pipe(
            map((res) => res.data ?? null),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((occasion) => {
        this.occasion.set(occasion);
        this.loaded.set(true);
      });
  }
}
