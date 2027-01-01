import { Component } from '@angular/core';
import { Product, ProductFilter, ProductResult } from '@models/product';
import { ProductService } from '@shared/services/product.service';
import { BaseListComponent } from '@core/base/base-ilst-component';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  standalone: false,
})
export class ProductListComponent extends BaseListComponent<
  Product,
  ProductResult,
  ProductFilter
> {
  constructor(private productService: ProductService) {
    super(productService, ProductFilter);
    this.setCategory();
  }

  /** المنتج يُضاف من داخل قسمه فقط */
  get canAdd(): boolean {
    return !!this.filter.productCategoryId;
  }

  hasPrice(product: ProductResult): boolean {
    return !!product.variants?.some((v) => v.price > 0);
  }

  private setCategory(): void {
    this.filter.productCategoryId =
      this.activatedRoute.snapshot.paramMap.get('productCategoryid');
  }

  override reset(): void {
    this.filter = new ProductFilter();
    this.setCategory();
    this.loadData();
  }
}
