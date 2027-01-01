import { Component, input } from '@angular/core';
import { ProductResult } from '@models/product';
import { StoreProductCardComponent } from '@shared/component/store-product-card/store-product-card.component';

/** سكشن منتجات في الرئيسية: عنوان وسطر كروت. بدون منتجات لا يظهر شيء */
@Component({
  selector: 'app-product-row',
  imports: [StoreProductCardComponent],
  templateUrl: './product-row.component.html',
})
export class ProductRowComponent {
  heading = input.required<string>();
  text = input<string>();
  products = input.required<ProductResult[]>();
}
