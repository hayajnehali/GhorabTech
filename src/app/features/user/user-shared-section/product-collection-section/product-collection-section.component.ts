import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseListComponent } from '@core/base/base-ilst-component';
import { ProductResult } from '@models/product';
import {
  ProductCollectionFilter,
  ProductCollectionRequest,
  ProductCollectionResponse,
} from '@models/product-collection.model';
import { TranslateModule } from '@ngx-translate/core';
import { ImageComponent } from '@shared/component/img/image/image.component';
import { ProductCollectionService } from '@shared/services/product-collection.service';
import { ProductRowComponent } from '../product-row/product-row.component';

/** المناسبات: كروت لكل المناسبات، ثم منتجات أول مناسبة في الترتيب */
@Component({
  selector: 'app-product-collection-section',
  imports: [ProductRowComponent, RouterLink, TranslateModule, ImageComponent],
  templateUrl: './product-collection-section.component.html',
  styleUrl: './product-collection-section.component.scss',
})
export class ProductCollectionSectionComponent extends BaseListComponent<
  ProductCollectionRequest,
  ProductCollectionResponse,
  ProductCollectionFilter
> {
  occasions: ProductCollectionResponse[] = [];

  constructor(productCollectionService: ProductCollectionService) {
    super(productCollectionService, ProductCollectionFilter);
    this.filter.pageSize = 8;
  }

  override processAfterComplete(): void {
    this.occasions = this.dataSource.data.filter(
      (occasion) => this.productsOf(occasion).length > 0,
    );
  }

  productsOf(collection: ProductCollectionResponse): ProductResult[] {
    return (collection.productCollectionItems ?? [])
      .map((item) => item.product)
      .filter((product) => !!product);
  }

  /** صورة المناسبة، وإذا لم تُرفع فصورة أول منتج له صورة */
  imageOf(collection: ProductCollectionResponse): string | undefined {
    return (
      collection.image ??
      this.productsOf(collection).find((p) => p.productImages?.[0]?.guidName)
        ?.productImages[0].guidName
    );
  }
}
