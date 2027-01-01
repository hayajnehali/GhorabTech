import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ProductVariantResult } from '@models/product-variant';
import { TranslateModule } from '@ngx-translate/core';

/** سعر كرت المنتج: أقل سعر، ومعه "من" إذا كان للمنتج أكثر من سعر. بدون سعر لا يظهر شيء */
@Component({
  selector: 'app-product-price',
  imports: [CommonModule, TranslateModule],
  templateUrl: './product-price.component.html',
})
export class ProductPriceComponent {
  lowest: number | null = null;
  hasRange = false;

  @Input() set variants(variants: ProductVariantResult[] | null | undefined) {
    const prices = (variants ?? []).map((v) => v.price).filter((p) => p > 0);
    this.lowest = prices.length ? Math.min(...prices) : null;
    this.hasRange = new Set(prices).size > 1;
  }
}
