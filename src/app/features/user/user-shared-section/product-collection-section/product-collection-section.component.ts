import { Component } from '@angular/core';
import { BaseListComponent } from '@core/base/base-ilst-component';
import { ProductResult } from '@models/product';
import {
  ProductCollectionFilter,
  ProductCollectionRequest,
  ProductCollectionResponse,
} from '@models/product-collection.model';
import { ProductCollectionService } from '@shared/services/product-collection.service';
import { ProductRowComponent } from '../product-row/product-row.component';

@Component({
  selector: 'app-product-collection-section',
  imports: [ProductRowComponent],
  templateUrl: './product-collection-section.component.html',
  styleUrl: './product-collection-section.component.scss',
})
export class ProductCollectionSectionComponent extends BaseListComponent<
  ProductCollectionRequest,
  ProductCollectionResponse,
  ProductCollectionFilter
> {
  constructor(productCollectionService: ProductCollectionService) {
    super(productCollectionService, ProductCollectionFilter);
    this.filter.pageSize = 8;
  }

  productsOf(collection: ProductCollectionResponse): ProductResult[] {
    return (collection.productCollectionItems ?? [])
      .map((item) => item.product)
      .filter((product) => !!product) as ProductResult[];
  }
}
